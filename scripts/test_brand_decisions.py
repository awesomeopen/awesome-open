"""Offline decision identity, references, history and generated-artifact checks."""

import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from urllib.parse import unquote, urlsplit

import brand_decisions as decisions


ROOT = Path(__file__).resolve().parents[1]
LEGACY_BYTES = (ROOT / decisions.LEGACY_PATH).read_bytes()
SOURCE_SHA = 'a' * 40


def record_text(identifier='B-PR100-01', body=None, **overrides):
    metadata = {
        'id': identifier,
        'title': 'Keep decision identifiers stable',
        'date': '2026-10-16',
        'status': 'proposed',
        'type': 'workflow',
        'supersedes': [],
    }
    metadata.update(overrides)
    if body is None:
        body = '# Stable decision identifiers\n\nRationale and evidence refer to B44.\n'
    return '---\n' + json.dumps(metadata, indent=2) + '\n---\n' + body


class DecisionFixture(unittest.TestCase):
    """Use the exact legacy capture plus minimal local link destinations."""

    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.write(decisions.LEGACY_PATH, LEGACY_BYTES)
        (self.root / decisions.RECORD_DIR).mkdir()
        self.write('AGENTS.md', '# Agent guide\n')
        self.write('CONTRIBUTING.md', '# Contributions\n')
        self.write('brand/README.md', '# Brand reference\n')
        self.write('.github/pull_request_template.md', '# Review\n')
        # Legacy links remain intact; no full site build or remote access is needed.
        for match in decisions.LINK_RE.finditer(LEGACY_BYTES.decode('utf-8')):
            target = urlsplit(match[2])
            if target.scheme or target.netloc or not target.path:
                continue
            path = (self.root / 'brand' / unquote(target.path)).resolve()
            self.assertTrue(path.is_relative_to(self.root))
            if not path.exists():
                self.write(path.relative_to(self.root), '# Fixture source\n')
            if target.fragment:
                with path.open('a', encoding='utf-8') as stream:
                    stream.write(f'\n<a id="{unquote(target.fragment)}"></a>\n')

    def write(self, relative, content):
        path = self.root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(content, bytes):
            path.write_bytes(content)
        else:
            path.write_text(content, encoding='utf-8')
        return path

    def add_record(self, identifier='B-PR100-01', body=None, **metadata):
        return self.write(f'{decisions.RECORD_DIR}/{identifier}.md',
                          record_text(identifier, body=body, **metadata))

    def all_records(self):
        return decisions.load_decisions(self.root)

    def assert_invalid(self, pattern):
        with self.assertRaisesRegex(ValueError, pattern):
            decisions.validate(self.root)

    def snapshot(self):
        return {path.relative_to(self.root).as_posix():
                (path.read_bytes(), path.stat().st_mtime_ns)
                for path in self.root.rglob('*') if path.is_file()}

    def prepare_cli(self):
        target = self.root / 'scripts/brand_decisions.py'
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / 'scripts/brand_decisions.py', target)
        return target

    def cli(self, *arguments):
        script = self.root / 'scripts/brand_decisions.py'
        return subprocess.run([sys.executable, '-B', str(script), *arguments],
                              cwd=self.root, capture_output=True, text=True, timeout=20)

    def init_git(self):
        self.git('init', '-q')
        self.git('add', '.')
        self.git('-c', 'user.name=Decision fixture', '-c',
                 'user.email=decision-fixture@example.invalid', 'commit', '-qm', 'Fixture base')
        return self.git('rev-parse', 'HEAD')

    def git(self, *arguments):
        return subprocess.check_output(['git', *arguments], cwd=self.root,
                                       text=True, stderr=subprocess.STDOUT).strip()


