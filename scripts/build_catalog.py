#!/usr/bin/env python3
"""Build the deterministic, offline website catalog from the curated README."""

import argparse
from copy import deepcopy
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import unquote, urlsplit, urlunsplit

import render_readme as readme
import update_stats as stats
import signals
import star_history
import deployment
import project_aliases
import project_history

ROOT = Path(__file__).resolve().parents[1]
ALTERNATIVES_LABEL = "<br>Alternative to: "
TABLE_HEADER = "| Project | Description |"
TABLE_SEPARATOR = re.compile(r"^\|\s*:?-{3,}:?\s*\|\s*:?-{3,}:?\s*\|$")
SLUG = re.compile(r"[a-z0-9][a-z0-9-]*")


def canonical_url(value):
    """Validate an absolute HTTP(S) URL and normalize only known identity rules.

    Host names are case insensitive. GitHub owner/repository paths are too;
    other path segments, query strings, and fragments remain case sensitive.
    Only root paths and GitHub repository URLs normalize a trailing slash;
    a generic /tool and /tool/ may identify different resources.
    """
    if not isinstance(value, str) or not value:
        raise ValueError("Expected a nonempty HTTP(S) URL")
    # Check before urlsplit, which otherwise silently removes some controls.
    if any(char.isspace() or unicodedata.category(char) == "Cc" for char in value):
        raise ValueError("Whitespace or control character in URL")
    if "\\" in value or any(unicodedata.category(char) == "Cc" for char in unquote(value)):
        raise ValueError("Unsafe control character or backslash in URL")
    try:
        parsed = urlsplit(value)
        host, port = parsed.hostname, parsed.port
    except ValueError as error:
        raise ValueError("Invalid HTTP(S) URL: " + value) from error
    if parsed.scheme not in {"http", "https"} or not host:
        raise ValueError("Expected an absolute HTTP(S) URL: " + value)
    if parsed.username is not None or parsed.password is not None or "%" in parsed.netloc:
        raise ValueError("Credentials or encoded host in URL")
    host = host.lower()
    netloc = "[" + host + "]" if ":" in host else host
    if port is not None and (parsed.scheme, port) not in {("http", 80), ("https", 443)}:
        netloc += ":" + str(port)
    path = "" if parsed.path == "/" else parsed.path
    if host == "github.com":
        segments = path.split("/")
        segments[1:3] = [part.lower() for part in segments[1:3]]
        path = "/".join(segments)
        if re.fullmatch(r"/[\w.-]+/[\w.-]+/", path):
            path = path[:-1]
    return urlunsplit((parsed.scheme, netloc, path, parsed.query, parsed.fragment))


def category_id(name):
    """GitHub-style heading anchor for the catalog's plain category headings."""
    without_tags = re.sub(r"<[^>]*>", "", name)
    return re.sub(r"[^\w -]", "", without_tags.lower()).replace(" ", "-")


# Short category headings keep the IDs of their former long names, so catalog links,
# category art and stored evidence stay valid. The README anchor follows the heading.
CATEGORY_IDS = {
    "AI": "ai--language-models", "Commerce": "business--commerce", "Socials": "communication--social",
    "Creative": "creative--media", "DBs & Search": "databases--search", "Dev Tools": "developer-tools",
    "Education": "education--research", "Finance": "finance--trading", "Gaming": "games--emulation",
    "Health": "health--medicine", "Home": "home-automation", "Infrastructure": "infrastructure--devops",
    "Knowledge": "knowledge-management", "Maps": "maps--geospatial", "OS & Firmware": "operating-systems--firmware",
    "Productivity": "productivity--office", "Hardware": "robotics--hardware", "Science": "science--engineering",
    "Security": "security--privacy", "Storage": "storage--file-management",
}


