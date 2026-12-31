"""Small offline route and accessible static-map checks."""
from html.parser import HTMLParser
from pathlib import Path
import tempfile
import unittest
import build_site

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.links=[]; self.scripts=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.add(a['id'])
        if tag=='a': self.links.append(a.get('href',''))
        if tag=='script': self.scripts+=1

class AutomationPageTests(unittest.TestCase):
    def test_build_route_and_no_js_navigation(self):
        with tempfile.TemporaryDirectory() as output:
            build_site.build_automation_page(output, source_sha='a'*40)
            text=(Path(output)/'automation/index.html').read_text()
            p=PageParser();p.feed(text)
            self.assertEqual(p.scripts,0)
            self.assertIn('a'*40,text)
            for link in p.links:
                if link.startswith('#'): self.assertIn(link[1:],p.ids)
            self.assertIn('../#about',p.links)
            for label in ('Contributor','Owner review','Discovery task','Function &amp; features',
                          'Aliases &amp; evidence','Recoverable artwork','WebMCP','new-artwork-only',
                          'Junge','Kanzler','Cursor write handoff','GitHub Actions',
                          'Nightly Audit Engineer','WebMCPlet Brücke','currently unverified'):
                self.assertIn(label,text)
            self.assertIn('<ol class="flow">',text)
            self.assertIn('@media(max-width:640px)',text)
            self.assertIn('tabindex="-1"',text)
    def test_about_entry_in_renderer(self):
        page = build_site.render_html({'projects': [], 'categories': [], 'metrics_as_of': '2026-12-31'})
        self.assertIn('href="automation/">Automation / How it works', page)
