"""Weekly selection, archival and jar-fit contracts; no GitHub requests."""
from copy import deepcopy
from datetime import date, timedelta
import json
from pathlib import Path
import tempfile
import unittest

import weekly_draw as draw
from build_draw_archive import build as build_archive, week_label

ROOT = Path(__file__).resolve().parents[1]


def catalog(n=45):
    return {'categories': [{'id': 'tools', 'name': 'Tools'}], 'projects': [
        {'id': str(i), 'name': f'Open {i}', 'url': f'https://example.com/{i}',
         'description': 'A tool.', 'categories': ['tools'],
         'artwork': {'path': f'specimens/{i}.webp', 'alt': 'A drawing.', 'width': 100, 'height': 100}}
        for i in range(n)]}


class WeeklyDrawTests(unittest.TestCase):
    def test_fixed_seed_order_independence_and_stars_independence(self):
        cat = catalog()
        a = draw.advance(draw.empty(), cat, date(2026, 10, 16))
        cat['projects'].reverse()
        for p in cat['projects']:
            p['github'] = {'stars': 999999}
        b = draw.advance(draw.empty(), cat, date(2026, 10, 16))
        self.assertEqual(a, b)
        again = draw.advance(a, catalog(100), date(2026, 10, 18))
        self.assertEqual(a['editions'], again['editions'])
        self.assertEqual(a['editions'][0]['draw_week'], '2026-10-12')
        self.assertEqual(a['editions'][0]['display_week'], '2026-10-19')
        self.assertEqual(draw.visible(a), [])

    def test_cooldown_and_next_week_activation(self):
        doc = draw.empty()
        for week in range(12):
            doc = draw.advance(doc, catalog(), date(2026, 10, 12) + timedelta(weeks=week))
        self.assertEqual(len(doc['editions']), 12)
        for index, item in enumerate(doc['editions']):
            ids = {p['id'] for p in item['projects']}
            preceding = doc['editions'][max(0,index-4):index]
            self.assertFalse(ids & {p['id'] for e in preceding for p in e['projects']})
        self.assertEqual(draw.current(doc, catalog()), doc['editions'][-2])

    def test_illustration_required_strict_cooldown_and_missed_weeks(self):
        cat = catalog(7)
        cat['projects'].append({'id': 'no-art', 'github': {'stars': 999999}})
        first = draw.advance(draw.empty(), cat, date(2026, 10, 12))
        second = draw.advance(first, cat, date(2026, 10, 19))
        self.assertEqual(len(second['editions']), 1)
        self.assertEqual(draw.current(second, cat), first['editions'][0])
        missed = draw.advance(second, cat, date(2026, 12, 1))
        self.assertEqual(len(missed['editions']), 2)
        self.assertEqual(missed['editions'][-1]['draw_week'], '2026-11-30')
        self.assertNotIn('no-art', missed['editions'][-1]['candidates'])

    def test_missing_current_art_falls_back_without_redraw(self):
        doc = draw.advance(draw.empty(), catalog(), date(2026, 10, 12))
        doc = draw.advance(doc, catalog(), date(2026, 10, 19))
        doc = draw.advance(doc, catalog(), date(2026, 10, 26))
        cat = catalog()
        missing = doc['editions'][1]['projects'][0]['id']
        del next(p for p in cat['projects'] if p['id'] == missing)['artwork']
        self.assertEqual(draw.current(doc, cat), doc['editions'][0])
        self.assertEqual(len(doc['editions']), 3)

    def test_corrupt_selection_and_reverse_clock_rejected(self):
        doc = draw.advance(draw.empty(), catalog(), date(2026, 10, 16))
        bad = deepcopy(doc)
        bad['editions'][0]['projects'].reverse()
        with self.assertRaises(ValueError):
            draw.validate(bad)
        with self.assertRaises(ValueError):
            draw.advance(doc, catalog(), date(2026, 10, 15))

    def test_archive_hides_pending_and_escapes_snapshot_copy(self):
        cat = catalog()
        cat['projects'][0]['description'] = '<script>bad</script>'
        doc = draw.advance(draw.empty(), cat, date(2026, 10, 12))
        with tempfile.TemporaryDirectory() as tmp:
            build_archive(cat, doc, tmp, ROOT)
            self.assertNotIn('id="2026-W43"', (Path(tmp)/'spotlight/index.html').read_text())
            empty = (Path(tmp)/'spotlight/index.html').read_text()
            # B42: the archive uses the Observatory route shell, not bare ledger styles.
            for marker in ('href="../observatory/observatory.css?v=', 'class="obs-header"', 'aria-current="page">Spotlight', 'class="obs-closing-mark"', 'class="obs-footer"', 'Source revision:'):
                self.assertIn(marker, empty)
            doc = draw.advance(doc, cat, date(2026, 10, 19))
            build_archive(cat, doc, tmp, ROOT)
            html = (Path(tmp)/'spotlight/index.html').read_text()
            self.assertIn('id="2026-W43"', html)
            self.assertNotIn('id="2026-W44"', html)
            self.assertNotIn('<script>bad</script>', html)
            self.assertIn('href="#2026-W43">2026-W43</a>', html)
            self.assertIn('<span data-metric>2026-W43</span>', html)
            for removed in ('Week of ', 'How the draw works', 'Stars do not affect the draw.',
                            'class="obs-finding', 'Return to project ledger', '#week-'):
                self.assertNotIn(removed, html)
            footer = html.split('<footer class="obs-footer">', 1)[1]
            self.assertIn('href="draws.json" download>Download draw records</a> · ', footer)
            self.assertLess(footer.index('Draw contract</a>'), footer.index('>GitHub</a>'))
            self.assertFalse((Path(tmp) / 'draws').exists())

            self.assertEqual(len(json.loads((Path(tmp)/'spotlight/draws.json').read_text())['editions']), 1)

    def test_iso_week_labels_use_the_iso_year_at_calendar_boundaries(self):
        self.assertEqual(week_label('2026-10-19'), '2026-W43')
        self.assertEqual(week_label('2025-12-29'), '2026-W01')
        self.assertEqual(week_label('2027-01-01'), '2026-W53')
