"""Inactive editorial rehearsal: validate membership proposals without writing files.

No publisher, collector or renderer imports this module. A fresh-head serialized
merge adapter and historical-record rendering are prerequisites to activation.
"""
import argparse
from copy import deepcopy
from datetime import date
import hashlib
import json
from pathlib import Path
import re

from build_catalog import canonical_url

CEILING = 667
SECTIONS = {'catalog', 'found', 'revisit', 'formerly_listed'}


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':'),
                                    ensure_ascii=False).encode()).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text(value):
    return isinstance(value, str) and bool(value.strip())


def identity(record):
    require(isinstance(record, dict), 'Missing record')
    url = canonical_url(record.get('url'))
    require(record.get('id') == hashlib.sha256(url.encode()).hexdigest(), 'Identity mismatch')
    require(record.get('url') == url and text(record.get('name')), 'Noncanonical record')
    categories = record.get('categories')
    require(isinstance(categories, list) and categories and all(text(c) for c in categories)
            and len(categories) == len(set(categories)), 'Invalid categories')
    return record['id']


def review(value, section):
    require(isinstance(value, dict) and set(value) ==
            {'sources', 'checked_at', 'editor', 'decision_url', 'reason', 'trigger'}, 'Missing review')
    require(text(value['editor']) and text(value['reason']), 'Missing editor/reason')
    require(isinstance(value['checked_at'], str) and
            date.fromisoformat(value['checked_at']).isoformat() == value['checked_at'], 'Invalid date')
    require(isinstance(value['decision_url'], str) and re.fullmatch(
        r'https://github.com/awesomeopen/awesome-open/pull/[1-9][0-9]*', value['decision_url']),
        'Review needs a repository PR link')
    require(isinstance(value['sources'], list) and value['sources'], 'Missing source evidence')
    for source in value['sources']:
        require(isinstance(source, dict) and set(source) == {'url', 'revision'}, 'Invalid source')
        require(canonical_url(source['url']).startswith('https://'), 'Source must be HTTPS')
        require(source['revision'] is None or isinstance(source['revision'], str) and
                re.fullmatch('[a-f0-9]{40}', source['revision']), 'Invalid source revision')
    require(text(value['trigger']) if section == 'revisit' else value['trigger'] is None,
            'Revisit needs a named trigger; other sections have none')


def validate(state):
    require(isinstance(state, dict) and set(state) ==
            {'schema_version', 'mode', 'revision', 'retention', 'entries', 'events'}, 'Invalid state')
    require(type(state['schema_version']) is int and state['schema_version'] == 1 and
            state['mode'] == 'dry_run', 'Only dry-run schema 1 is supported')
    require(isinstance(state['revision'], str) and re.fullmatch('[a-f0-9]{40}', state['revision']),
            'Missing exact source revision')
    require(isinstance(state['retention'], dict) and state['retention'], 'Missing retention manifest')
    for path, sha in state['retention'].items():
        require(text(path) and not Path(path).is_absolute() and '..' not in Path(path).parts and '\\' not in path and
                isinstance(sha, str) and re.fullmatch('[a-f0-9]{64}', sha), 'Invalid retained fingerprint')
    require(isinstance(state['entries'], dict) and isinstance(state['events'], list), 'Invalid membership')
    for key, entry in state['entries'].items():
        require(isinstance(entry, dict) and set(entry) == {'record', 'section', 'note', 'review'}, 'Invalid entry')
        require(identity(entry['record']) == key and entry['section'] in SECTIONS, 'Invalid entry identity/section')
        if entry['section'] == 'catalog':
            require(entry['note'] is None, 'Catalog notes belong to source')
        else:
            require(text(entry['note']) and len(entry['note']) <= 500, 'Missing or oversized Field Note')
        if entry['review'] is not None:
            review(entry['review'], entry['section'])
            if entry['section'] == 'revisit':
                require(entry['review']['trigger'].casefold() in entry['note'].casefold(),
                        'Public Revisit note must name its trigger')
            if entry['section'] == 'formerly_listed':
                require(entry['review']['decision_url'] in entry['note'] and
                        entry['review']['reason'] in entry['note'], 'Former note must retain decision and reason')
        else:
            require(entry['section'] == 'catalog', 'Unreviewed finding')
    last = {}
    for event in state['events']:
        require(isinstance(event, dict) and set(event) ==
                {'id', 'from', 'to', 'decision_url', 'replaces', 'review', 'note',
                 'effective_publication_revision'}, 'Invalid event')
        require(event['id'] in state['entries'] and event['from'] in SECTIONS | {None}
                and event['to'] in SECTIONS and event['effective_publication_revision'] is None,
                'Dry events cannot claim publication')
        require(isinstance(event['decision_url'], str) and re.fullmatch(
            r'https://github.com/awesomeopen/awesome-open/pull/[1-9][0-9]*', event['decision_url']),
            'Invalid event decision')
        require(event['replaces'] is None or event['replaces'] in state['entries']
                and event['replaces'] != event['id'], 'Invalid event replacement')
        require(event['id'] not in last or event['from'] == last[event['id']], 'Broken event chain')
        review(event['review'], event['to'])
        require(event['decision_url'] == event['review']['decision_url'], 'Event review mismatch')
        require(event['note'] is None if event['to'] == 'catalog' else
                text(event['note']) and len(event['note']) <= 500, 'Invalid event note')
        last[event['id']] = event['to']
    require(all(state['entries'][key]['section'] == section for key, section in last.items()),
            'Event destination mismatch')
    return state


