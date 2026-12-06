#!/usr/bin/env python3
"""Collect, validate, and publish generated README files from current main.

Every attempt uses a disposable, detached worktree of freshly fetched main.
Nothing is rebased onto a stale generated README: if main advances, collection
and rendering start again from its new source. The final ordinary Git push is
an additional compare-and-swap guard against a race after the last fetch.
Completed observations are unioned across attempts. HN also retains validated
per-project results beside the invocation quota guard for fresh-main retries.
The invoking checkout (including any local curated edits) is never reset.
"""

import argparse
import json
import os
from pathlib import Path, PurePosixPath
import subprocess
import sys
import tempfile

import chart_observations as observations


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_PATH = Path(observations.ARCHIVE)
RECOVERY_PATH = Path("tmp/chart-observations/archive.json")
GENERATED_FILES = frozenset({
    "README.md", "data/github_metrics.json", "data/hn_evidence.json",
    "data/project_signals.json", "data/star_history.json", str(ARCHIVE_PATH),
    "assets/readme/specimen-count.svg", "data/weekly_draws.json", "data/weekly_scoreboard.json",
})


def run(root, *command, check=True):
    result = subprocess.run(command, cwd=root, text=True, capture_output=True)
    if result.stdout:
        print(result.stdout, end="", flush=True)
    if result.stderr:
        print(result.stderr, end="", file=sys.stderr, flush=True)
    if check and result.returncode:
        raise RuntimeError(f"Command failed ({result.returncode}): {' '.join(command)}")
    return result


def git(root, *arguments, check=True):
    return run(root, "git", *arguments, check=check)


def latest_main(root):
    git(root, "fetch", "--no-tags", "origin", "+refs/heads/main:refs/remotes/origin/main")
    return git(root, "rev-parse", "refs/remotes/origin/main").stdout.strip()


def allowed_path(name):
    path = PurePosixPath(name)
    return name in GENERATED_FILES or (
        path.parent == PurePosixPath("assets/hn") and (path.suffix == ".svg" or path.name.endswith("-evidence.html"))
    )


def changed_paths(root):
    tracked = git(root, "diff", "--no-renames", "--name-only", "-z", "HEAD").stdout
    untracked = git(root, "ls-files", "--others", "--exclude-standard", "-z").stdout
    return set(filter(None, (tracked + untracked).split("\0")))


def assert_generated_only(root):
    changed = changed_paths(root)
    unexpected = sorted(name for name in changed if not allowed_path(name))
    if unexpected:
        raise RuntimeError("Refusing to publish changes outside generated paths: " + ", ".join(unexpected))
    return changed


def merge_observations(root, carried):
    """Union evidence only; current caches and curated inputs stay on fresh main."""
    path = Path(root) / ARCHIVE_PATH
    current = observations.load(path)
    merged = observations.merge(current, carried)
    if merged != current:
        observations.save(path, merged)
    return merged


def checkpoint_observations(root, carried):
    """Retain failed-job evidence locally; do not import prior recovery files."""
    path = Path(root) / RECOVERY_PATH
    observations.save(path, observations.merge(observations.load(path), carried))


def archive_cached_charts(root):
    """Retain existing complete evidence when publishing without collectors."""
    root = Path(root)
    path = root / ARCHIVE_PATH
    archive = observations.load(path)
    for name, add in (("star_history.json", observations.add_stars),
                      ("hn_evidence.json", observations.add_hn)):
        cache_path = root / "data" / name
        if cache_path.exists():
            add(archive, json.loads(cache_path.read_text(encoding="utf-8")))
    observations.save(path, archive)


