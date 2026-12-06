#!/usr/bin/env python3
"""Offline checks at the collected-data and accepted-site boundaries.

The publisher selects regression tests through its existing data-check switch.
These checks validate actual snapshot and site inputs beyond the fixtures.
No collector, clock-based update, Git write or network request runs here.
"""
import argparse
from datetime import date
import json
from pathlib import Path
import sys
import tempfile

import published_hn
import update_hn
import weekly_scoreboard

def check_snapshot(catalog, evidence):
    """Exercise fresh data through current-only ranking, without saving a week."""
    weekly_scoreboard.validate_evidence(evidence)
    today = date.fromisoformat(catalog['metrics_as_of'])
    current = weekly_scoreboard.snapshot(catalog, evidence, today)
    projected = weekly_scoreboard.snapshot(catalog, update_hn.display_evidence(evidence), today)
    if current != projected:
        raise ValueError('Retained HN display changed current-only Scoreboard')
    weekly_scoreboard.validate(current)
    return current


def check_collected(root):
    from publish_readme import run
    with tempfile.TemporaryDirectory(prefix='scheduled-catalog-') as directory:
        target = Path(directory) / 'catalog.json'
        run(root, sys.executable, 'scripts/build_catalog.py', '--output', str(target))
        catalog = json.loads(target.read_text())
        evidence = json.loads((Path(root) / 'data/hn_evidence.json').read_text())
        check_snapshot(catalog, evidence)
        weekly_scoreboard.load(Path(root) / weekly_scoreboard.PATH)
        print(f'Collected snapshot: {len(catalog["projects"])} canonical records; current-only Scoreboard verified')


def check_site(site, source_sha):
    """Check the one real accepted-revision build, before artifact upload."""
    site = Path(site).resolve()
    def require(name):
        path = (site / name).resolve()
        if not path.is_relative_to(site) or not path.is_file() or not path.stat().st_size:
            raise ValueError('Missing or unsafe required site output: ' + name)
        return path
    for name in ('index.html', 'catalog.json', 'search-text.json', 'observatory/index.html',
                 'scoreboard/index.html', 'spotlight/index.html', 'data/hn_evidence.json'):
        require(name)
    catalog = json.loads(require('catalog.json').read_text())
    if catalog['source_sha'] != source_sha:
        raise ValueError('Site catalog does not identify the accepted revision')
    ids = [p['id'] for p in catalog['projects']]
    if not ids or len(ids) != len(set(ids)):
        raise ValueError('Site canonical records are empty or duplicated')
    evidence = published_hn.materialize(json.loads(require('data/hn_evidence.json').read_text()))
    check_snapshot(catalog, evidence)
    for project in catalog['projects']:
        require('records/' + project['id'] + '.html')
        for key in ('chart_url', 'comparison_chart_url', 'broad_evidence_url', 'matched_evidence_url'):
            if value := (project.get('hn') or {}).get(key):
                require(value.split('#')[0])
    edition = catalog.get('scoreboard_edition')
    snapshot = site / 'scoreboard/snapshot.json'
    if edition is not None:
        if (not isinstance(edition, dict) or edition.get('preview') is not False
                or not isinstance(edition.get('week'), str)
                or not isinstance(edition.get('recorded_on'), str)):
            raise ValueError('Invalid production Scoreboard edition')
        doc = json.loads(require('scoreboard/snapshot.json').read_text())
        if not isinstance(doc, dict) or doc.pop('preview', None) is not False:
            raise ValueError('Production Scoreboard is provisional or malformed')
        weekly_scoreboard.validate(doc)
        if any(doc[key] != edition[key] for key in ('week', 'recorded_on')):
            raise ValueError('Scoreboard snapshot does not match the advertised edition')
    elif snapshot.exists():
        raise ValueError('Scoreboard snapshot exists without an advertised edition')
    print(f'Accepted site: {len(ids)} records and all referenced HN assets verified')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site', type=Path)
    parser.add_argument('--source-sha')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    if args.site:
        if not args.source_sha:
            parser.error('--site requires --source-sha')
        check_site(args.site, args.source_sha)
    else:
        check_collected(root)


if __name__ == '__main__':
    main()
