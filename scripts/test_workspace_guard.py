"""Tiny synthetic phases only; no production guard installation or cleanup."""
from copy import deepcopy
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import tempfile
import time
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import workspace_guard as g
original_capacity = g.capacity


@unittest.skipUnless(hasattr(os, 'WNOWAIT') and Path('/proc/self/task').is_dir(), 'Linux process guard')
class GuardTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.root = Path(self.tmp.name)
        self.control = self.root/'control'; self.scratch = self.root/'scratch'
        self.control.mkdir(); self.scratch.mkdir()
        self.cfg = self.root/'config.json'
        self.d = dict(schema_version=1, lane='synthetic', job='test', phase='small',
            workspace=str(self.root), control=str(self.control), scratch=str(self.scratch),
            lock=str(self.control/'lane.lock'), minimum_peak_bytes=1024**2, inode_floor=30000,
            forecast=dict(peak_bytes=1024**2, peak_inodes=10, retained_bytes=0, contingency_bytes=0))
        self.write_config(); self.processes=[]

    def tearDown(self):
        for p in self.processes:
            if p.poll() is None:
                p.terminate(); p.wait(timeout=5)
        self.tmp.cleanup()

    def write_config(self):
        self.cfg.write_text(json.dumps(self.d))

    def cmd(self, action='check', *args):
        return [sys.executable, '-B', str(Path(g.__file__)), '--config', str(self.cfg), *args, action]

    def cli(self, action='check', *args, code=None):
        command=self.cmd(action,*args)
        if code is not None:command += ['--',sys.executable,'-c',code]
        return subprocess.run(command,capture_output=True,text=True,timeout=10)

    def current(self):
        return g.active(self.d)

    def test_capacity_lane_boundaries(self):
        for floor in (30000,100000):
            d=deepcopy(self.d);d['inode_floor']=floor;d['minimum_peak_bytes']=2*1024**3
            for free,ino,ok in [(7*1024**3,floor,True),(7*1024**3-1,floor,False),(7*1024**3,floor-1,False)]:
                stat=lambda p:SimpleNamespace(f_bavail=free,f_frsize=1,f_favail=ino)
                self.assertEqual(g.capacity(d,stat)['passed'],ok)
            d['forecast']['retained_bytes']=1
            self.assertFalse(g.capacity(d,lambda p:SimpleNamespace(f_bavail=7*1024**3,f_frsize=1,f_favail=floor))['passed'])
        self.d['forecast']['peak_inodes']=90000
        self.assertEqual(g.capacity(self.d)['required_inodes'],100000)

    def test_explicit_config_and_paths(self):
        for key,value in [('inode_floor',9999),('minimum_peak_bytes',0),('schema_version',True),('control',str(self.scratch))]:
            d=deepcopy(self.d);d[key]=value;self.cfg.write_text(json.dumps(d))
            with self.assertRaises(ValueError):g.config(self.cfg)
        self.write_config();self.assertEqual(g.config(self.cfg),self.d)
        (self.root/'link').symlink_to(self.scratch);self.d['scratch']=str(self.root/'link');self.write_config()
        self.assertNotEqual(self.cli().returncode,0)

    def test_admission_refusal_starts_no_child(self):
        self.d['forecast']['peak_bytes']=10**18;self.write_config()
        q=self.cli('run',code='raise Exception("must not start")')
        self.assertEqual(q.returncode,2);self.assertFalse((self.control/'active.json').exists())

    def test_check_has_no_child_or_reports(self):
        q=self.cli();self.assertEqual(q.returncode,0,q.stderr)
        self.assertFalse((self.control/'active.json').exists());self.assertFalse((self.control/'reports').exists())

    def test_success_and_phase_change_preserve_reports(self):
        self.assertEqual(self.cli('run',code='pass').returncode,0)
        path,report=self.current();before=path.read_bytes();self.assertEqual(report['state'],'completed')
        self.d['phase']='next';self.write_config();self.assertEqual(self.cli('run',code='pass').returncode,0)
        self.assertEqual(path.read_bytes(),before);self.assertEqual(len(list((self.control/'reports').glob('*.json'))),2)

    def receipt(self):
        path,report=self.current();p=self.root/'reconcile.json'
        p.write_text(json.dumps(dict(report_sha256=g.digest(path),processes_stopped=True,
            operator='Fixture',resolution='Synthetic child terminated; evidence retained',inventory=g.files(self.scratch))))
        return p

    def test_child_failure_requires_exact_reconciliation(self):
        q=self.cli('run',code='import os,signal;os.kill(os.getpid(),signal.SIGTERM)');self.assertEqual(q.returncode,3,q.stderr)
        path,report=self.current();self.assertEqual(report['child_returncode'],-15);old=path.read_bytes()
        self.assertEqual(self.cli('run',code='pass').returncode,2)
        receipt=self.receipt();self.assertEqual(self.cli('reconcile','--receipt',str(receipt)).returncode,0)
        self.assertEqual(path.read_bytes(),old);self.assertEqual(self.cli('run',code='pass').returncode,0)

    def start_waiter(self, ignore_term=False):
        ready=self.root/'ready';pidfile=self.root/'pid'
        code=f'import os,time,pathlib,signal;signal.signal(signal.SIGTERM,signal.SIG_IGN) if {ignore_term!r} else None;pathlib.Path({str(pidfile)!r}).write_text(str(os.getpid()));pathlib.Path({str(ready)!r}).touch();time.sleep(30)'
        p=subprocess.Popen(self.cmd('run')+['--',sys.executable,'-c',code],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        self.processes.append(p);deadline=time.monotonic()+5
        while not ready.exists():
            self.assertIsNone(p.poll());self.assertLess(time.monotonic(),deadline);time.sleep(.02)
        return p,int(pidfile.read_text())

    def wait_interrupted(self):
        deadline=time.monotonic()+6
        while self.current()[1]['state']=='running':
            self.assertLess(time.monotonic(),deadline);time.sleep(.02)
        self.assertEqual(self.current()[1]['state'],'interrupted')

    def test_contention_and_parent_termination(self):
        p,pid=self.start_waiter();self.assertEqual(self.cli('run',code='pass').returncode,2)
        p.terminate();p.wait(timeout=6);self.wait_interrupted()
        with self.assertRaises(ProcessLookupError):os.kill(pid,0)
        self.assertEqual(self.cli('run',code='pass').returncode,2)

    def test_parent_sigkill_keeps_supervisor_and_fail_closed_recovery(self):
        p,pid=self.start_waiter(ignore_term=True);p.kill();p.wait(timeout=5)
        blocked=self.cli();self.assertEqual(blocked.returncode,2);self.assertIn('temporarily unavailable',blocked.stderr)
        self.wait_interrupted()
        with self.assertRaises(ProcessLookupError):os.kill(pid,0)
        self.assertEqual(self.cli('run',code='pass').returncode,2)
        receipt=self.receipt();self.assertEqual(self.cli('reconcile','--receipt',str(receipt)).returncode,0)
        self.assertEqual(self.cli('run',code='pass').returncode,0)

    def test_runtime_output_cap_retains_failure(self):
        q=self.cli('run',code=f'from pathlib import Path;Path({str(self.scratch/"large")!r}).write_bytes(b"x"*(2*1024**2))')
        self.assertEqual(q.returncode,3,q.stderr);self.assertTrue((self.scratch/'large').exists())
        self.assertEqual(self.cli('run',code='pass').returncode,2)
        p=self.receipt();proof=json.loads(p.read_text());proof['inventory']={};p.write_text(json.dumps(proof))
        self.assertEqual(self.cli('reconcile','--receipt',str(p)).returncode,2)

    def test_aggregate_budget_and_log_are_measured(self):
        code=f'from pathlib import Path;root=Path({str(self.scratch)!r});(root/"one").write_bytes(b"x"*700000);(root/"two").write_bytes(b"x"*700000)'
        self.assertEqual(self.cli('run',code=code).returncode,3)
        self.assertIn('Output/reserve exceeded',self.current()[1]['error'])
        self.assertGreater(self.current()[1]['measured_peak_bytes'],1024**2)

    def test_reserve_drop_with_synthetic_stat_terminates(self):
        calls=0
        def stat(path):
            nonlocal calls
            calls+=1
            return SimpleNamespace(f_bavail=64*1024**3 if calls==1 else g.RESERVE-1,f_frsize=1,f_favail=100000)
        with open(self.d['lock'],'a+') as lock, patch.object(g.os,'statvfs',side_effect=stat), patch.object(g,'capacity',side_effect=lambda d:g_capacity(d,stat)):
            g_capacity=original_capacity
            self.assertEqual(g.run(self.d,[sys.executable,'-c','import time;time.sleep(30)'],lock.fileno()),3)
        self.assertIn('Output/reserve exceeded',self.current()[1]['error'])

    def test_occupied_scratch_and_corrupt_state_refuse(self):
        f=self.scratch/'unique';f.write_text('keep');self.assertEqual(self.cli('run',code='pass').returncode,2);self.assertEqual(f.read_text(),'keep')
        (self.control/'active.json').write_text('{');self.assertEqual(self.cli('run',code='pass').returncode,2)

    def test_missing_pointer_or_incomplete_success_report_refuses(self):
        self.assertEqual(self.cli('run',code='pass').returncode,0)
        path,report=self.current();path.write_text(json.dumps({'state':'completed'}))
        self.assertEqual(self.cli('run',code='pass').returncode,2)
        (self.control/'active.json').unlink()  # Synthetic corruption, never production cleanup.
        self.assertEqual(self.cli('run',code='pass').returncode,2)
        self.assertTrue(path.exists())

    def test_broken_state_link_refuses_without_launch(self):
        (self.control/'active.json').symlink_to(self.root/'missing')
        self.assertEqual(self.cli('run',code='pass').returncode,2)
        self.assertFalse((self.control/'reports').exists())

    def descendant_writer(self, overflow=False):
        return f"""import os,signal,time
from pathlib import Path
root=Path({str(self.scratch)!r})
(root/'output').write_text('initial')
reader,writer=os.pipe()
if os.fork()==0:
    os.close(reader)
    def finish(sig,frame):
        (root/'output').write_text('after termination')
        if {overflow!r}:
            (root/'one').write_bytes(b'x'*700000)
            (root/'two').write_bytes(b'x'*700000)
        time.sleep(.05)
        os._exit(0)
    signal.signal(signal.SIGTERM,finish)
    os.write(writer,b'ready');os.close(writer)
    while True:signal.pause()
os.close(writer);os.read(reader,5);os.close(reader)
os._exit(0)
"""

    def test_descendant_termination_precedes_success_inventory(self):
        q=self.cli('run',code=self.descendant_writer())
        self.assertEqual(q.returncode,0,q.stderr)
        self.assertEqual((self.scratch/'output').read_text(),'after termination')
        report=self.current()[1]
        self.assertEqual(report['inventory'],g.files(self.scratch))
        self.assertEqual(report['child_returncode'],0)
        self.assertTrue(report['group_quiescent'])

    def test_termination_writes_are_checked_against_budget(self):
        q=self.cli('run',code=self.descendant_writer(overflow=True))
        self.assertEqual(q.returncode,3,q.stderr)
        report=self.current()[1]
        self.assertEqual(report['child_returncode'],0)
        self.assertTrue(report['group_quiescent'])
        self.assertIn('Output/reserve exceeded',report['error'])
        self.assertNotIn('inventory',report)

    def test_failed_supervisor_keeps_lock_or_unresolved_state(self):
        controller,pid=self.start_waiter()
        supervisor=self.current()[1]['supervisor_pid']
        try:
            os.kill(supervisor,signal.SIGKILL);controller.wait(timeout=5)
            self.assertEqual(controller.returncode,3)
            self.assertEqual(self.cli().returncode,2)  # Child still owns inherited flock.
            self.assertEqual(self.current()[1]['state'],'running')
        finally:
            # Only this freshly started, still-live synthetic group is signaled.
            self.assertEqual(os.getpgid(pid),pid)
            os.killpg(pid,signal.SIGKILL)
            deadline=time.monotonic()+5
            while g.live_group(pid):
                self.assertLess(time.monotonic(),deadline);time.sleep(.02)
        self.assertEqual(self.cli('run',code='pass').returncode,2)

    def test_reaped_or_unknown_leader_is_never_signaled(self):
        with patch.object(g.os,'killpg') as signals:
            with self.assertRaises(ValueError):g.stop(SimpleNamespace(pid=123,returncode=0))
            with patch.object(g.os,'waitid',side_effect=ChildProcessError('already reaped')):
                with self.assertRaises(ChildProcessError):g.stop(SimpleNamespace(pid=123,returncode=None))
            signals.assert_not_called()

    def test_unverifiable_quiescence_cannot_record_success(self):
        with open(self.d['lock'],'a+') as lock, patch.object(g,'live_group',side_effect=PermissionError('fixture proc unreadable')):
            self.assertEqual(g.run(self.d,[sys.executable,'-c','pass'],lock.fileno()),3)
        report=self.current()[1]
        self.assertEqual(report['state'],'interrupted');self.assertFalse(report['group_quiescent'])
        self.assertNotIn('inventory',report)
        self.assertIn('fixture proc unreadable',report['error'])

    def manifest(self):
        target=self.scratch/'output';target.mkdir();(target/'generated').write_text('output')
        source=self.root/'source';source.write_text('protected');receipt=self.root/'receipt.json'
        inventory=g.files(target);receipt.write_text(json.dumps(dict(success=True,source_sha='a'*40,command='fixture',inventory_sha256=g.fingerprint(inventory))))
        m=dict(schema_version=1,lane='synthetic',job='test',phase='small',targets=[dict(path=str(target),kind='reproducible-output',files=inventory,source_sha='a'*40,command='fixture',recovery_reference='fixture receipt',consumer_evidence='fixture idle',receipt=str(receipt),receipt_sha256=g.digest(receipt),protected={str(source):g.digest(source)})])
        p=self.root/'manifest.json';p.write_text(json.dumps(m));return p,m,target,source,receipt

    def test_report_only_manifest_checks_no_deletion_even_low_capacity(self):
        p,m,target,source,receipt=self.manifest();before=g.files(target)
        self.d['forecast']['peak_bytes']=10**18;self.write_config()
        q=self.cli('inspect','--manifest',str(p));self.assertEqual(q.returncode,0,q.stderr)
        result=json.loads(q.stdout);self.assertFalse(result['capacity']['passed']);self.assertFalse(result['inventory']['delete_authorized'])
        self.assertEqual(g.files(target),before);self.assertEqual(source.read_text(),'protected')

    def test_missing_malformed_and_mismatched_manifest(self):
        p,m,target,source,receipt=self.manifest()
        for content in ['{',json.dumps(dict(m,job='other')),json.dumps(dict(m,phase='other')),json.dumps(dict(m,targets=[]))]:
            p.write_text(content);self.assertEqual(self.cli('inspect','--manifest',str(p)).returncode,2)
        self.assertEqual(self.cli('inspect','--manifest',str(self.root/'missing')).returncode,2)
        self.assertTrue(target.exists())

    def test_hash_symlink_handoff_and_protection_failures(self):
        p,m,target,source,receipt=self.manifest()
        source.write_text('changed');self.assertRaises(ValueError,g.inspect,self.d,m);source.write_text('protected')
        receipt.write_text('{}');m['targets'][0]['receipt_sha256']=g.digest(receipt);self.assertRaises(ValueError,g.inspect,self.d,m)
        (target/'link').symlink_to(source);self.assertRaises(ValueError,g.inspect,self.d,m)

    def test_successful_output_still_needs_handoff_and_external_release(self):
        f=self.scratch/'output';q=self.cli('run',code=f'from pathlib import Path;Path({str(f)!r}).write_text("keep")')
        self.assertEqual(q.returncode,0,q.stderr);self.assertEqual(self.cli('run',code='pass').returncode,2);self.assertEqual(f.read_text(),'keep')


if __name__ == '__main__':
    unittest.main()
