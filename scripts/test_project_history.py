"""Reviewed occurrence dates remain distinct from discovery and source milestones."""
from copy import deepcopy
from html import escape
import json
from pathlib import Path
import unittest
import tempfile
from unittest.mock import patch

from build_catalog import canonical_url
import history_view
from build_site import timeline
import project_history as history
from test_specimen_plate import PROJECT, render

ROOT = Path(__file__).resolve().parents[1]


class HistoryTests(unittest.TestCase):
    def setUp(self):
        self.document = json.loads((ROOT / history.PATH).read_text())
        self.event = deepcopy(self.document['events'][0])
        self.event['project_url'] = PROJECT['url']
        self.projects = {canonical_url(PROJECT['url']): deepcopy(PROJECT)}

    def attach(self, event=None):
        history.attach(self.projects, {'schema_version': 1, 'events': [event or self.event]}, canonical_url)
        return self.projects[canonical_url(PROJECT['url'])]['history']

    def test_seed_evidence_and_date_bases(self):
        projects = {canonical_url(e['project_url']): {} for e in self.document['events']}
        before = deepcopy(self.document)
        history.attach(projects, self.document, canonical_url)
        self.assertEqual(self.document, before)
        events = {event['id']: event for event in self.document['events']}
        seeds = [events['opentf-to-opentofu'], events['opendevin-to-openhands']]
        self.assertEqual([e['occurred']['basis'] for e in seeds], ['announcement', 'implementation'])
        self.assertEqual(seeds[1]['sources'][-1]['date'], '2024-08-23')
        self.assertEqual(len(history.exact_events(seeds)), 2)

    def test_opentasks_rename_uses_app_name_and_implementation_date(self):
        event = next(e for e in self.document['events'] if e['id'] == 'dmfs-tasks-to-opentasks')
        self.assertEqual(event['project_url'], 'https://github.com/dmfs/opentasks')
        self.assertEqual((event['old_name'], event['new_name']), ('Tasks', 'OpenTasks'))
        self.assertEqual(event['occurred'], {
            'value': '2015-07-03', 'precision': 'day', 'basis': 'implementation',
            'source_url': 'https://github.com/dmfs/opentasks/commit/89df3527f999fc1af885097a0e847002314e9dc8'})
        line = timeline(None, None, None, history_view.timeline_events([event]))
        self.assertIn('class="timeline-rename-space" aria-hidden="true"', line)
        self.assertIn('Renamed: Tasks → OpenTasks', line)
        self.assertIn('2015-07-03', line)
        self.assertIn(event['occurred']['source_url'], line)

    def test_digger_rename_keeps_repository_identity_and_date_basis(self):
        event = next(e for e in self.document['events']
                     if e['id'] == 'diggerhq-opensandbox-to-opencomputer')
        self.assertEqual(event['project_url'], 'https://github.com/diggerhq/opencomputer')
        self.assertEqual((event['old_name'], event['new_name']), ('OpenSandbox', 'OpenComputer'))
        self.assertEqual(event['kind'], 'software_rename')
        self.assertEqual(event['occurred'], {
            'value': '2026-02-28', 'precision': 'day', 'basis': 'implementation',
            'source_url': 'https://github.com/diggerhq/opencomputer/commit/4d7597db439f2f339d6d6186e109b638c6bacc7f'})
        self.assertEqual(len(history.exact_events([event])), 1)

    def test_openmuse_rename_uses_merge_date_and_catalog_url(self):
        event = next(e for e in self.document['events'] if e['id'] == 'openmuse-to-openfuse')
        self.assertEqual(event['project_url'], 'https://github.com/CopilotKit/openmuse')
        self.assertEqual((event['kind'], event['old_name'], event['new_name']),
                         ('software_rename', 'OpenMuse', 'OpenFuse'))
        self.assertEqual(event['occurred'], {
            'value': '2026-11-13', 'precision': 'day', 'basis': 'implementation',
            'source_url': 'https://github.com/CopilotKit/openfuse/commit/7771e2db03a4b25d8bc8ee32f7a5c0dddafe3bfc'})
        self.assertEqual([source['role'] for source in event['sources']],
                         ['implementation', 'identity', 'identity', 'identity', 'identity'])
        self.assertEqual(event['reviewed_by'], 'Kanzler (AI)')
        line = timeline(None, None, None, history_view.timeline_events([event]))
        self.assertIn('Renamed: OpenMuse → OpenFuse', line)
        self.assertIn('2026-11-13', line)
        self.assertIn(event['occurred']['source_url'], line)
        source = (ROOT / 'README.source.md').read_text(encoding='utf-8')
        self.assertIn('| [OpenMuse](https://github.com/CopilotKit/openmuse) |', source)
        self.assertNotIn('[OpenFuse](', source)

    def test_openclaw_steps_keep_display_name_and_date_precision(self):
        events = {e['id']: e for e in self.document['events']
                  if e['project_url'] == 'https://github.com/openclaw/openclaw'}
        self.assertEqual(set(events), {
            'warelay-to-clawdis', 'clawdis-to-clawdbot', 'clawdbot-to-moltbot',
            'moltbot-to-openclaw', 'steipete-warelay-to-clawdis'})
        expected = {
            'warelay-to-clawdis': ('software_rename', 'warelay', 'Clawdis', '2025-12-03'),
            'clawdis-to-clawdbot': ('software_rename', 'Clawdis', 'Clawdbot', '2026-01-04'),
            'clawdbot-to-moltbot': ('software_rename', 'Clawdbot', 'Moltbot', '2026-01-27'),
            'moltbot-to-openclaw': ('software_rename', 'Moltbot', 'OpenClaw', '2026-01-30'),
        }
        for eid, (kind, old, new, day) in expected.items():
            event = events[eid]
            self.assertEqual((event['kind'], event['old_name'], event['new_name']), (kind, old, new))
            self.assertEqual(event['occurred']['precision'], 'day')
            self.assertEqual(event['occurred']['basis'], 'implementation')
            self.assertEqual(event['occurred']['value'], day)
            self.assertEqual(event['reviewed_by'], 'Kanzler (AI)')
        path = events['steipete-warelay-to-clawdis']
        self.assertEqual(path['kind'], 'repository_rename')
        self.assertEqual((path['old_name'], path['new_name']), ('steipete/warelay', 'steipete/clawdis'))
        self.assertIsNone(path['occurred'])
        self.assertEqual(history.exact_events(list(events.values())),
                         [events[eid] for eid in expected])
        line = timeline(None, None, None, history_view.timeline_events([events['moltbot-to-openclaw']]))
        self.assertIn('Renamed: Moltbot → OpenClaw', line)
        self.assertIn('2026-01-30', line)
        self.assertEqual(history_view.timeline_events([path]), [])
        source = (ROOT / 'README.source.md').read_text(encoding='utf-8')
        self.assertIn('| [OpenClaw](https://github.com/openclaw/openclaw) |', source)

    def test_optional_source_does_not_change_projects(self):
        before = deepcopy(self.projects)
        history.attach(self.projects, None, canonical_url)
        self.assertEqual(self.projects, before)

    def test_invalid_records_fail(self):
        for field, value in [('kind', 'fork'), ('project_url', 'https://example.org/unlisted'),
                             ('checked_at', '2026-02-30'), ('first_observed_at', '2027-01-01'),
                             ('new_name', self.event['old_name']), ('id', '<script>'),
                             ('note', '<script>alert(1)</script>')]:
            with self.subTest(field=field):
                event = deepcopy(self.event); event[field] = value
                with self.assertRaises(ValueError): self.attach(event)

    def test_duplicate_event_and_fact_fail(self):
        for changed in (False, True):
            other = deepcopy(self.event)
            if changed: other['id'] += '-duplicate'
            with self.assertRaises(ValueError):
                history.attach(self.projects, {'schema_version': 1, 'events': [self.event, other]}, canonical_url)

    def test_invalid_occurrences_fail(self):
        for field, value in [('value', '2023-13-20'), ('value', '2027-01-01'), ('value', '2023-09-21'),
                             ('precision', 'week'), ('basis', 'discovered'),
                             ('source_url', 'https://example.org/unreviewed'),
                             ('source_url', self.event['sources'][1]['url'])]:
            event = deepcopy(self.event); event['occurred'][field] = value
            with self.subTest(field=field, value=value), self.assertRaises(ValueError): self.attach(event)

    def test_unknown_and_coarse_dates_are_evidence_only(self):
        for occurrence in (None, {**self.event['occurred'], 'value': '2023-09', 'precision': 'month'},
                           {**self.event['occurred'], 'value': '2023', 'precision': 'year'}):
            event = deepcopy(self.event); event['occurred'] = occurrence
            event['first_observed_at'] = '2026-10-19'
            events = self.attach(event)
            self.assertEqual(history.exact_events(events), [])
            self.assertEqual(history_view.timeline_events(events), [])
            self.assertEqual(timeline(None, None, None, history_view.timeline_events(events)), '')
            evidence = history_view.evidence(events)
            self.assertIn('First observed 2026-10-19', evidence)
            self.assertIn('Rename date unknown' if occurrence is None else f"({occurrence['precision']} precision).", evidence)
            self.projects[canonical_url(PROJECT['url'])].pop('history')

    def test_rename_label_opens_details_with_source(self):
        events = history_view.timeline_events(self.attach())
        line = timeline('2023-08-16', ('2026-10-01', 'v1'), '2026-10-20', events)
        self.assertIn('Renamed: OpenTF → OpenTofu <details class="timeline-info">', line)
        self.assertIn('<summary aria-label="Details: Renamed: OpenTF → OpenTofu">(i)</summary>', line)
        panel = line.split('timeline-info-panel">')[1].split('</div>')[0]
        # The label names the change and date; the popup carries the sources only (B-PR158-01).
        self.assertTrue(panel.startswith('<p>Sources: '))
        self.assertIn('href="https://www.linuxfoundation.org/press/announcing-opentofu"', panel)
        self.assertIn('(announcement, 2023-09-20)', panel)
        self.assertNotIn('Reviewed', panel)
        self.assertNotIn('Junge', panel)
        self.assertNotIn('role="img"', line)
        self.assertEqual(history_view.evidence(self.attach()), '')

    def test_pre_repository_and_missing_creation(self):
        events = history_view.timeline_events(self.attach())
        for created in (None, 'Unknown', '2025-01-01'):
            line = timeline(created, None, None, events)
            self.assertIn('2023-09-20', line)
            self.assertNotIn('left:-', line)
            if created != '2025-01-01': self.assertNotIn('timeline-span', line)

    def test_shared_record_uses_existing_timeline(self):
        events = self.attach()
        project = deepcopy(PROJECT); project['history'] = events
        page = render(project)
        self.assertIn('class="timeline"', page)
        self.assertIn('Renamed: OpenTF → OpenTofu', page)
        self.assertNotIn('Name-change evidence', page)
        project['github'] = None
        self.assertIn('OpenTF → OpenTofu', render(project))

    def test_existing_timeline_unchanged_without_history(self):
        self.assertIn('class="timeline" role="img"', render(PROJECT))
        self.assertNotIn('timeline-info', render(PROJECT))