def collect_and_render(root, star_budget_file=None):
    # Collectors own snapshots and retained observations; rendering stays offline.
    run(root, sys.executable, "scripts/update_stats.py")
    hn_arguments = ["--invocation-budget-file", str(star_budget_file.with_name("hn-budget.json"))] if star_budget_file else []
    run(root, sys.executable, "scripts/update_hn.py", *hn_arguments)
    # Optional upstream outages are handled by the collector, preserving its
    # last-good records. Local corruption and invalid identities still fail.
    # Resolve provenance here, in each fresh detached attempt, never from the
    # invoking checkout or a previous attempt's collected snapshot.
    source_sha = git(root, "rev-parse", "HEAD").stdout.strip()
    run(root, sys.executable, "scripts/update_signals.py", "--source-sha", source_sha)
    star_arguments = ["--invocation-budget-file", str(star_budget_file)] if star_budget_file else []
    run(root, sys.executable, "scripts/update_star_history.py", "--source-sha", source_sha, *star_arguments)
    run(root, sys.executable, "scripts/render_readme.py", "--strict-metrics")
    run(root, sys.executable, "scripts/weekly_draw.py", "--source-sha", source_sha)
    run(root, sys.executable, "scripts/weekly_scoreboard.py", "--source-sha", source_sha)


# Tests that read the checked-in/newly collected data (catalog, evidence,
# archives, README source) rather than only exercising code. A scheduled
# publish changes data but no code, and the code was already fully tested when
# it merged, so the scheduled path runs just these. Add a module here when its
# tests validate published data.
DATA_CHECK_MODULES = (
    "test_alternatives", "test_build_catalog", "test_chart_observations", "test_hn_display",
    "test_hn_rollover", "test_scheduled_validation",
    "test_project_aliases", "test_project_history", "test_published_hn", "test_readme_badges",
    "test_render_readme", "test_repository_identity", "test_update_hn",
)


def unit_test_command(data_checks_only=None):
    if data_checks_only is None:
        data_checks_only = os.environ.get("PUBLISH_DATA_CHECKS_ONLY") == "true"
    if data_checks_only:
        return ["env", "PYTHONPATH=scripts", sys.executable, "-m", "unittest", *DATA_CHECK_MODULES]
    return [sys.executable, "-m", "unittest", "discover", "-s", "scripts", "-p", "test_*.py"]


def validate(root):
    # Publish validates its own newly collected state. It must not depend on a
    # second workflow being triggered by a GITHUB_TOKEN-authored commit. Pushes
    # and manual runs run the whole suite; scheduled runs set
    # PUBLISH_DATA_CHECKS_ONLY and run only the data checks. The strict offline
    # render and reproducibility checks below always run.
    run(root, *unit_test_command())
    run(root, sys.executable, "scripts/validate_scheduled.py")
    with tempfile.TemporaryDirectory(prefix="readme-validation-") as directory:
        output = Path(directory) / "README.md"
        run(root, sys.executable, "scripts/render_readme.py", "--strict-metrics", "--output", str(output))
        if output.read_bytes() != (root / "README.md").read_bytes():
            raise RuntimeError("The offline README render is not reproducible")
        expected = {path.name: path.read_bytes() for path in (output.parent / "assets/hn").iterdir() if path.suffix == ".svg" or path.name.endswith("-evidence.html")}
        actual = {path.name: path.read_bytes() for path in (root / "assets/hn").iterdir() if path.suffix == ".svg" or path.name.endswith("-evidence.html")}
        if actual != expected:
            raise RuntimeError("The offline HN assets are not reproducible")
        badge = "assets/readme/specimen-count.svg"
        expected_badge, actual_badge = output.parent / badge, root / badge
        if expected_badge.exists() != actual_badge.exists() or (
                expected_badge.exists() and expected_badge.read_bytes() != actual_badge.read_bytes()):
            raise RuntimeError("The offline specimen-count badge is not reproducible")
    return assert_generated_only(root)


def publish(root=ROOT, max_attempts=5, cached=False):
    if cached:
        return publish_attempts(root, max_attempts, None, cached=True)
    # A retry uses another worktree, but shares the optional star-request budget.
    with tempfile.TemporaryDirectory(prefix="star-request-budget-") as directory:
        return publish_attempts(root, max_attempts, Path(directory) / "budget.json")


