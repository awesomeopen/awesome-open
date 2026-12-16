#!/usr/bin/env python3
"""Rebuild the Builder's bounded research sample using Python 3.10+ and Git.

python3 refresh.py --out dist/sources.json   # locked, deterministic
python3 refresh.py --out dist/sources.json --update   # review both diffs

Only read the selected public GitHub repositories. No submodule checkout,
execution of fetched files, downstream HTTP crawling or new source discovery.
Coverage counts recognized Markdown rows, including dropped or sampled rows.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import html
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
# Keep published comparison references out of both discovery and candidate data.
HOLDOUT = "ishandutta2007/"
MAX_BYTES = 4_000_000
LINK = re.compile(r"(?<!!)\[([^\[\]\n]{1,200})\]\(([^\s()]{1,512})(?:\s+[^)]*)?\)")
HEADER = re.compile(r"^(#{1,6})\s+(.+?)\s*#*$")
ROW = re.compile(r"^(?:[-*+]\s+|\d+[.)]\s+|\||\[\*\*)")
SKIP_GROUP = re.compile(
    r"\b(books?|courses?|sponsors?|contribut(?:ion|ing|ors?)|articles?|"
    r"papers?|tutorials?|meetups?|videos?|podcasts?|blogs?|publications?|"
    r"licenses?|communities|awesome lists|playlists?|newsletters?|news|"
    r"self-advertisement|inspiration|presentations?|talks?|students?|"
    r"conferences?|workshops?|jobs?|datasets?|thank you|acknowledgments?)\b", re.I)
NON_PROJECT = re.compile(
    r"^(?:awesome\b.*|github|link|demo|website|here|code|source code|paper|"
    r"repository|github repo|discord server|official forum|api reference|"
    r"slides|readme|official|download|docs?|pdf|index|home|back to top|"
    r"documentation|view|sponsor|more|video|source|www|https?://.*)$", re.I)
# These HTTPS roots also appear in the pinned corpus. Leave other HTTP links out.
UPGRADE = {"http://opencv.org": "https://opencv.org/",
           "http://gazebosim.org": "https://gazebosim.org/",
           "http://www.ros.org": "https://www.ros.org/"}


def plain(label):
    text = LINK.sub(r"\1", label)
    text = re.sub(r":[a-z0-9_+-]+:|[*`]|<[^>]+>|\[\!.*", "", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip(" #|:").strip()


def destination(raw, repo):
    url = UPGRADE.get(raw.rstrip("/"), raw)
    if not re.fullmatch(r"https://[a-zA-Z0-9.-]+(?:/[^<>\x00-\x20\\\"']*)?", url):
        return
    host = urlsplit(url).hostname
    if (not re.fullmatch(r"(?:[a-z0-9-]+\.)+[a-z]{2,}", host)
            or host.endswith((".localhost", ".local", ".internal"))):
        return
    if host in {"github.com", "www.github.com"}:
        if not re.fullmatch(r"/[a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+(?:/wiki)?/?", urlsplit(url).path):
            return
        path = urlsplit(url).path.strip("/").lower()
        if path == repo.lower() or path.startswith((HOLDOUT, "sponsors/", "topics/")) or "/awesome-" in path:
            return
    elif host in {"youtu.be", "x.com", "twitter.com", "www.youtube.com",
                  "arxiv.org", "medium.com", "www.amazon.com", "doi.org",
                  "stackoverflow.com", "www.reddit.com", "www.linkedin.com",
                  "www.bilibili.com", "blog.csdn.net", "item.jd.com"}:
        return
    if urlsplit(url).path.lower().endswith((".pdf", ".zip", ".exe", ".tgz", ".png", ".jpg")):
        return
    return url


def sample(text, repo, cap):
    """Select the first candidate in each section, then the second, etc."""
    skipped = Counter()
    seen, grouped = set(), defaultdict(list)
    headings = {}
    summary = None
    fence = None
    for number, line in enumerate(text.split("\n"), 1):
        line = line.strip()
        if line.startswith(("```", "~~~")):
            fence = None if fence == line[:3] else (fence or line[:3])
            continue
        if fence:
            continue
        if header := HEADER.match(line):
            level = len(header.group(1))
            headings = {k: v for k, v in headings.items() if k < level}
            headings[level] = plain(header.group(2))[:88] or "General"
            summary = None
            continue
        if match := re.search(r"<summary>.*?<(?:strong|h2)>([^<]+)</(?:strong|h2)>", line, re.I):
            summary = plain(match[1])[:88]
        if line.startswith("</details>"):
            summary = None
        if not ROW.match(line) or not (link := LINK.search(line)):
            continue
        name, raw = link.groups()
        if raw.startswith("#"):
            continue
        section = summary or next(reversed(headings.values()), "General")
        if (any(SKIP_GROUP.search(title) for level, title in headings.items() if level > 1) or
                section.lower() in {"forum", "community", "events", "external resources"} or
                "💀" in line or "~~" in line):
            skipped["outOfScope"] += 1
            continue
        if line.startswith("|") and name.lower() in ("link", "github"):
            name = line.split("|")[1]
        name = re.split(r" (?:-|—|:) ", plain(name))[0]
        if (not 2 <= len(name) <= 65 or not re.search(r"[A-Za-z]", name)
                or NON_PROJECT.match(name) or re.search(r"[<>\[\]{}|⭐\x00-\x1f]", name)):
            skipped["label"] += 1
            continue
        if not (url := destination(raw, repo)):
            skipped["destination"] += 1
            continue
        key = url.rstrip("/")
        if key.startswith("https://github.com/"):
            key = key.lower().removesuffix(".git")
        if key in seen:
            skipped["duplicate"] += 1
            continue
        seen.add(key)
        grouped[section].append(dict(name=name, url=url, section=section, line=number))
    ordered = sorted((rank, item["line"], item) for group in grouped.values()
                     for rank, item in enumerate(group))
    entries = [item for _, _, item in sorted(ordered[:cap], key=lambda x: x[1])]
    skipped["sampleLimit"] += len(ordered) - len(entries)
    return dict(coverage=dict(total=len(entries)+sum(skipped.values()),
                              imported=len(entries), skipped=sum(skipped.values()),
                              reasons=dict(sorted(skipped.items()))), entries=entries)


def detect_license(text):
    """Detect the list repository license from its root license file."""
    start = " ".join(text[:500].lower().split())
    # The long-form CC deed places its full title after the introductory notices.
    if (text.startswith("Attribution 4.0 International\n") and
            "Creative Commons Attribution 4.0 International Public License" in text[:5000]):
        return "CC-BY-4.0"
    for label, marker in (
        ("CC0-1.0", "cc0 1.0 universal"),
        ("CC-BY-SA-3.0", "attribution-sharealike 3.0 unported"),
        ("CC-BY-SA-4.0", "attribution-sharealike 4.0 international"),
        ("CC-BY-NC-SA-4.0", "attribution-noncommercial-sharealike 4.0 international"),
        ("CC-BY-4.0", "creative commons attribution 4.0 international"),
        ("Apache-2.0", "apache license version 2.0"),
        ("MIT", "mit license"),
        ("Unlicense", "this is free and unencumbered software released into the public domain"),
    ):
        if marker in start:
            return label
    return "Unknown"


def fetch(record, update, cache):
    repo = record["repo"]
    if (not re.fullmatch(r"[A-Za-z0-9-]+/[A-Za-z0-9_.-]+", repo)
            or repo.lower().startswith(HOLDOUT) or repo.split("/")[1] in {".", ".."}):
        raise ValueError(repo)
    revision = record["revision"]
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError(revision)
    url = "https://github.com/" + repo
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_LFS_SKIP_SMUDGE="1")
    if "SSL_CERT_FILE" in env and "GIT_SSL_CAINFO" not in env:
        env["GIT_SSL_CAINFO"] = env["SSL_CERT_FILE"]
    folder = cache / repo.replace("/", "__")

    def git(*args):
        return subprocess.check_output(["git", *args], cwd=folder, env=env, timeout=90)

    if not folder.exists():
        folder.mkdir()
        git("init", "--quiet", "--bare")
        git("remote", "add", "origin", url + ".git")
    if git("remote", "get-url", "origin").decode().strip().lower() != (url + ".git").lower():
        raise ValueError("Unexpected origin for " + repo)
    if update or subprocess.run(["git", "cat-file", "-e", revision], cwd=folder,
                                env=dict(env, GIT_NO_LAZY_FETCH="1"), stderr=subprocess.DEVNULL).returncode:
        git("fetch", "--quiet", "--no-tags", "--filter=blob:none", "--depth=1",
            "origin", "HEAD" if update else revision)
        revision = git("rev-parse", "FETCH_HEAD").decode().strip()
    paths = git("ls-tree", "--name-only", revision).decode().splitlines()
    path = next((x for x in paths if x.lower() == "readme.md"), None)
    if not path:
        raise ValueError("Missing root README.md in " + repo)
    license_path = next((x for x in paths if x.lower() in ("license", "license.md", "license.txt")), None)
    date = git("show", "-s", "--format=%cs", revision).decode().strip()

    def read(path):
        object_id = revision + ":" + path
        if int(git("cat-file", "-s", object_id)) > MAX_BYTES:
            raise ValueError(f"{repo}/{path} exceeds size limit")
        return git("cat-file", "blob", object_id).decode("utf-8-sig")

    license_id = detect_license(read(license_path)) if license_path else "Unknown"
    rows = sample(read(path), repo, record["cap"])
    if not rows["entries"]:
        raise ValueError("No usable entries in " + repo)
    return dict(repo=repo, name=record["name"], url=url, revision=revision, path=path,
                date=date, license=license_id, tags=record["tags"], **rows)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--lock", type=Path, default=ROOT/"sources.lock.json")
    p.add_argument("--out", type=Path, default=ROOT/"sources.json")
    p.add_argument("--update", action="store_true", help="advance all pins and observation date")
    p.add_argument("--cache", type=Path, help="optional trusted local Git cache")
    args = p.parse_args()
    lock = json.loads(args.lock.read_text(encoding="utf8"))
    repos = [r["repo"].lower() for r in lock["sources"]]
    if not repos or len(set(repos)) != len(repos):
        raise ValueError("Supply at least one source, with unique owners and names")
    if any(type(r["cap"]) is not int or not 1 <= r["cap"] <= 500 for r in lock["sources"]):
        raise ValueError("Sample caps must be integers from 1 to 500")
    if args.cache:
        args.cache.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as pool:
        cache = args.cache or Path(tmp)
        sources = list(pool.map(lambda r: fetch(r, args.update, cache), lock["sources"]))
    if args.update:
        lock["date"] = datetime.now(timezone.utc).date().isoformat()
        for record, source in zip(lock["sources"], sources):
            record["revision"] = source["revision"]
    else:
        if [r["revision"] for r in lock["sources"]] != [s["revision"] for s in sources]:
            raise RuntimeError("Revision mismatch")
    result = dict(version=1, date=lock["date"], sources=sources)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n",
                        encoding="utf8", newline="\n")
    if args.update:
        args.lock.write_text(json.dumps(lock, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
    print(f"{len(sources)} lists, {sum(len(s['entries']) for s in sources)} candidate rows")


if __name__ == "__main__":
    main()
