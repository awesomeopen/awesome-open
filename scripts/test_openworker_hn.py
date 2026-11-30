"""Reviewed OpenWorker identity, with pinned cached HN examples."""
import json
from pathlib import Path
import unittest
import update_hn as hn

ROOT = Path(__file__).resolve().parents[1]

class OpenWorkerIdentityTests(unittest.TestCase):
    def test_reviewed_mapping(self):
        reviewed = json.loads((ROOT / 'data/hn_projects.json').read_text())['projects']
        projects = hn.catalog_projects((ROOT / 'README.source.md').read_text(), reviewed,
                                       json.loads((ROOT / 'data/project_aliases.json').read_text()))
        p = next(p for p in projects if p['readme_url'] == 'https://github.com/andrewyng/openworker')
        self.assertEqual(p['slug'], 'catalog-b120ebd626696256')
        positives = [
            ('49027382', 'OpenWorker', 'https://openworker.com/'),
            ('49032886', 'Andrew Ng made an open source agent', 'https://openworker.com/'),
            ('49027225', 'Andrew Ng Launches OpenWorker', 'https://twitter.com/andrewyng/status/2080333504446108104'),
        ]
        for sid, title, url in positives:
            with self.subTest(id=sid):
                self.assertIsNotNone(hn.identity_reason(dict(id=sid, title=title, url=url), p))
        negatives = [
            ('OpenWorker by someone else', 'https://example.org/'),
            ('Andrew Ng launches a tool', 'https://twitter.com/andrewyng'),
            ('OpenWorker', 'https://x.com/andrewyng'),
            ('Andrew Ng launches OpenWorkers', 'https://example.org/'),
            ('Andrew Ng launches MyOpenWorker', 'https://example.org/'),
            ('Andrew Nguyen launches OpenWorker', 'https://example.org/'),
            ('OpenWorker', 'https://openworker.com.evil.example/'),
            ('OpenWorker', 'https://evilopenworker.com/'),
            ('OpenWorker', 'https://openworker.com@evil.example/'),
            ('OpenWorker', 'https://github.com/andrewyng/openworker-other'),
        ]
        for title, url in negatives:
            with self.subTest(title=title, url=url):
                self.assertIsNone(hn.identity_reason(dict(title=title, url=url), p))