def publish_attempts(root, max_attempts, star_budget_file, cached=False):
    root = Path(root).resolve()
    if max_attempts < 1:
        raise ValueError("max_attempts must be positive")
    # Validate any earlier recovery file before publication can change main.
    # Its evidence remains available for review, not an automatic import.
    observations.load(root / RECOVERY_PATH)
    carried = observations.empty()
    for attempt in range(1, max_attempts + 1):
        base = latest_main(root)
        print(f"Publishing attempt {attempt}/{max_attempts} from main {base}", flush=True)
        with tempfile.TemporaryDirectory(prefix="readme-publisher-") as directory:
            worktree = Path(directory) / "checkout"
            git(root, "worktree", "add", "--detach", str(worktree), base)
            try:
                # Validate before collecting. A corrupt archive must not be
                # discarded just because main happened to advance as well.
                carried = merge_observations(worktree, carried)
                try:
                    if cached:
                        archive_cached_charts(worktree)
                        run(worktree, sys.executable, "scripts/render_readme.py", "--strict-metrics")
                    else:
                        collect_and_render(worktree, star_budget_file)
                    carried = merge_observations(worktree, carried)
                    changed = validate(worktree)
                except (RuntimeError, OSError):
                    # A stale input may itself cause collection to fail (for
                    # example, a repository removed by a concurrent edit).
                    if latest_main(root) != base:
                        print("Main advanced while generation or validation failed; retrying its latest source.", flush=True)
                        continue
                    raise
                # Even a no-op render must be based on the latest source.
                if latest_main(root) != base:
                    print("Main advanced during collection; regenerating from its latest source.", flush=True)
                    continue
                if not changed:
                    print("README and snapshots are already current.", flush=True)
                    return base
                git(worktree, "--literal-pathspecs", "add", "--all", "--", *sorted(changed))
                # Set identity only for this commit, without changing the user's
                # repository or global Git configuration.
                git(worktree, "-c", "user.name=github-actions[bot]",
                    "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
                    "commit", "-m", "chore: publish generated README and snapshots")
                commit = git(worktree, "rev-parse", "HEAD").stdout.strip()
                pushed = git(worktree, "push", "origin", "HEAD:refs/heads/main", check=False)
                if pushed.returncode == 0:
                    print(f"Published {commit}", flush=True)
                    return commit
                current = latest_main(root)
                # A transport error may be reported after the server accepted
                # the push. Verify before retrying or reporting failure.
                accepted = git(root, "merge-base", "--is-ancestor", commit, current, check=False)
                if accepted.returncode == 0:
                    print(f"Verified published commit {commit} on main.", flush=True)
                    return commit
                if current == base:
                    raise RuntimeError("Push failed while main was unchanged; check repository write permissions or branch rules")
                print("Main advanced before push; regenerating from its latest source.", flush=True)
            finally:
                try:
                    # A later collector/validation failure or rejected push
                    # must not erase earlier successful observations on retry.
                    try:
                        carried = observations.merge(carried, observations.load(worktree / ARCHIVE_PATH))
                    finally:
                        checkpoint_observations(root, carried)
                finally:
                    # Only our disposable worktree, never the caller's checkout.
                    git(root, "worktree", "remove", "--force", str(worktree))
    raise RuntimeError(f"Main kept advancing across {max_attempts} attempts; no stale output was pushed. Rerun the publisher.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--max-attempts", type=int, default=5)
    parser.add_argument("--cached", action="store_true", help="Render validated current snapshots without collecting, after a backfill")
    args = parser.parse_args()
    if args.max_attempts < 1:
        parser.error("--max-attempts must be positive")
    try:
        if args.cached:
            published_sha = publish(max_attempts=args.max_attempts, cached=True)
        else:
            published_sha = publish(max_attempts=args.max_attempts)
        # Expose only the accepted revision, including an already-current main.
        # Deployment must check out this revision, not the invoking checkout.
        if output := os.environ.get("GITHUB_OUTPUT"):
            with open(output, "a", encoding="utf-8") as stream:
                stream.write(f"published_sha={published_sha}\n")
    except (RuntimeError, OSError, ValueError) as error:
        raise SystemExit(str(error)) from error


if __name__ == "__main__":
    main()
