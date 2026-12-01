"""Hero payload contract without requiring an image library in ordinary builds."""
from html.parser import HTMLParser
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from build_jar_preview import build as build_hero, DISPLAY, jar_stylesheet_href
from build_site import ROOT, build


class Tags(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))


class HeroImageTests(unittest.TestCase):
    def test_production_hero_preserves_full_detail_and_offline_art(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            catalog = build(output)
            original_page = (output / 'index.html').read_text()
            build_hero(output)
            self.assertIn('href="' + jar_stylesheet_href((output / 'jars.css').read_bytes()) + '"',
                          (output / 'jars.html').read_text())
            build_hero(output, production=True)
            html = (output / 'index.html').read_text()
            tags = Tags(html).tags
            stylesheet = jar_stylesheet_href((output / 'jars.css').read_bytes())
            self.assertEqual([attrs['href'] for tag, attrs in tags
                              if tag == 'link' and attrs.get('href', '').startswith('jars.css')],
                             [stylesheet])
            self.assertNotIn('href="jars.css"', html)
            build_hero(output)
            preview = (output / 'jars.html').read_text()
            self.assertIn(f'href="{stylesheet}"', preview)
            self.assertNotIn('href="jars.css"', preview)
            for tag, attrs in tags:
                if tag == 'article' and 'jar-exhibit' in attrs.get('class', ''):
                    self.assertRegex(attrs['style'], r'--display-height:[1-9][0-9]*px')
                    self.assertRegex(attrs['style'], r'--display-width:[1-9][0-9]*px')
                    self.assertRegex(attrs['style'], r'--display-foot:[0-9]+px')
            self.assertNotIn('glass-displacement', html)
            hero = [attrs for tag, attrs in tags if tag == 'img' and attrs.get('class') in
                    ('jar-photo', 'jar-reflection', 'jar-lid', 'jar-sticker', 'jar-cork', 'specimen-print')]
            self.assertEqual(len(hero), 27)
            prints = [attrs for tag, attrs in tags if tag == 'source' and attrs.get('media') == 'print']
            self.assertEqual(len(prints), len(hero))
            for img in hero:
                if img['class'] != 'specimen-print':
                    self.assertTrue(img['src'].startswith('jars/responsive/'))
                else:
                    self.assertTrue(img['src'].startswith(('jars/responsive/', 'specimens/')))
                self.assertIn('srcset', img)
                self.assertIn('sizes', img)
                self.assertNotEqual(img.get('loading'), 'lazy')
                self.assertTrue((output / img['src']).exists())
            glass = {img['src']: img for img in hero if img['class'] == 'jar-photo'}
            for img in hero:
                if img['class'] in ('jar-sticker', 'jar-cork'):
                    for attr in ('srcset', 'sizes', 'width', 'height'):
                        self.assertEqual(img[attr], glass[img['src']][attr])
            for source in prints:
                self.assertNotIn('responsive/', source['srcset'])
                self.assertEqual((output / source['srcset']).read_bytes(), (ROOT / 'site' / source['srcset']).read_bytes())
            for project in catalog['projects']:
                if project.get('artwork'):
                    cutout = f'specimens/cutouts/{project["id"]}.webp'
                    record = (output / 'records' / (project['id'] + '.html')).read_text()
                    self.assertTrue(f'src="{cutout}"' in record or f'src="{project["artwork"]["path"]}"' in record)
                self.assertIn(f'<a href="records/{project["id"]}.html">', html)
            # Simulate a CSS-only rebuild without touching approved source files.
            css_path = ROOT / 'site/jars.css'
            changed_css = css_path.read_bytes() + b'\n/* cache regression */\n'
            read_bytes = Path.read_bytes
            with patch.object(Path, 'read_bytes', lambda path:
                              changed_css if path == css_path else read_bytes(path)):
                build_hero(output, production=True)
            changed_href = jar_stylesheet_href(changed_css)
            self.assertNotEqual(changed_href, stylesheet)
            self.assertIn(f'href="{changed_href}"', (output / 'index.html').read_text())
            self.assertEqual((output / 'jars.css').read_bytes(), changed_css)
            # Catalog source revision alone must not invalidate unchanged CSS.
            catalog['source_sha'] = 'f' * 40
            (output / 'catalog.json').write_text(json.dumps(catalog))
            (output / 'index.html').write_text(original_page)
            build_hero(output, production=True)
            self.assertIn(f'href="{stylesheet}"', (output / 'index.html').read_text())
            self.assertEqual((output / 'jars.css').read_bytes(), css_path.read_bytes())

    def test_weekly_hero_uses_saved_membership_and_fits_subjects(self):
        from datetime import date
        import weekly_draw
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            catalog = build(output)
            state = weekly_draw.advance(weekly_draw.empty(), catalog, date(2026, 10, 12))
            state = weekly_draw.advance(state, catalog, date(2026, 10, 19))
            catalog['weekly_draws'] = state
            (output / 'catalog.json').write_text(json.dumps(catalog))
            result = build_hero(output, production=True)
            tags = Tags((output / 'index.html').read_text()).tags
            occupants = {attrs['data-project'] for tag, attrs in tags
                         if tag == 'article' and 'jar-exhibit' in attrs.get('class', '')}
            self.assertEqual(occupants, {p['id'] for p in state['editions'][0]['projects']})
            vessels = [attrs for tag, attrs in tags
                       if tag == 'article' and 'jar-exhibit' in attrs.get('class', '')]
            self.assertEqual([v['class'].split()[1] for v in vessels], [
                'jar-low-open', 'jar-square-cork', 'jar-bail', 'jar-shouldered',
                'jar-central', 'jar-ribbed', 'jar-low-lid'])
            from build_site import attach_specimen_cutouts
            from build_jar_preview import assign_to_jars
            assets = {a['id']: a for a in json.loads((ROOT / 'site/jars/provenance.json').read_text())}
            by_id = {p['id']: p for p in catalog['projects']}
            assigned = assign_to_jars([by_id[p['id']] for p in state['editions'][0]['projects']],
                                      assets, attach_specimen_cutouts(catalog, ROOT))
            expected = {slot[1]: p['id'] for slot, p in zip(DISPLAY, assigned)}
            self.assertEqual({v['class'].split()[1].removeprefix('jar-'): v['data-project'] for v in vessels},
                             expected, 'Reordering keeps each occupant in its fitted vessel')

            self.assertEqual(result['display_week'], '2026-10-19')
            images = [attrs for tag, attrs in tags if tag == 'img' and attrs.get('class') == 'specimen-print']
            self.assertEqual(len(images), 7)
            for img in images:
                self.assertTrue((output / img['src']).is_file())
                self.assertIn('transform:translate(', img['style'])
            self.assertNotIn('class="jar-draw-link"', (output / 'index.html').read_text())
            self.assertIn('href="spotlight/"', (output / 'index.html').read_text())
