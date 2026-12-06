"""Offline regression coverage for bounded, exhaustive browser orchestration."""
import json
import hashlib
import struct
from pathlib import Path
import tempfile
import unittest

from run_browser_checks import execute, make_plan


def catalog(count):
    return dict(source_sha='revision', projects=[dict(id=f'{i:064x}', name='Same name', artwork=True)
                                                for i in reversed(range(count))])


def fake_png(output, project):
    blob = b'\x89PNG\r\n\x1a\n' + b'\0' * 8 + struct.pack('>II', 1440, 1000)
    name = f'specimen-{project}.png'
    (output / name).write_bytes(blob)
    return dict(file=name, width=1440, height=1000, bytes=len(blob), sha256=hashlib.sha256(blob).hexdigest())


class BrowserRunnerTests(unittest.TestCase):
    def test_failure_and_timeout_continue_and_fail_aggregate(self):
        plan = make_plan(catalog(0))
        called = []
        def runner(suite, output):
            called.append(suite['name'])
            return dict(name=suite['name'], status={'core': 'failed', 'fonts': 'timed_out'}.get(suite['name'], 'passed'))
        with tempfile.TemporaryDirectory() as directory:
            report = execute(plan, Path(directory), runner)
            self.assertEqual(report['status'], 'failed')
            self.assertEqual(called, [s['name'] for s in plan['suites']])
            self.assertEqual(json.loads((Path(directory) / 'browser-suites.json').read_text()), report)

if __name__ == '__main__':
    unittest.main()
