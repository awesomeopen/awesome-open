"""Offline complete-window presentation and recovery regressions."""
import copy
from datetime import datetime, timezone
import tempfile
from pathlib import Path
import unittest
import update_hn as hn
from test_hn_queue import NOW, project, empty, page
from recover_hn_display_context import recover

NEXT = datetime(2026, 11, 1, tzinfo=timezone.utc)


class RolloverTests(unittest.TestCase):
    def setUp(self):
        self.identity = project()
        self.key = hn.canonical_url(self.identity['readme_url'])
        self.identities = {self.key: self.identity}
        self.first = hn.refresh(now=NOW, projects=[self.identity], existing=empty(), getter=page)

    def later(self, **kwargs):
        return hn.refresh(now=NEXT, projects=[self.identity], existing=self.first,
                          getter=kwargs.pop('getter', lambda _: (_ for _ in ()).throw(OSError('offline'))),
                          **kwargs)

    def test_rollover_failure_keeps_atomic_context_and_evidence_navigation(self):
        later = self.later()
        self.assertEqual(later['projects'], [])
        shown = hn.display_evidence(later, self.identities)
        retained = shown['projects'][0]
        self.assertEqual(retained['stories'], self.first['projects'][0]['stories'])
        self.assertEqual(retained['display_window']['months'], self.first['months'])
        self.assertTrue(retained['display_window']['refresh_pending'])
        self.assertEqual(hn.svg(retained, shown), hn.svg(self.first['projects'][0], hn.display_evidence(self.first)))
        with tempfile.TemporaryDirectory() as tmp:
            hn.render(shown, Path(tmp))
            self.assertTrue((Path(tmp) / (retained['slug'] + '.svg')).exists())
        self.assertIn('refresh pending', hn.evidence_html(retained, shown))
        self.assertIn(self.first['months'][0], hn.evidence_html(retained, shown))
        self.assertIn('refresh pending', hn.decorate_readme('| [OpenThing](https://github.com/org/openthing) | Tool. |', shown))
        self.assertEqual(later['queue'][self.key]['last_good'], self.first['queue'][self.key]['last_good'])
        import chart_observations
        archive = chart_observations.empty()
        chart_observations.add_hn(archive, self.first)
        before = copy.deepcopy(archive)
        chart_observations.add_hn(archive, later)
        self.assertEqual(archive, before, 'Presentation context must not duplicate archived observations')

    def test_scoreboard_ignores_retained_display_projection(self):
        import weekly_scoreboard
        from test_weekly_scoreboard import project as card, catalog, evidence, hn as row, story, board, TODAY
        p = card()
        item = row(p, story('1', '2026-10-15T00:00:00Z'))
        item['display_window'] = {'refresh_pending': True}
        result = weekly_scoreboard.snapshot(catalog(p), evidence(item), TODAY)
        self.assertEqual(board(result, 'hn-stories')['rows'], [])
        self.assertEqual(board(result, 'hn-streak')['rows'], [])

    def test_legacy_cache_migration_preserves_a_proven_scale(self):
        legacy = {k: v for k, v in self.first.items() if k not in ('queue', 'display_contexts')}
        legacy['schema_version'] = 1
        later = hn.refresh(now=NEXT, projects=[self.identity], existing=legacy, request_budget=0)
        self.assertTrue(hn.display_evidence(later)['projects'][0]['display_window']['refresh_pending'])

    def test_complete_zero_retires_chart(self):
        later = self.later(getter=lambda _: {'hits': [], 'nbPages': 0, 'nbHits': 0})
        self.assertEqual(len(later['projects']), 1)
        self.assertFalse(any(hn.chart_displayable(p) for p in hn.display_evidence(later)['projects']))

    def test_partial_refresh_never_displays_unfinished_pages(self):
        def partial(url):
            result = page(url)
            result['hits'][0]['created_at_i'] = int(hn.window(NEXT)[0].timestamp())
            result['hits'] = [dict(result['hits'][0], objectID=str(i + 1000)) for i in range(100)]
            result.update(nbPages=2, nbHits=101)
            return result
        later = self.later(getter=partial, request_budget=1)
        self.assertEqual(later['projects'], [])
        self.assertTrue(later['queue'][self.key]['pending'])
        shown = hn.display_evidence(later, self.identities)['projects'][0]
        self.assertEqual(shown['story_count'], 1)
        self.assertEqual(shown['stories'], self.first['projects'][0]['stories'])

    def test_complete_positive_swaps_window(self):
        def next_page(url):
            result = page(url)
            result['hits'][0]['created_at_i'] = int(hn.window(NEXT)[0].timestamp())
            return result
        later = self.later(getter=next_page)
        shown = hn.display_evidence(later)['projects'][0]
        self.assertEqual(shown['display_window']['months'], later['months'])
        self.assertFalse(shown['display_window']['refresh_pending'])

    def test_rules_or_identity_change_withholds_prior_and_source_only_edit_is_checked(self):
        for field, value in [('title_context_pattern', 'different'), ('repositories', ['other/repo'])]:
            changed = dict(self.identity, **{field: value})
            later = hn.refresh(now=NEXT, projects=[changed], existing=self.first, request_budget=0)
            self.assertEqual(hn.display_evidence(later, {self.key: changed})['projects'], [])
            self.assertEqual(hn.display_evidence(self.later(), {self.key: changed})['projects'], [])

    def test_captured_scale_survives_cached_projection_and_next_rollover(self):
        self.first['display_contexts'][self.key]['monthly_maximum'] = 608
        shown = hn.display_evidence(self.first, self.identities)['projects'][0]
        self.assertEqual(shown['display_window']['monthly_maximum'], 608)
        later = self.later()
        self.assertEqual(hn.display_evidence(later)['projects'][0]['display_window']['monthly_maximum'], 608)

    def test_scale_is_frozen_not_recomputed_from_fallback_cohort(self):
        later = self.later()
        later['display_contexts'][self.key]['monthly_maximum'] = 608
        shown = hn.display_evidence(later)
        self.assertEqual(shown['shared_monthly_maximum'], 1)
        self.assertEqual(shown['projects'][0]['display_window']['monthly_maximum'], 608)
        for comparison in (False, True):
            self.assertIn('0–608', hn.svg(shown['projects'][0], shown, comparison=comparison))
        later['queue'][self.key]['last_good']['project']['story_count'] = 99
        self.assertEqual(hn.display_evidence(later)['projects'], [])

    def test_recovery_requires_exact_prior_published_payload_and_preserves_checkpoints(self):
        later = self.later()
        later.pop('display_contexts')
        restored, keys = recover(later, self.first, self.identities)
        self.assertEqual(keys, [self.key])
        self.assertEqual(restored['queue'], later['queue'])
        self.assertEqual(restored['budget'], later['budget'])
        self.assertEqual(restored['projects'], [])
        self.assertEqual(recover(restored, self.first, self.identities)[1], [])
        changed = copy.deepcopy(self.first)
        changed['projects'][0]['search_url'] += '&different=true'
        self.assertEqual(recover(later, changed, self.identities)[1], [])


if __name__ == '__main__':
    unittest.main()
