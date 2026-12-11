"""Deterministic preview selection, labels and inspect-target regressions."""
import json
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path
from unittest.mock import patch

import build_exhibition_preview as exhibition


class Elements(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class ExhibitionPreviewTests(unittest.TestCase):
    def test_illustrated_leaders_and_complete_ledger(self):
        # Include a fourth illustrated non-leader and an out-of-category leader.
        # Missing the first named exhibit ensures inspectability cannot rely on 01.
        for illustrated in ((), ('b',), ('b', 'c'), ('a', 'b', 'c')):
            with self.subTest(illustrated=illustrated), tempfile.TemporaryDirectory() as temp:
                output = Path(temp)
                (output / 'catalog.js').write_text('// fixture')
                (output / 'search.js').write_text('// fixture')
                projects = []
                for pid, name in [('a', 'OpenObserve'), ('b', 'OpenResty'),
                                  ('c', 'OpenTofu'), ('d', 'OpenOther'), ('e', 'OpenElsewhere')]:
                    projects.append({
                        'id': pid, 'name': name, 'description': 'Fixture function',
                        'categories': [exhibition.CATEGORY if pid != 'e' else 'other'],
                        'leader_categories': [exhibition.CATEGORY] if pid != 'd' else [],
                        'artwork': {'path': pid + '.webp', 'alt': name, 'width': 100, 'height': 100}
                        if pid in illustrated or pid in ('d', 'e') else None,
                    })
                catalog = {'projects': projects, 'categories': [{'id': exhibition.CATEGORY, 'name': 'Infrastructure'}],
                           'metrics_as_of': '2026-01-01', 'source_sha': 'fixture'}
                def row(project, *_):
                    return f'<article id="project-{project["id"]}"><details><summary>{project["name"]}</summary></details></article>'
                with patch.object(exhibition, 'load_site_catalog', return_value=catalog), patch.object(exhibition, 'project_html', side_effect=row):
                    result = exhibition.build(output)
                html = (output / 'exhibition.html').read_text()
                tags = Elements(html).tags
                exhibits = [attrs for tag, attrs in tags if tag == 'article' and 'exhibit' in attrs.get('class', '').split()]
                self.assertEqual([x['data-project-id'] for x in exhibits], list(illustrated))
                self.assertEqual(result, {'projects': 4, 'exhibits': len(illustrated)})
                self.assertIn(f'04 projects · {len(illustrated):02d} on display', html)
                label = 'specimen' if len(illustrated) == 1 else 'specimens'
                self.assertIn(f'aria-label="{len(illustrated)} exhibited {label}"', html)
                if not illustrated:
                    self.assertIn('No illustrated category leaders.', html)
                else:
                    self.assertIn(f'{len(illustrated)} illustrated category leader', html)
                links = [attrs for tag, attrs in tags if 'data-inspect' in attrs]
                self.assertEqual([x['data-inspect'] for x in links], [pid for pid in illustrated for _ in range(2)])
                ids = {attrs['id'] for _, attrs in tags if 'id' in attrs}
                for link in links:
                    self.assertEqual(link['href'], '#project-' + link['data-inspect'])
                    self.assertIn(link['href'][1:], ids)
                payload = html.split('id="exhibition-data">', 1)[1].split('</script>', 1)[0]
                rendered = json.loads(payload)['projects']
                self.assertEqual([p['id'] for p in rendered], ['a', 'b', 'c', 'd'])
                self.assertEqual([p['id'] for p in rendered if p['leader_categories']], ['a', 'b', 'c'])
                for pid in ('a', 'b', 'c', 'd'):
                    self.assertIn('project-' + pid, ids)


if __name__ == '__main__':
    unittest.main()
