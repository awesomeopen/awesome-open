"""Schedule selection and real fail-closed validation boundaries."""
import contextlib
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import publish_readme as publish
import validate_scheduled as scheduled
import update_hn
from test_hn_queue import NOW, empty
from test_weekly_scoreboard import project, catalog


class ScheduledValidationTests(unittest.TestCase):
    def test_event_selection_executes_full_default_and_schedule_only(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'scripts').mkdir()
            (root / 'scripts/test_fixture.py').write_text(
                'import unittest\nfrom pathlib import Path\nclass T(unittest.TestCase):\n'
                ' def test_full(self): Path("full-ran").write_text("yes")\n')
            (root / 'scripts/validate_scheduled.py').write_text(
                'from pathlib import Path\nPath("scheduled-ran").write_text("yes")\n')
            for event in ('', 'push', 'pull_request', 'workflow_dispatch', 'unknown', 'schedule'):
                for name in ('full-ran', 'scheduled-ran'):
                    (root / name).unlink(missing_ok=True)
                with patch.dict(os.environ, {'PUBLISH_EVENT_NAME': event}):
                    subprocess.run(publish.validation_command(), cwd=root, check=True, capture_output=True)
                self.assertEqual((root / 'scheduled-ran').exists(), event == 'schedule')
                self.assertEqual((root / 'full-ran').exists(), event != 'schedule')

    def test_schedule_keeps_reproducibility_and_generated_only_guards(self):
        with tempfile.TemporaryDirectory() as directory, contextlib.redirect_stdout(io.StringIO()):
            root = Path(directory)
            (root / 'scripts').mkdir()
            (root / 'assets/hn').mkdir(parents=True)
            (root / 'assets/readme').mkdir()
            (root / 'README.md').write_text('readme')
            (root / 'assets/hn/chart.svg').write_text('chart')
            (root / 'assets/readme/specimen-count.svg').write_text('badge')
            calls = []
            def run(where, *args):
                calls.append(args)
                if '--output' in args:
                    out = Path(args[args.index('--output') + 1])
                    out.write_text('readme')
                    (out.parent / 'assets/hn').mkdir(parents=True)
                    (out.parent / 'assets/hn/chart.svg').write_text('chart')
                    (out.parent / 'assets/readme').mkdir()
                    (out.parent / 'assets/readme/specimen-count.svg').write_text('badge')
            with patch.dict(os.environ, {'PUBLISH_EVENT_NAME': 'schedule'}), patch.object(publish, 'run', side_effect=run), patch.object(publish, 'assert_generated_only', return_value=set()) as scope:
                publish.validate(root)
                self.assertIn('scripts/validate_scheduled.py', calls[0])
                scope.assert_called_once_with(root)
                for path in ('README.md', 'assets/hn/chart.svg', 'assets/readme/specimen-count.svg'):
                    original = (root / path).read_text()
                    (root / path).write_text('corrupt')
                    with self.assertRaisesRegex(RuntimeError, 'not reproducible'):
                        publish.validate(root)
                    (root / path).write_text(original)
                scope.side_effect = RuntimeError('outside generated paths')
                with self.assertRaisesRegex(RuntimeError, 'outside generated paths'):
                    publish.validate(root)
                with patch.object(publish, 'run', side_effect=RuntimeError('regression failed')):
                    with self.assertRaisesRegex(RuntimeError, 'regression failed'):
                        publish.validate(root)

    def test_actual_site_guard_rejects_missing_records_hn_files_and_wrong_revision(self):
        with tempfile.TemporaryDirectory() as directory, contextlib.redirect_stdout(io.StringIO()):
            root = Path(directory)
            p = project()
            p['hn'] = {'chart_url': 'assets/hn/one.svg'}
            cat = {**catalog(p), 'source_sha': 'a' * 40}
            evidence = update_hn.refresh(now=NOW, projects=[], existing=empty(), getter=lambda _: self.fail('network'))
            files = {'index.html': 'index', 'catalog.json': json.dumps(cat), 'search-text.json': '{}',
                     'observatory/index.html': 'observatory', 'scoreboard/index.html': 'scoreboard',
                     'spotlight/index.html': 'spotlight', 'data/hn_evidence.json': json.dumps(evidence),
                     'records/' + p['id'] + '.html': 'record', 'assets/hn/one.svg': 'chart'}
            for name, content in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content)
            scheduled.check_site(root, 'a' * 40)
            with self.assertRaisesRegex(ValueError, 'accepted revision'):
                scheduled.check_site(root, 'b' * 40)
            for name in ('records/' + p['id'] + '.html', 'assets/hn/one.svg', 'scoreboard/index.html'):
                (root / name).unlink()
                with self.assertRaisesRegex(ValueError, 'required site output'):
                    scheduled.check_site(root, 'a' * 40)
                (root / name).write_text(files[name])
            evidence['months'] = []
            (root / 'data/hn_evidence.json').write_text(json.dumps(evidence))
            with self.assertRaises(ValueError):
                scheduled.check_site(root, 'a' * 40)

    def test_workflow_uses_event_and_checks_the_single_accepted_build_before_upload(self):
        text = (publish.ROOT / '.github/workflows/update-stats.yml').read_text()
        self.assertIn('PUBLISH_EVENT_NAME: ${{ github.event_name }}', text)
        self.assertLess(text.index('Build field guide from the accepted published revision'), text.index('Validate accepted site outputs'))
        self.assertLess(text.index('Validate accepted site outputs'), text.index('Upload Pages artifact'))
        self.assertEqual(text.count('scripts/build_published_site.py'), 1)
        self.assertIn('scripts/check_budget.py tmp/site --warn-only', text)