class RecordTests(DecisionFixture):
    def test_canonical_ids_and_unbounded_numeric_ordinal(self):
        for identifier in ('B-PR1-01', 'B-PR100-02', 'B-PR100-99', 'B-PR100-100'):
            with self.subTest(identifier=identifier):
                self.assertTrue(decisions.valid_id(identifier))
                self.add_record(identifier)
        self.assertEqual(len(decisions.validate(self.root)), 48)

    def test_invalid_ids_padding_case_and_types(self):
        invalid = ('B-PR0-01', 'B-PR01-01', 'B-PR-1-01', 'B-PR1-0', 'B-PR1-00',
                   'B-PR1-1', 'B-PR1-001', 'B-PR1-010', 'B-PR1-0100', 'B-PR1-+1',
                   'B-PR1-01 ', ' B-PR1-01', 'B-PR1-01\n', 'b-pr1-01', 'B-pr1-01',
                   'B–PR1–01', 'B01', '', None, 100, True, ['B-PR1-01'])
        for identifier in invalid:
            with self.subTest(identifier=identifier):
                self.assertFalse(decisions.valid_id(identifier))

    def test_filename_must_match_metadata_id(self):
        self.write('brand/decisions/B-PR100-02.md', record_text('B-PR100-01'))
        self.assert_invalid('filename/ID mismatch')

    def test_metadata_schema_rejects_missing_unknown_and_nondict(self):
        valid = json.loads(record_text().split('---\n')[1])
        cases = [[], None, dict(valid, extra='typo')]
        for key in valid:
            cases.append({name: value for name, value in valid.items() if name != key})
        for metadata in cases:
            with self.subTest(metadata=metadata):
                text = '---\n' + json.dumps(metadata) + '\n---\nRationale.\n'
                with self.assertRaisesRegex(ValueError, 'metadata must have exactly'):
                    decisions.parse_record(text, 'brand/decisions/B-PR100-01.md')

    def test_duplicate_json_metadata_keys_are_rejected(self):
        text = record_text().replace('"id": "B-PR100-01",',
                                     '"id": "B-PR100-01", "id": "B-PR100-01",')
        with self.assertRaisesRegex(ValueError, 'Duplicate metadata key: id'):
            decisions.parse_record(text, 'brand/decisions/B-PR100-01.md')

    def test_scalar_metadata_requires_nonempty_single_line_strings(self):
        for field in ('id', 'title', 'date', 'status', 'type'):
            for value in (None, True, 1, [], {}, '', '  ', 'bad\nvalue', 'bad\rvalue'):
                with self.subTest(field=field, value=value):
                    text = record_text(**{field: value})
                    with self.assertRaises(ValueError):
                        decisions.parse_record(text, 'brand/decisions/B-PR100-01.md')

    def test_dates_are_real_canonical_calendar_dates(self):
        for day in ('2026-02-29', '2026-13-01', '2026-10-32', '20261016',
                    '2026-W42-5', '2026-10-16T00:00:00', '2026-1-1'):
            with self.subTest(day=day), self.assertRaises(ValueError):
                decisions.parse_record(record_text(date=day), 'brand/decisions/B-PR100-01.md')
        decision = decisions.parse_record(record_text(date='2024-02-29'),
                                          'brand/decisions/B-PR100-01.md')
        self.assertEqual(decision.date, '2024-02-29')

    def test_status_and_type_use_documented_vocabulary(self):
        for status in sorted(decisions.STATUSES):
            self.assertEqual(decisions.parse_record(record_text(status=status),
                                                    'brand/decisions/B-PR100-01.md').status, status)
        for kind in sorted(decisions.TYPES):
            self.assertEqual(decisions.parse_record(record_text(type=kind),
                                                    'brand/decisions/B-PR100-01.md').type, kind)
        for override in ({'status': 'approved'}, {'status': 'Proposed'}, {'type': 'legacy'},
                         {'type': 'workflows'}):
            with self.subTest(override=override), self.assertRaisesRegex(ValueError, 'unsupported'):
                decisions.parse_record(record_text(**override), 'brand/decisions/B-PR100-01.md')

    def test_supersedes_requires_distinct_strings_in_a_list(self):
        for value in (None, 'B44', {}, [1], [True], [['B44']], ['B44', 'B44']):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, 'distinct ID strings'):
                decisions.parse_record(record_text(supersedes=value),
                                       'brand/decisions/B-PR100-01.md')

    def test_front_matter_and_nonempty_rationale_are_required(self):
        for text in ('# Missing metadata\n', '---\n{}\n',
                     record_text().replace('---\n', '--- \n', 1),
                     record_text(body=''), record_text(body=' \n\t')):
            with self.subTest(text=text[:50]), self.assertRaises(ValueError):
                decisions.parse_record(text, 'brand/decisions/B-PR100-01.md')

    def test_unexpected_nested_directory_and_nonmarkdown_files_are_rejected(self):
        for name in ('README.txt', 'B-PR100-01.MD', 'nested/B-PR100-01.md'):
            with self.subTest(name=name):
                path = self.write('brand/decisions/' + name, record_text())
                self.assert_invalid('Unexpected decision path')
                path.unlink()
                if path.parent.name == 'nested':
                    path.parent.rmdir()

    def test_missing_record_directory_is_rejected(self):
        (self.root / decisions.RECORD_DIR).rmdir()
        self.assert_invalid('Missing decision directory')

    def test_record_symlink_is_rejected_even_within_root(self):
        self.write('target.md', record_text())
        (self.root / decisions.RECORD_DIR / 'B-PR100-01.md').symlink_to(self.root / 'target.md')
        self.assert_invalid('Unsafe decision/document path')

    def test_records_directory_symlink_is_rejected(self):
        (self.root / decisions.RECORD_DIR).rmdir()
        (self.root / 'other-records').mkdir()
        (self.root / decisions.RECORD_DIR).symlink_to(self.root / 'other-records',
                                                   target_is_directory=True)
        self.assert_invalid('Unsafe decision/document path')


