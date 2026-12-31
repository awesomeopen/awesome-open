"""CLI/process races and fail-closed recovery; fixture copies are not remote proof."""
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import subprocess
import sys
import unittest
from unittest.mock import patch

import artwork_checkpoint as cp
import artwork_coordinator as co
import artwork_candidate as candidate
import test_artwork_checkpoint as fixtures


class CoordinatorTests(unittest.TestCase):
    def setUp(self):
        self.fixture = fixtures.CheckpointTests()
        self.fixture.setUp()
        self.addCleanup(self.fixture.doCleanups)
        f = self.fixture
        f.now = datetime.now(timezone.utc)
        f.plan['project_ids'] = [f'{i:064x}' for i in range(1, 10)]
        f.receipt()
        self.plan = f.root / 'plan.json'
        cp.write_new(self.plan, f.plan)
        self.base = [sys.executable, str(Path(co.__file__)), '--plan', str(self.plan), '--state', str(f.state)]
        self.call('init', '--workers', 'a', 'b', 'c', 'd')

    def call(self, *args, ok=True):
        result = subprocess.run(self.base + list(args), capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stdout + result.stderr)
        return json.loads(result.stdout) if ok else result.stderr

    def index_args(self):
        f = self.fixture
        data = cp.read_json(f.state / 'coordinator.json')
        receipts = co.validate(f.plan, f.state, data, datetime.now(timezone.utc))
        value = {'plan_sha256': cp.validate_plan(f.plan), 'receipts': {p: r for p, r in receipts.items() if r}}
        original, restored, storage = [f.root / n for n in ('index.json', 'restored.json', 'storage.json')]
        original.write_bytes(cp.encode(value)); restored.write_bytes(cp.encode(value))
        storage.write_bytes(cp.encode(f.storage))
        return ['--index', str(original), '--restored-index', str(restored), '--storage', str(storage)]

    def test_candidate_receipt_bound_to_completed_snapshot(self):
        f = self.fixture
        pid = self.call('claim', '--worker', 'a')['project_id']
        receipt = f.receipt('generation', pid)
        self.call('complete', '--worker', 'a', '--project-id', pid, *self.index_args())
        history = (f.state / 'coordinator.json').read_bytes()
        selection = candidate.reconcile(f.plan, [pid], history, 'fixture')
        archives = f.root / 'archives'; archives.mkdir()
        original = next(p for p in f.root.glob('archive-*.zip') if cp.digest(p.read_bytes()) == receipt['archive_sha256'])
        (archives / (receipt['archive_sha256'] + '.zip')).write_bytes(original.read_bytes())
        candidate.originals(selection, history, {pid: receipt}, archives)
        other, _, _ = f.bundle('generation', pid)
        restored = archives / (cp.digest(other.read_bytes()) + '.zip')
        restored.write_bytes(other.read_bytes())
        alternate = cp.verify_restore(other, restored, f.storage, datetime.now(timezone.utc))
        self.assertNotEqual(alternate['archive_sha256'], receipt['archive_sha256'])
        with self.assertRaisesRegex(ValueError, 'differ from coordinator'):
            candidate.originals(selection, history, {pid: alternate}, archives)
        data = cp.decode_json(history)
        for change in ({'index_sha256': 'bad'}, {'storage': {}},
                       {'storage': {**f.storage, 'destination': 'other'}}):
            broken = cp.decode_json(history)
            broken['claims'][pid]['completed'].update(change)
            with self.assertRaises(ValueError):
                candidate.reconcile(f.plan, [pid], cp.encode(broken), 'fixture')
        for broken in ({**data, 'mode': 'wrong'}, {**data, 'mode': None},
                       {k: v for k, v in data.items() if k != 'mode'},
                       {'mode': 'coordinator-v1'}):
            with self.assertRaises(ValueError):
                candidate.reconcile(f.plan, [pid], cp.encode(broken), 'fixture')
        with self.assertRaises(ValueError):
            candidate.reconcile(f.plan, [pid], b'{"mode":"coordinator-v1",', 'fixture')

    def test_opaque_legacy_history_including_mode_remains_valid(self):
        f = self.fixture
        pid = f.plan['project_ids'][0]
        histories = [b'opaque historical index', b'{"mode":"legacy","version":1}',
                     cp.encode(f.recovery_index())]
        for history in histories:
            selection = candidate.reconcile(f.plan, [pid], history, 'legacy fixture')
            self.assertEqual(candidate.validate_selection(selection, history), cp.validate_plan(f.plan))

    def test_stale_probe_unknown_mode_and_worker_limit(self):
        f = self.fixture
        path = f.state / 'coordinator.json'
        original = path.read_bytes()
        data = cp.decode_json(original)
        for workers in ([], ['a'] * 2, ['a', 'b', 'c', 'd', 'e']):
            path.write_bytes(cp.encode({**data, 'workers': workers}))
            self.call('claim', '--worker', 'a', ok=False)
        path.write_bytes(cp.encode({**data, 'mode': 'other'}))
        self.call('claim', '--worker', 'a', ok=False)
        path.write_bytes(original)
        old = f.now - timedelta(days=2)
        probe_path = next((f.state / 'receipts/probes').glob('*.json'))
        value = cp.read_json(probe_path); value['verified_at'] = old.isoformat()
        probe_path.write_bytes(cp.encode(value))
        self.call('claim', '--worker', 'a', ok=False)
        value['verified_at'] = f.now.isoformat(); value['storage']['destination'] = 'changed'
        probe_path.write_bytes(cp.encode(value))
        self.call('claim', '--worker', 'a', ok=False)

    def test_process_races_and_immutable_configuration(self):
        processes = [subprocess.Popen(self.base + ['claim', '--worker', w], stdout=subprocess.PIPE,
                                     stderr=subprocess.PIPE, text=True) for w in ['a', 'b', 'c', 'd'] * 3]
        successes = []
        for process in processes:
            out, err = process.communicate(timeout=15)
            if process.returncode == 0:
                successes.append(json.loads(out)['project_id'])
            else:
                self.assertIn('unresolved claim', err)
        self.assertEqual(len(successes), 4)
        self.assertEqual(len(set(successes)), 4)
        self.call('claim', '--worker', 'unknown', ok=False)
        self.call('init', '--workers', 'a', ok=False)
        result = subprocess.run([sys.executable, cp.__file__, 'begin', '--plan', str(self.plan),
                                 '--state', str(self.fixture.state)], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Coordinator', result.stderr)

    def test_out_of_order_requires_durable_index_and_selection(self):
        f = self.fixture
        a = self.call('claim', '--worker', 'a')['project_id']
        b = self.call('claim', '--worker', 'b')['project_id']
        f.receipt('generation', b)
        self.call('claim', '--worker', 'b', ok=False)
        args = self.index_args()
        self.call('complete', '--worker', 'b', '--project-id', b, *args)
        self.call('claim', '--worker', 'b')
        self.call('claim', '--worker', 'a', ok=False)
        status = self.call('status')
        self.assertIn(a, status['outstanding']); self.assertIn(b, status['completed'])
        history = (f.state / 'coordinator.json').read_bytes()
        candidate.reconcile(f.plan, [b], history, 'fixture')
        with self.assertRaises(ValueError):
            candidate.reconcile(f.plan, [a], history, 'fixture')
        with self.assertRaises(ValueError):
            candidate.reconcile(f.plan, [b, a], history, 'fixture')

    def test_stops_probe_changes_and_explicit_reconciliation(self):
        f = self.fixture
        self.call('claim', '--worker', 'a')
        self.call('stop', '--reason', 'quota outcome unresolved')
        self.call('claim', '--worker', 'b', ok=False)
        self.call('resume', '--reason', 'unchanged probe cannot resume', *self.index_args(), ok=False)
        f.receipt(now=datetime.now(timezone.utc))
        self.call('resume', '--reason', 'operator verified access and retained outstanding claim', *self.index_args())
        self.call('claim', '--worker', 'a', ok=False)
        f.receipt(now=datetime.now(timezone.utc))
        self.call('claim', '--worker', 'b', ok=False)
        self.call('stop', '--reason', 'renew probe')
        self.call('resume', '--reason', 'probe predates stop', *self.index_args(), ok=False)
        f.receipt(now=datetime.now(timezone.utc))
        self.call('resume', '--reason', 'same destination verified', *self.index_args())
        self.call('claim', '--worker', 'b')
        self.assertEqual(len(self.call('status')['outstanding']), 2)

    def test_corrupt_and_future_receipts_block_all_workers(self):
        f = self.fixture
        a = self.call('claim', '--worker', 'a')['project_id']
        receipt = f.receipt('generation', a)
        path = f.state / 'receipts' / (a + '.json')
        variants = [{**receipt, 'plan_sha256': 'f'*64}, {**receipt, 'project_id': 'f'*64},
                    {**receipt, 'verified_at': (f.now + timedelta(days=1)).isoformat()},
                    {**receipt, 'storage': {**f.storage, 'destination': 'other'}}]
        for wrong in variants:
            path.write_bytes(cp.encode(wrong))
            self.call('claim', '--worker', 'b', ok=False)
        path.write_bytes(cp.encode(receipt))
        f.receipt('skip', a)
        self.call('claim', '--worker', 'b', ok=False)

    def test_crash_between_intent_and_marker_and_torn_write(self):
        f = self.fixture
        args = type('Args', (), {'plan': str(self.plan), 'state': str(f.state), 'command': 'claim', 'worker': 'a'})()
        real = cp.write_new
        def fail_marker(path, value):
            if Path(path).parent.name == 'started':
                raise OSError('simulated crash')
            return real(path, value)
        with patch.object(cp, 'write_new', side_effect=fail_marker), self.assertRaises(OSError):
            co.run(args)
        self.call('claim', '--worker', 'b', ok=False)
        (f.state / 'coordinator.pending').write_text('{')
        self.call('status', ok=False)

    def test_skip_quarantine_not_publishable_and_index_mismatch(self):
        f = self.fixture
        a = self.call('claim', '--worker', 'a')['project_id']
        f.receipt('quarantine', a)
        args = self.index_args()
        (f.root / 'restored.json').write_text('{}')
        self.call('complete', '--worker', 'a', '--project-id', a, *args, ok=False)
        self.call('complete', '--worker', 'a', '--project-id', a, *self.index_args())
        with self.assertRaises(ValueError):
            candidate.reconcile(f.plan, [a], (f.state / 'coordinator.json').read_bytes(), 'fixture')
        f.receipt('skip', a)
        self.call('claim', '--worker', 'b', ok=False)


if __name__ == '__main__':
    unittest.main()