class HistoryOutputTests(unittest.TestCase):
    def assert_history_output(self, events, record):
        for event in events:
            with self.subTest(event=event['id']):
                occurred = event['occurred']
                if occurred is not None and occurred['precision'] == 'day':
                    self.assertIn(escape(history_view.timeline_title(event)), record)
                    self.assertIn(occurred['value'], record)
                else:
                    self.assertIn('<details class="history-evidence fine-print">', record)
                    self.assertIn('<summary>Name-change evidence</summary>', record)
                    self.assertIn(escape(history_view.event_title(event)), record)
                    self.assertIn(escape(event['note']), record)
                    self.assertNotIn(
                        f'aria-label="Details: {escape(history_view.timeline_title(event))}"', record)
                    unknown = ('Transfer date unknown' if event['kind'] == 'owner_transfer'
                               else 'Rename date unknown')
                    self.assertIn(unknown if occurred is None
                                  else f"({occurred['precision']} precision)", record)
                for source in event['sources']:
                    self.assertIn(f'href="{escape(source["url"], quote=True)}"', record)

    def test_undated_only_history_survives_static_and_offline_output(self):
        import build_site
        event = {
            'id': 'synthetic-undated-rename',
            'project_url': 'https://github.com/opentofu/opentofu',
            'kind': 'software_rename', 'old_name': 'Former Fixture',
            'new_name': 'OpenTofu', 'occurred': None,
            'sources': [{'url': 'https://example.org/rename-evidence',
                         'title': 'Fixture identity evidence', 'role': 'identity', 'date': None}],
            'checked_at': '2026-10-19', 'reviewed_by': 'Test',
            'note': 'The former name is verified; the occurrence date is unknown.',
        }
        document = {'schema_version': 1, 'events': [event]}
        with tempfile.TemporaryDirectory() as directory, \
                patch('urllib.request.urlopen', side_effect=AssertionError('Offline build attempted network')), \
                patch('socket.create_connection', side_effect=AssertionError('Offline build attempted network')):
            root = Path(directory) / 'root'
            root.mkdir()
            # Reuse read-only assets while isolating the synthetic curated input.
            for source in ROOT.iterdir():
                if source.name not in {'data', 'tmp', '.git', '__pycache__'}:
                    (root / source.name).symlink_to(source, target_is_directory=source.is_dir())
            (root / 'data').mkdir()
            for source in (ROOT / 'data').iterdir():
                if source.name != 'project_history.json':
                    (root / 'data' / source.name).symlink_to(source, target_is_directory=source.is_dir())
            (root / history.PATH).write_text(json.dumps(document))
            output = Path(directory) / 'site'
            catalog = build_site.build(output, root=root)
            project = next(p for p in catalog['projects'] if p['url'] == event['project_url'])
            record = (output / 'records' / (project['id'] + '.html')).read_text()
            self.assert_history_output([event], record)
            self.assertNotIn('timeline-rename-space', record)
            self.assertNotIn('timeline-info', record)
            self.assertEqual(json.loads((output / history.PATH).read_text()), document)
            exported = json.loads((output / 'catalog.json').read_text())
            self.assertEqual(next(p for p in exported['projects']
                                  if p['id'] == project['id'])['history'], [event])
            exported = build_site.load_site_catalog(output)
            offline_project = next(p for p in exported['projects'] if p['id'] == project['id'])
            self.assertEqual(offline_project['history'], [event])
            categories = {c['id']: c['name'] for c in exported['categories']}
            offline_record = build_site.render_record(offline_project, categories, exported, 1)
            self.assert_history_output([event], offline_record)
            self.assertNotIn('timeline-rename-space', offline_record)
            self.assertNotIn('timeline-info', offline_record)

    def test_full_record_and_offline_share_evidence(self):
        from site_test_fixtures import baseline_site
        output, catalog = baseline_site()
        projects = [p for p in catalog['projects'] if p.get('history')]
        document = json.loads((ROOT / history.PATH).read_text())
        expected = {}
        for event in document['events']:
            expected.setdefault(canonical_url(event['project_url']), []).append(event)
        self.assertEqual({p['url'] for p in projects}, set(expected))
        for project in projects:
            pid = project['id']
            record = (output / 'records' / (pid + '.html')).read_text()
            self.assert_history_output(project['history'], record)
        self.assertTrue((output / history.PATH).exists())
        exported = json.loads((output / 'catalog.json').read_text())
        actual = {p['url']: p['history'] for p in exported['projects'] if p.get('history')}
        self.assertEqual(set(actual), set(expected))
        for url, events in expected.items():
            self.assertEqual(sorted(actual[url], key=lambda e: e['id']),
                             sorted(events, key=lambda e: e['id']))
        self.assertEqual(sum(map(len, actual.values())), len(document['events']))
        self.assertFalse(any(p.get('history') for p in exported['projects']
                             if p['url'] not in expected))


if __name__ == '__main__': unittest.main()