class SupersessionTests(DecisionFixture):
    def test_new_record_can_supersede_legacy_without_rewriting_it(self):
        self.add_record(supersedes=['B44'])
        records = decisions.validate(self.root)
        self.assertEqual(records['B-PR100-01'].supersedes, ('B44',))
        self.assertEqual((self.root / decisions.LEGACY_PATH).read_bytes(), LEGACY_BYTES)
        self.assertEqual(records['B44'].status, 'User-directed; implemented for review')

    def test_unknown_target_self_link_and_multirecord_cycle_are_rejected(self):
        for targets, message in ((['B999'], 'unknown supersedes target'),
                                 (['B-PR100-01'], 'cannot supersede itself')):
            with self.subTest(targets=targets):
                self.add_record(supersedes=targets)
                self.assert_invalid(message)
        self.add_record('B-PR100-01', supersedes=['B-PR100-02'])
        self.add_record('B-PR100-02', supersedes=['B-PR101-01'])
        self.add_record('B-PR101-01', supersedes=['B-PR100-01'])
        self.assert_invalid('Supersession cycle')

    def test_acyclic_chain_and_competing_replacements_are_supported(self):
        self.add_record('B-PR100-01', supersedes=['B44'])
        self.add_record('B-PR101-01', supersedes=['B44'])
        self.add_record('B-PR102-01', supersedes=['B-PR100-01'])
        decisions.validate(self.root)

    def test_proposed_supersession_does_not_change_target_status(self):
        self.add_record(supersedes=['B44'], status='proposed')
        records = decisions.validate(self.root)
        overview = decisions.render(records, SOURCE_SHA)
        row = next(line for line in overview.splitlines() if line.startswith('| [B44]'))
        self.assertIn('| User-directed; implemented for review | legacy |', row)
        self.assertIn('B-PR100-01.md) (proposed)', row)
        self.assertIn('replacement leaves its target in force until review accepts it. Competing replacements need review.', overview)