def snapshot(catalog, revision, retention):
    """Grandfather every canonical record; retain all payload fields verbatim."""
    require(catalog.get('source_sha') in (None, revision), 'Catalog revision mismatch')
    entries = {}
    for record in catalog['projects']:
        key = identity(record)
        require(key not in entries, 'Duplicate canonical record; use build_catalog output')
        entries[key] = dict(record=deepcopy(record), section='catalog', note=None, review=None)
    return validate(dict(schema_version=1, mode='dry_run', revision=revision,
                         retention=deepcopy(retention), entries=entries, events=[]))


def count(state):
    return sum(e['section'] == 'catalog' for e in state['entries'].values())


def transition(current, proposal):
    """Fresh-state check only; callers must serialize a later check-and-merge."""
    validate(current)
    require(isinstance(proposal, dict) and set(proposal) == {'base_digest', 'changes'}, 'Invalid proposal')
    require(proposal['base_digest'] == digest(current), 'Stale base; reconcile against current state')
    require(isinstance(proposal['changes'], list), 'Invalid changes')
    result = deepcopy(current)
    seen, replacements, departures, admissions = set(), {}, set(), set()
    for change in proposal['changes']:
        require(isinstance(change, dict) and set(change) ==
                {'record', 'section', 'note', 'review', 'replaces'}, 'Invalid change')
        key = identity(change['record'])
        require(key not in seen, 'Repeated change'); seen.add(key)
        section = change['section']; require(section in SECTIONS, 'Invalid destination')
        review(change['review'], section)
        old = current['entries'].get(key)
        previous = old['section'] if old else None
        require(previous != section, 'Unchanged finding; retain existing review without new work')
        if old:
            require(old['record'] == change['record'], 'Record/evidence mutation; use identity repair separately')
        if previous == 'catalog':
            require(section == 'formerly_listed', 'Catalog departures must retain history')
            departures.add(key)
        if section == 'formerly_listed':
            require(previous == 'catalog', 'Formerly listed needs Catalog history')
        if section == 'catalog':
            admissions.add(key)
        replaced = change['replaces']
        if replaced is not None:
            require(section == 'catalog' and isinstance(replaced, str) and replaced != key
                    and replaced not in replacements, 'Invalid replacement')
            replacements[replaced] = key
        result['entries'][key] = {k:deepcopy(change[k]) for k in ['record', 'section', 'note', 'review']}
        result['events'].append(dict(id=key, **{'from':previous, 'to':section},
            decision_url=change['review']['decision_url'], replaces=replaced,
            review=deepcopy(change['review']), note=change['note'], effective_publication_revision=None))
    require(set(replacements) <= departures, 'Replacement requires complete outgoing move')
    for outgoing, incoming in replacements.items():
        require(result['entries'][outgoing]['review']['decision_url'] ==
                result['entries'][incoming]['review']['decision_url'], 'Replacement needs one reviewed decision')
    if count(current) >= CEILING and admissions:
        require(set(replacements.values()) == admissions, 'At capacity every admission needs a replacement')
    require(count(result) <= CEILING or not proposal['changes'], 'Catalog ceiling exceeded')
    return validate(result)


def report(state):
    validate(state)
    notes = {s:[] for s in sorted(SECTIONS - {'catalog'})}
    for entry in state['entries'].values():
        if entry['section'] != 'catalog':
            notes[entry['section']].append(dict(name=entry['record']['name'],
                url=entry['record']['url'], note=entry['note']))
    for rows in notes.values():
        rows.sort(key=lambda r:(r['name'].casefold(), r['url']))
    return dict(mode='dry_run', catalog_count=count(state), ceiling=CEILING,
                remaining=max(0, CEILING-count(state)), over_ceiling=max(0, count(state)-CEILING),
                state_digest=digest(state), field_notes=notes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    initial = commands.add_parser('snapshot')
    initial.add_argument('--catalog', type=Path, required=True)
    initial.add_argument('--revision', required=True)
    initial.add_argument('--retention', type=Path, required=True)
    check = commands.add_parser('check')
    check.add_argument('--current', type=Path, required=True)
    check.add_argument('--proposal', type=Path, required=True)
    args = parser.parse_args()
    read = lambda p: json.loads(p.read_text())
    try:
        state = (snapshot(read(args.catalog), args.revision, read(args.retention))
                 if args.command == 'snapshot' else transition(read(args.current), read(args.proposal)))
        print(json.dumps({'report':report(state), 'state':state}, ensure_ascii=False, sort_keys=True))
    except (ValueError, KeyError, TypeError) as error:
        parser.exit(2, str(error)+'\n')


if __name__ == '__main__':
    main()
