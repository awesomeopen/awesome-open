"""Offline capacity, daily budget and stars-first scheduling regressions."""
from datetime import timedelta
from pathlib import Path
import tempfile
import unittest

import update_hn as hn
from test_hn_queue import NOW, empty, page, project


def projects(prefix, count):
    return [project(f'Open{prefix}{i:03}') for i in range(count)]


def collect(items, **kwargs):
    options = dict(now=NOW, projects=items, existing=empty(), metadata={}, getter=page)
    options.update(kwargs)
    return hn.refresh(**options)


class CapacityTests(unittest.TestCase):
    def test_defaults_and_config_ceiling(self):
        self.assertEqual((hn.DEFAULT_PROJECTS, hn.DEFAULT_REQUESTS, hn.DEFAULT_SECONDS), (50, 160, 300))
        result = collect(projects('New', 60))
        self.assertEqual(result['budget']['projects_used'], 50)
        self.assertEqual(result['budget']['requests_used'], 50)
        self.assertEqual(len(result['projects']), 50)
        with self.assertRaises(ValueError):
            collect([], max_projects=51)

    def test_daily_project_limit_across_runs_and_next_day_reset(self):
        items = projects('New', 60)
        first = collect(items, max_projects=20)
        second = collect(items, existing=first, max_projects=50)
        self.assertEqual(second['selection_report']['attempted_projects'], 30)
        self.assertEqual(second['budget']['projects_used'], 50)
        third = collect(items, existing=second)
        self.assertEqual(third['selection_report']['attempted_projects'], 0)
        self.assertEqual(third['budget'], second['budget'])
        tomorrow = collect(items, existing=third, now=NOW + timedelta(days=1))
        self.assertEqual(tomorrow['selection_report']['attempted_projects'], 10)
        self.assertEqual(tomorrow['budget']['projects_used'], 10)
        self.assertEqual(len(tomorrow['projects']), 60)

    def test_invocation_guard_survives_lost_snapshot(self):
        items = projects('New', 60)
        with tempfile.TemporaryDirectory() as directory:
            guard = Path(directory) / 'budget.json'
            first = collect(items, max_projects=20, invocation_budget_file=guard)
            second = collect(items, existing=empty(), invocation_budget_file=guard)
            self.assertEqual(second['selection_report']['attempted_projects'], 30)
            self.assertEqual(second['budget']['projects_used'], 50)
            self.assertEqual(len(set(second['budget']['attempted_urls'])), 50)
            self.assertEqual(second['budget']['requests_used'], 50)
            self.assertTrue(set(first['budget']['attempted_urls']).issubset(second['budget']['attempted_urls']))
            self.assertEqual(second['selection_report']['never_attempted_projects'], 10)
            old_key = first['budget']['attempted_urls'][0]
            self.assertEqual(second['queue'][old_key]['status'], 'unavailable')

    def test_corrupt_project_guard_fails_before_request(self):
        first = collect([project()])
        first['budget']['projects_used'] = -1
        with self.assertRaises(ValueError):
            collect([project()], existing=first)


if __name__ == '__main__':
    unittest.main()