class HistoryTests(DecisionFixture):
    def test_legacy_evidence_correction_preserves_ids_and_heading_anchors(self):
        base = self.init_git()
        corrected = LEGACY_BYTES.replace(b'Fixed specimen concept;',
                                        b'Fixed specimen concept (evidence clarified);', 1)
        self.write(decisions.LEGACY_PATH, corrected)
        decisions.validate(self.root, base=base)

    def test_removing_an_existing_legacy_heading_anchor_is_rejected(self):
        base = self.init_git()
        self.write(decisions.LEGACY_PATH,
                   LEGACY_BYTES.replace(b'## Open items', b'## Current open items', 1))
        with self.assertRaisesRegex(ValueError, '[Aa]nchor'):
            decisions.validate(self.root, base=base)

    def test_adding_legacy_heading_without_removing_old_anchors_is_allowed(self):
        base = self.init_git()
        self.write(decisions.LEGACY_PATH, LEGACY_BYTES + b'\n## Review context\n\nEvidence note.\n')
        decisions.validate(self.root, base=base)

    def test_valid_existing_identity_allows_content_and_status_updates(self):
        self.add_record()
        base = self.init_git()
        self.add_record(title='Clarified rationale', status='accepted')
        records = decisions.validate(self.root, base=base, pr_number=101)
        self.assertEqual(records['B-PR100-01'].status, 'accepted')

    def test_existing_record_deletion_is_rejected(self):
        path = self.add_record()
        base = self.init_git()
        path.unlink()
        with self.assertRaisesRegex(ValueError, 'cannot be removed or renamed'):
            decisions.validate(self.root, base=base)

    def test_consistent_id_and_filename_rename_is_rejected_by_history(self):
        path = self.add_record()
        base = self.init_git()
        path.unlink()
        self.add_record('B-PR101-01')
        # Structural validation alone cannot know that this was a renaming.
        decisions.validate(self.root)
        with self.assertRaisesRegex(ValueError, 'cannot be removed or renamed: B-PR100-01'):
            decisions.validate(self.root, base=base)

    def test_id_only_change_and_filename_only_change_are_rejected(self):
        path = self.add_record()
        base = self.init_git()
        path.write_text(record_text('B-PR101-01'), encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'filename/ID mismatch'):
            decisions.validate(self.root, base=base)
        path.write_text(record_text(), encoding='utf-8')
        path.rename(path.with_name('B-PR101-01.md'))
        with self.assertRaisesRegex(ValueError, 'filename/ID mismatch'):
            decisions.validate(self.root, base=base)

    def test_pr_namespace_check_applies_only_to_new_records(self):
        self.add_record('B-PR100-01')
        base = self.init_git()
        self.add_record('B-PR101-01')
        records = decisions.validate(self.root, base=base, pr_number=101)
        self.assertEqual(len(records), 46)
        with self.assertRaisesRegex(ValueError, 'new record must use this PR number'):
            decisions.validate(self.root, base=base, pr_number=100)

    def test_concurrent_prs_share_ordinals_without_table_or_counter_edits(self):
        legacy_before = (self.root / decisions.LEGACY_PATH).read_bytes()
        self.add_record('B-PR100-01')
        self.add_record('B-PR101-01')
        self.add_record('B-PR100-02')
        records = decisions.validate(self.root)
        self.assertTrue({'B-PR100-01', 'B-PR100-02', 'B-PR101-01'}.issubset(records))
        self.assertEqual((self.root / decisions.LEGACY_PATH).read_bytes(), legacy_before)
        self.assertEqual(len(list((self.root / decisions.RECORD_DIR).iterdir())), 3)

    def test_first_migration_base_can_have_no_individual_record_directory(self):
        (self.root / decisions.RECORD_DIR).rmdir()
        base = self.init_git()
        self.add_record()
        decisions.validate(self.root, base=base, pr_number=100)

    def test_pr_number_requires_positive_integer_and_real_base(self):
        base = self.init_git()
        for value in (True, False, 0, -1, '100', 1.5):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, 'positive PR number'):
                decisions.validate(self.root, base=base, pr_number=value)
        with self.assertRaisesRegex(ValueError, 'actual base revision'):
            decisions.validate(self.root, pr_number=100)

    def test_invalid_or_option_like_base_cannot_be_silently_skipped(self):
        self.init_git()
        for base in ('does-not-exist', '--help', '--output=owned'):
            with self.subTest(base=base), self.assertRaises(subprocess.CalledProcessError):
                decisions.validate(self.root, base=base)
        self.assertFalse((self.root / 'owned').exists())


if __name__ == '__main__':
    unittest.main()