def _nonempty_text(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Expected nonempty " + label)
    return value


def _projects(document, label, require_schema=True, versions=(1,)):
    if not isinstance(document, dict):
        raise ValueError("Expected " + label + " object")
    if document.get("schema_version", None if require_schema else 1) not in versions:
        raise ValueError("Unsupported " + label + " schema")
    projects = document.get("projects")
    if not isinstance(projects, list) or not all(isinstance(item, dict) for item in projects):
        raise ValueError("Expected " + label + " projects list")
    return projects


def _alternative_evidence(document):
    by_url = {}
    for project in _projects(document, "alternatives"):
        url = canonical_url(project.get("readme_url"))
        if url in by_url:
            raise ValueError("Duplicate alternatives evidence for " + url)
        alternatives = project.get("alternatives")
        if not isinstance(alternatives, list) or not 1 <= len(alternatives) <= 3:
            raise ValueError("Expected one to three reviewed alternatives for " + url)
        names = set()
        for alternative in alternatives:
            if not isinstance(alternative, dict):
                raise ValueError("Expected a reviewed alternative object")
            name = _nonempty_text(alternative.get("name"), "alternative name")
            if name in names:
                raise ValueError("Duplicate alternative name for " + url)
            names.add(name)
            source_url = canonical_url(alternative.get("source_url"))
            if not source_url.startswith("https://"):
                raise ValueError("Alternative evidence must use HTTPS")
            checked = _nonempty_text(alternative.get("checked_utc_date"), "checked UTC date")
            if date.fromisoformat(checked).isoformat() != checked:
                raise ValueError("Expected an ISO checked UTC date")
            _nonempty_text(alternative.get("scope"), "alternative scope")
            # Preserve complete reviewed evidence, including optional claimant,
            # source_quote, confidence, and target_url, without interpreting HTML.
            for key, value in alternative.items():
                if key.endswith("_url"):
                    canonical_url(value)
        by_url[url] = deepcopy(alternatives)
    return by_url


def _hn_evidence(document):
    by_url = {}
    slugs = set()
    for project in _projects(document, "HN evidence", require_schema=False, versions=(1, 2)):
        url = canonical_url(project.get("readme_url"))
        slug = project.get("slug")
        if not isinstance(slug, str) or SLUG.fullmatch(slug) is None:
            raise ValueError("Invalid HN asset slug")
        if slug in slugs or url in by_url:
            raise ValueError("Duplicate HN evidence URL or asset slug")
        slugs.add(slug)
        if type(project.get("eligible")) is not bool:
            raise ValueError("Expected boolean HN eligibility")
        by_url[url] = None
        if readme.hn.chart_displayable(project):
            count = project.get("story_count")
            if type(count) is not int or count < 0:
                raise ValueError("Expected a nonnegative HN story count")
            canonical_url(project.get("search_url"))
            by_url[url] = {
                "slug": slug,
                "chart_url": "assets/hn/" + slug + ".svg",
                "search_url": project["search_url"],
                "total_stories": count,
                "matched_evidence_url": "assets/hn/" + slug + "-evidence.html#matched",
            }
            if project.get('display_window'):
                context = project['display_window']
                by_url[url]['window'] = {'first': context['months'][0], 'last': context['months'][-1],
                                        'monthly_maximum': context['monthly_maximum'],
                                        'refresh_pending': context['refresh_pending']}
            if "broad_story_count" in project:
                broad = project["broad_story_count"]
                if type(broad) is not int or broad < count:
                    raise ValueError("Expected HN broad count to include matched stories")
                canonical_url(project.get("broad_search_url"))
                by_url[url].update({
                    "broad_total_stories": broad,
                    "broad_search_url": project["broad_search_url"],
                    "broad_evidence_url": "assets/hn/" + slug + "-evidence.html#broad",
                    "comparison_chart_url": "assets/hn/" + slug + "-comparison.svg",
                })
    return by_url


def _github_metadata(url, snapshot):
    # Reuse the README repository grammar after case/slash normalization.
    # HTTP links identify the same kind of repository but retain their own URL.
    lookup_url = "https://" + url[len("http://"):] if url.startswith("http://") else url
    match = stats.ROW.match("| [Project](" + lookup_url + ") |")
    if not match:
        return None
    repo = match[2].lower()
    record = snapshot["repositories"].get(repo)
    if record is None:
        return None
    license_id = (record.get("license") or {}).get("spdx_id")
    if not license_id or license_id in {"NOASSERTION", "OTHER"}:
        license_id = None
    metadata = {
        "repo": repo,
        "primary_language": record.get("language"),
        "stars": record["stargazers_count"],
        "license": license_id,
        "created_at": record["created_at"],
        "pushed_at": record.get("pushed_at"),
        "status": record.get("status", "fresh"),
        "last_success_at": record.get("last_success_at", snapshot["as_of"]),
        "last_attempt": record.get("last_attempt"),
    }
    # Include archived when the snapshot recorded a value.
    if record.get("archived") is not None:
        metadata["archived"] = record["archived"]
    return metadata



def load_function_summaries(path):
    """Optional curated evidence; no network or clock dependency."""
    path = Path(path)
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


def attach_function_summaries(projects, document):
    """Validate identity/provenance and expose only reviewed plain-text summaries."""
    if document is None:
        return
    if not isinstance(document, dict) or document.get("schema_version") != 1 or not isinstance(document.get("summaries"), dict):
        raise ValueError("Invalid function summaries schema")
    by_id = {p["id"]: p for p in projects.values()}
    for pid, entry in document["summaries"].items():
        if not isinstance(entry, dict) or entry.get("review_status") not in {"pending", "approved", "rejected"}:
            raise ValueError("Invalid function summary review status")
        if entry["review_status"] != "approved":
            continue
        project = by_id.get(pid)
        if project is None or canonical_url(entry.get("project_url")) != project["url"]:
            raise ValueError("Function summary identity mismatch: " + pid)
        text = _nonempty_text(entry.get("text"), "function summary")
        if not 40 <= len(text.split()) <= 80 or len(text) > 2000:
            raise ValueError("Function summary must contain 40–80 words")
        if any(unicodedata.category(c) == "Cc" for c in text):
            raise ValueError("Control character in function summary")
        checked = entry.get("checked_at")
        if not isinstance(checked, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", checked):
            raise ValueError("Function summary needs an ISO review date")
        date.fromisoformat(checked)
        _nonempty_text(entry.get("reviewed_by"), "function summary reviewer")
        sources = entry.get("sources")
        if not isinstance(sources, list) or not 1 <= len(sources) <= 3:
            raise ValueError("Function summary needs one to three official sources")
        for source in sources:
            if not isinstance(source, dict):
                raise ValueError("Invalid function summary source")
            url = canonical_url(source.get("url"))
            if not url.startswith("https://"):
                raise ValueError("Function summary sources must use HTTPS")
            _nonempty_text(source.get("title"), "source title")
            revision = source.get("revision")
            if revision is not None and (not isinstance(revision, str) or not re.fullmatch(r"[0-9a-f]{40}", revision)):
                raise ValueError("Source revision must be a full Git commit SHA")
        features = entry.get('features', [])
        if not isinstance(features, list) or len(features) > 5:
            raise ValueError('Function summary features must be a list of up to five items')
        source_urls = {canonical_url(s['url']) for s in sources}
        for feature in features:
            if not isinstance(feature, dict) or set(feature) != {'title', 'text', 'source_url'}:
                raise ValueError('Invalid function feature fields')
            for key, limit in (('title', 80), ('text', 400)):
                value = _nonempty_text(feature.get(key), 'feature ' + key)
                if len(value) > limit or any(unicodedata.category(c) == 'Cc' for c in value):
                    raise ValueError('Invalid function feature ' + key)
            if canonical_url(feature['source_url']) not in source_urls:
                raise ValueError('Function feature must cite a reviewed summary source')
        project["function_summary"] = {"text": text, "sources": deepcopy(sources), "checked_at": checked,
                                       "features": deepcopy(features)}


def build_catalog(source, snapshot, alternatives, evidence, source_sha=None, optional_signals=None, function_summaries=None, *, deployment_evidence=None, star_evidence=None, aliases=None, history=None, hn_identities=None):
    """Return a fresh JSON-compatible catalog; never fetch data or read a clock.

    Category order follows the source, projects sort by name and canonical URL,
    and each category membership is counted once. Empty project tables remain
    usable categories with count zero; non-catalog headings are excluded.
    """
    if source_sha is not None and (not isinstance(source_sha, str)
            or re.fullmatch(r"[0-9a-fA-F]{40}", source_sha) is None):
        raise ValueError("source_sha must be a full 40-character Git commit SHA")
    if optional_signals is not None:
        signals.validate_snapshot(optional_signals)
    readme.validate_source(source)
    metrics_as_of = readme.validate_snapshot(snapshot).isoformat()
    by_alternative = _alternative_evidence(alternatives)
    by_hn = _hn_evidence(readme.display_hn_evidence(source, evidence, hn_identities) if 'months' in evidence else evidence)
    categories, projects = {}, {}
    heading_ids = set()
    leaders = stats.category_leaders(source, snapshot["repositories"])
    section_number = 0
    current = None
    in_project_table = False

    def ensure_category():
        if current is None:
            raise ValueError("Project table or entry must follow a level-two category heading")
        if current["id"] not in categories:
            categories[current["id"]] = {**current, "count": 0}
        return current["id"]

    for line_number, line in enumerate(source.splitlines(), 1):
        if line.startswith("## "):
            section_number += 1
            name = _nonempty_text(line[3:].strip(), "category heading")
            base = CATEGORY_IDS.get(name) or category_id(name)
            if not base:
                raise ValueError("Category heading must have a nonempty anchor")
            anchor, suffix = base, 0
            while anchor in heading_ids:
                suffix += 1
                anchor = base + "-" + str(suffix)
            heading_ids.add(anchor)
            current = {"id": anchor, "name": name}
            in_project_table = False
            continue
        if line == TABLE_HEADER:
            ensure_category()
            in_project_table = True
            continue
        if TABLE_SEPARATOR.fullmatch(line):
            continue
        match = readme.ENTRY.fullmatch(line)
        if match is None:
            if line.lstrip().startswith("|") and (in_project_table or line.lstrip().startswith(("| [", "| **["))):
                raise ValueError(f"Malformed project row at line {line_number}: {line}")
            if line.strip() and not line.startswith("|"):
                in_project_table = False
            continue
        category = ensure_category()
        in_project_table = True
        name, url, description = match.groups()
        _nonempty_text(name, "project name")
        url = canonical_url(url)
        inline_alternatives = stats.alternatives(line)
        if inline_alternatives:
            description = description.split(ALTERNATIVES_LABEL, 1)[0]
        description = _nonempty_text(description.strip(), "project description")
        reviewed = by_alternative.get(url, [])
        expected = [(item["name"], item["source_url"]) for item in reviewed]
        if inline_alternatives != expected:
            raise ValueError("Missing or inconsistent reviewed alternatives for " + url)
        if url in projects:
            project = projects[url]
            if any(project[key] != value for key, value in
                   (("name", name), ("description", description), ("alternatives", reviewed))):
                raise ValueError("Conflicting cross-listed project data for " + url)
        else:
            project = projects[url] = {
                "id": hashlib.sha256(url.encode("utf-8")).hexdigest(),
                "name": name,
                "url": url,
                "description": description,
                "categories": [],
                "leader_categories": [],
                "github": _github_metadata(url, snapshot),
                "signals": signals.for_repository(optional_signals, url.removeprefix("https://github.com/").removeprefix("http://github.com/")),
                "alternatives": deepcopy(reviewed),
                "hn": deepcopy(by_hn.get(url)),
            }
        repo_match = stats.ROW.match(line)
        if repo_match and repo_match[2].lower() in leaders.get(section_number, set()) and category not in project["leader_categories"]:
            project["leader_categories"].append(category)
        if category not in project["categories"]:
            project["categories"].append(category)
            categories[category]["count"] += 1
    for project in projects.values():
        record = (project.get("signals") or {}).get("languages")
        good = record.get("last_good") if record else None
        project["languages"] = (sorted(good["value"], key=lambda name: (-good["value"][name], name))
                                if good is not None else None)
        project["language_status"] = record["status"] if record else "unknown"
    project_history.attach(projects, history, canonical_url)
    project_aliases.attach(projects, aliases, canonical_url)
    attach_function_summaries(projects, function_summaries)
    star_history.attach(projects, star_evidence, readme.hn.display_evidence(evidence) if star_evidence is not None else evidence)
    deployment.attach(projects, deployment_evidence, canonical_url)
    unused = sorted(by_alternative.keys() - projects.keys())
    if unused:
        raise ValueError("Reviewed alternatives refer to unlisted projects: " + ", ".join(unused))
    return {
        "schema_version": 1,
        "metrics_as_of": metrics_as_of,
        "signals_collected_at": optional_signals["collected_at"] if optional_signals else None,
        "signals_source_sha": optional_signals["source_sha"] if optional_signals else None,
        "source_sha": source_sha.lower() if source_sha is not None else None,
        "category_memberships": sum(item["count"] for item in categories.values()),
        "categories": list(categories.values()),
        "projects": sorted(projects.values(), key=lambda item: (item["name"].casefold(), item["name"], item["url"])),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "tmp/site/catalog.json")
    parser.add_argument("--source-sha", help="Optional full source commit SHA; never inferred from checkout")
    args = parser.parse_args()
    source = (ROOT / "README.source.md").read_text(encoding="utf-8")
    snapshot, alternatives, evidence = (
        json.loads((ROOT / "data" / filename).read_text(encoding="utf-8"))
        for filename in ("github_metrics.json", "alternatives.json", "hn_evidence.json")
    )
    catalog = build_catalog(source, snapshot, alternatives, evidence, args.source_sha,
                            signals.load_optional(ROOT / "data/project_signals.json"),
                            load_function_summaries(ROOT / "data/function_summaries.json"),
                            deployment_evidence=deployment.load_optional(ROOT / "data/deployment_evidence.json"),
                            star_evidence=star_history.load_optional(ROOT / "data/star_history.json"),
                            aliases=project_aliases.load_optional(ROOT / project_aliases.PATH),
                            history=project_history.load_optional(ROOT / project_history.PATH),
                            hn_identities=readme.load_hn_identities(source, ROOT))
    output = json.dumps(catalog, indent=2, ensure_ascii=False, sort_keys=True) + "\n"
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(output, encoding="utf-8")
    print(f"Built {args.output} offline: {len(catalog['projects'])} projects, "
          f"{catalog['category_memberships']} category memberships.")


if __name__ == "__main__":
    main()
