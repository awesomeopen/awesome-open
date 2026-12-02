#!/usr/bin/env python3
"""Recover presentation metadata from an explicitly verified published cache.

Offline only. Reads exact observations already retained by the current queue;
never imports stories, changes collector checkpoints or infers collection dates.
"""
import argparse
from copy import deepcopy
import json
from pathlib import Path
import update_hn as hn


def recover(current, published, identities, published_assets=None):
    hn.validate_queue(current)
    hn.validate_queue(published)
    result = deepcopy(current)
    contexts = hn.published_contexts(current)
    maximum = hn.current_display_maximum(published)
    restored = []
    old = {hn.canonical_url(p['readme_url']): p for p in published['projects']}
    for key, record in current.get('queue', {}).items():
        good = record.get('last_good')
        previous = old.get(key)
        if (key in contexts or not good or previous is None or key not in identities
                or good['months'] != published['months']
                or good['months'][-1] >= current['months'][-1]
                or not hn.identity_matches(good, identities[key])
                or not hn.chart_displayable(previous)):
            continue
        # A display-name-only difference is harmless; every evidence byte and
        # matching/query field must otherwise agree with the published chart.
        if ({k: v for k, v in good['project'].items() if k != 'name'} !=
                {k: v for k, v in previous.items() if k != 'name'}):
            continue
        if published_assets is not None:
            actual = (published_assets / (previous['slug'] + '.svg')).read_text()
            expected = hn.svg(previous, {**published, 'shared_monthly_maximum': maximum})
            if actual != expected:
                raise ValueError('Published chart does not prove the recovered scale: ' + previous['slug'])
        contexts[key] = {'observation': hn.observation_key(good), 'monthly_maximum': maximum}
        restored.append(key)
    result['display_contexts'] = contexts
    return result, restored


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--published-cache', type=Path, required=True,
                        help='Cache from an operator-verified deployed Git revision')
    parser.add_argument('--published-assets', type=Path, required=True,
                        help='assets/hn from the same verified deployed Git revision')
    parser.add_argument('--current', type=Path, default=hn.EVIDENCE_PATH)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    identities = {hn.canonical_url(p['readme_url']): p for p in hn.catalog_projects(
        hn.SOURCE_PATH.read_text(), json.loads(hn.PROJECTS_PATH.read_text())['projects'],
        hn.project_aliases.load_optional(hn.ROOT / hn.project_aliases.PATH))}
    result, restored = recover(json.loads(args.current.read_text()),
                               json.loads(args.published_cache.read_text()), identities, args.published_assets)
    hn.write_evidence(args.output, result)
    print(json.dumps({'restored': restored, 'count': len(restored)}, indent=2))


if __name__ == '__main__':
    main()
