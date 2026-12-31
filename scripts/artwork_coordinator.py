"""Opt-in offline coordinator. Remote independence and activation require review.

One shared state/private writer; never treat an outstanding claim as permission
for another generation. A pending transaction is a recovery hold, not a retry.
"""
import argparse
from datetime import datetime, timezone
import os
from pathlib import Path
import re
import sys

import artwork_checkpoint as cp


def storage_identity(receipt):
    return {k: receipt['storage'][k] for k in ('provider', 'destination')}


def probe(plan_hash, state, now):
    values = [cp.read_json(p) for p in (state / 'receipts/probes').glob('*.json')]
    if not values:
        raise ValueError('Restored probe required')
    for value in values:
        cp.validate_receipt(value, plan_hash, 'probe', None)
        if cp.timestamp(value['verified_at']) > now:
            raise ValueError('Future probe')
    value = max(values, key=lambda v: cp.timestamp(v['verified_at']))
    if now - cp.timestamp(value['verified_at']) > cp.PROBE_AGE:
        raise ValueError('Stale probe')
    return value


def save(state, value):
    # Exclusive creation preserves a torn transaction as an explicit hold.
    pending = state / 'coordinator.pending'
    cp.write_new(pending, value)
    os.replace(pending, state / 'coordinator.json')
    fd = os.open(state, os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def receipt_for(state, pid, plan_hash, identity, now):
    paths = [('generation', state / 'receipts' / f'{pid}.json'),
             ('skip', state / 'receipts/skips' / f'{pid}.json'),
             ('quarantine', state / 'receipts/quarantines' / f'{pid}.json')]
    found = [(kind, p) for kind, p in paths if p.exists()]
    if len(found) > 1:
        raise ValueError('Conflicting receipts')
    if not found:
        return None
    kind, path = found[0]
    value = cp.read_json(path)
    cp.validate_receipt(value, plan_hash, kind, pid)
    if cp.timestamp(value['verified_at']) > now or storage_identity(value) != identity:
        raise ValueError('Future receipt or changed destination')
    if kind == 'quarantine' and (state / 'finalization' / pid).exists():
        raise ValueError('Quarantined finalization')
    return value


def validate(plan, state, data, now):
    ph = cp.validate_plan(plan)
    if set(data) != {'mode', 'plan_sha256', 'workers', 'probe', 'claims', 'stop', 'resolutions'}:
        raise ValueError('Invalid coordinator state')
    workers = data['workers']
    if (data['mode'] != 'coordinator-v1' or data['plan_sha256'] != ph or
            not isinstance(workers, list) or not 1 <= len(workers) <= 4 or
            len(set(workers)) != len(workers) or
            any(not isinstance(w, str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,40}', w) for w in workers)):
        raise ValueError('Invalid immutable mode, plan or workers')
    cp.validate_receipt(data['probe'], ph, 'probe', None)
    claims = data['claims']
    if not isinstance(claims, dict) or not set(claims) <= set(plan['project_ids']):
        raise ValueError('Unknown claim')
    identity = storage_identity(data['probe'])
    for directory in ('started', 'receipts/skips', 'receipts/quarantines'):
        for path in (state / directory).glob('*'):
            if path.name != path.stem + '.json' or path.stem not in claims:
                raise ValueError('Unclaimed marker/receipt')
    for path in (state / 'receipts').glob('*.json'):
        if path.stem not in claims:
            raise ValueError('Unclaimed receipt')
    if not isinstance(data['resolutions'], list):
        raise ValueError('Invalid reconciliation history')
    known_probes = [data['probe']]
    for resolution in data['resolutions']:
        if not isinstance(resolution, dict) or set(resolution) != {'reason', 'index_sha256', 'storage', 'previous_stop', 'previous_probe'}:
            raise ValueError('Invalid reconciliation record')
        cp.validate_receipt(resolution['previous_probe'], ph, 'probe', None)
        known_probes.append(resolution['previous_probe'])
    probe_hashes = {cp.digest(cp.encode(p)) for p in known_probes}
    active = set()
    receipts = {}
    for pid, claim in claims.items():
        if set(claim) != {'worker', 'probe_sha256', 'completed'} or claim['worker'] not in workers:
            raise ValueError('Invalid claim')
        if claim['probe_sha256'] not in probe_hashes:
            raise ValueError('Invalid claim probe')
        if cp.read_json(state / 'started' / f'{pid}.json') != {'plan_sha256': ph, 'project_id': pid}:
            raise ValueError('Incomplete or conflicting claim marker')
        receipt = receipt_for(state, pid, ph, identity, now)
        receipts[pid] = receipt
        done = claim['completed']
        if done is not None:
            if (not isinstance(done, dict) or set(done) != {'receipt', 'index_sha256', 'storage'} or
                    done['receipt'] != receipt or receipt is None or
                    not isinstance(done['index_sha256'], str) or not cp.HEX64.fullmatch(done['index_sha256'])):
                raise ValueError('Invalid completed checkpoint')
            # Validate locator structure without inventing another receipt schema.
            cp.validate_receipt({**receipt, 'storage': done['storage']}, ph, receipt['kind'], pid)
            if {k: done['storage'][k] for k in identity} != identity:
                raise ValueError('Index destination differs')
        else:
            if claim['worker'] in active:
                raise ValueError('More than one outstanding image per worker')
            active.add(claim['worker'])
    stop = data['stop']
    if stop is not None:
        if (not isinstance(stop, dict) or set(stop) != {'reason', 'stopped_at', 'probe_sha256'} or
                not isinstance(stop['reason'], str) or not stop['reason'].strip() or
                stop['probe_sha256'] != cp.digest(cp.encode(data['probe'])) or
                cp.timestamp(stop['stopped_at']) > now):
            raise ValueError('Invalid stop evidence')
    if not isinstance(data['resolutions'], list):
        raise ValueError('Invalid reconciliation history')
    return receipts


def restored_index(plan, data, receipts, original, restored, storage):
    original, restored = Path(original), Path(restored)
    if original.samefile(restored) or original.read_bytes() != restored.read_bytes():
        raise ValueError('Index must match separately restored bytes')
    value = cp.read_json(restored)
    expected = {pid: receipt for pid, receipt in receipts.items() if receipt is not None}
    if value != {'plan_sha256': cp.validate_plan(plan), 'receipts': expected}:
        raise ValueError('Index must preserve every available receipt exactly')
    locator = cp.read_json(storage)
    cp.validate_receipt({**data['probe'], 'storage': locator}, data['plan_sha256'], 'probe', None)
    if {k: locator[k] for k in ('provider', 'destination')} != storage_identity(data['probe']):
        raise ValueError('Index destination differs')
    return cp.digest(restored.read_bytes()), locator


def run(args):
    plan, state = cp.read_json(args.plan), Path(args.state)
    ph, now = cp.validate_plan(plan), datetime.now(timezone.utc)
    with cp.state_lock(state):
        if (state / 'coordinator.pending').exists():
            raise ValueError('Interrupted transaction; reconcile before any further operation')
        path = state / 'coordinator.json'
        if args.command == 'init':
            if path.exists() or any((state / 'started').glob('*')):
                raise ValueError('Run configuration is immutable; cannot mix serial and coordinator')
            data = {'mode': 'coordinator-v1', 'plan_sha256': ph, 'workers': args.workers,
                    'probe': probe(ph, state, now), 'claims': {}, 'stop': None, 'resolutions': []}
            validate(plan, state, data, now)
            save(state, data)
            return {'status': 'configured'}
        data = cp.read_json(path)
        receipts = validate(plan, state, data, now)
        if args.command == 'stop':
            if not args.reason.strip():
                raise ValueError('Record the exact global failure')
            if data['stop'] is not None and data['stop']['reason'] != args.reason:
                raise ValueError('Preserve existing stop; reconcile it explicitly')
            if data['stop'] is None:
                data['stop'] = {'reason': args.reason, 'stopped_at': now.isoformat(),
                                'probe_sha256': cp.digest(cp.encode(data['probe']))}
            save(state, data)
            return {'status': 'stopped'}
        if args.command == 'resume':
            if data['stop'] is None or not args.reason.strip():
                raise ValueError('Explicit stopped-state reconciliation required')
            h, locator = restored_index(plan, data, receipts, args.index, args.restored_index, args.storage)
            # No receipt/marker is cleared or reassigned by resume.
            fresh = probe(ph, state, now)
            if (cp.timestamp(fresh['verified_at']) <= cp.timestamp(data['stop']['stopped_at']) or
                    cp.digest(cp.encode(fresh)) == data['stop']['probe_sha256']):
                raise ValueError('Newly verified probe after the global stop required')
            if storage_identity(fresh) != storage_identity(data['probe']):
                raise ValueError('Probe destination changed; new authorization required')
            data['resolutions'].append({'reason': args.reason, 'index_sha256': h, 'storage': locator,
                                        'previous_stop': data['stop'], 'previous_probe': data['probe']})
            data['probe'], data['stop'] = fresh, None
            save(state, data)
            return {'status': 'reconciled', 'generation_permission': False}
        if data['stop'] is not None:
            raise ValueError('Global stop: ' + data['stop']['reason'])
        if probe(ph, state, now) != data['probe']:
            raise ValueError('Probe changed; stop and explicitly reconcile')
        if args.command == 'status':
            return {'status': 'inspected', 'generation_permission': False,
                    'outstanding': [p for p, c in data['claims'].items() if c['completed'] is None],
                    'ready': [p for p, r in receipts.items() if r and data['claims'][p]['completed'] is None],
                    'completed': [p for p, c in data['claims'].items() if c['completed'] is not None]}
        if args.worker not in data['workers']:
            raise ValueError('Unknown worker')
        outstanding = [p for p, c in data['claims'].items()
                       if c['worker'] == args.worker and c['completed'] is None]
        if args.command == 'claim':
            if outstanding:
                raise ValueError('Worker has unresolved claim; do not generate again')
            pid = next((p for p in plan['project_ids'] if p not in data['claims']), None)
            if pid is None:
                return {'status': 'queue_exhausted', 'generation_permission': False}
            data['claims'][pid] = {'worker': args.worker, 'probe_sha256': cp.digest(cp.encode(data['probe'])),
                                   'completed': None}
            # Persist intent first. A crash before the legacy marker fails closed.
            save(state, data)
            cp.write_new(state / 'started' / f'{pid}.json', {'plan_sha256': ph, 'project_id': pid})
            return {'status': 'new_claim', 'project_id': pid, 'worker': args.worker}
        pid = args.project_id
        if outstanding != [pid] or receipts.get(pid) is None:
            raise ValueError('Exact outstanding worker claim and restore receipt required')
        h, locator = restored_index(plan, data, receipts, args.index, args.restored_index, args.storage)
        data['claims'][pid]['completed'] = {'receipt': receipts[pid], 'index_sha256': h, 'storage': locator}
        save(state, data)
        return {'status': 'durably_completed', 'project_id': pid, 'generation_permission': False}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--plan', required=True)
    parser.add_argument('--state', required=True)
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('init').add_argument('--workers', nargs='+', required=True)
    sub.add_parser('claim').add_argument('--worker', required=True)
    complete = sub.add_parser('complete')
    complete.add_argument('--worker', required=True)
    complete.add_argument('--project-id', required=True)
    sub.add_parser('status')
    sub.add_parser('stop').add_argument('--reason', required=True)
    resume = sub.add_parser('resume')
    resume.add_argument('--reason', required=True)
    for cmd in (complete, resume):
        for field in ('index', 'restored-index', 'storage'):
            cmd.add_argument('--' + field, required=True)
    try:
        print(cp.encode(run(parser.parse_args(argv))).decode(), end='')
        return 0
    except (ValueError, TypeError, KeyError, OSError) as exc:
        print(f'Artwork coordinator blocked: {exc}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
