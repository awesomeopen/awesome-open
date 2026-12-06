import io
import json
from copy import deepcopy
from datetime import timedelta
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

import backfill_star_history as b
import update_star_history as h
import chart_observations as observations
from test_update_star_history import NOW, PROJECT, SHA, pager, weekly_series


def archive_of(*records):
    archive = observations.empty()
    for record in records:
        observations.add_stars(archive, {'schema_version': 1, 'repositories': {record['repo']: record}})
    return archive


def later(record, days=1):
    record = deepcopy(record)
    fetched = h.parse_time(record['last_good']['fetched_at']) + timedelta(days=days)
    record['last_good']['fetched_at'] = record['checked_at'] = fetched.isoformat()
    return record


class Response:
    def __init__(self, value, remaining=900, reset=2000):
        self.headers = {'X-RateLimit-Remaining': str(remaining), 'X-RateLimit-Reset': str(reset)}
        self.body = json.dumps(value).encode()
    def read(self, limit):
        return self.body[:limit]
    def __enter__(self):
        return self
    def __exit__(self, *args):
        pass


class Clock:
    value = 1000
    def __call__(self):
        return self.value
    def sleep(self, seconds):
        self.value += seconds


URL = h.API + 'o/r/stargazers/history?per_page=30&page=1'


class BackfillTests(unittest.TestCase):
    def transport(self, responses, reserve=556, seconds=900):
        clock = Clock()
        calls = []
        def opened(request, timeout):
            calls.append((clock(), request.full_url))
            response = responses.pop(0)
            if isinstance(response, Exception):
                raise response
            return response
        return b.Transport('test-token', reserve, seconds, opened, clock, clock.sleep), calls, clock

    def error(self, status, body, remaining=900, reset=2000, retry=None):
        headers = {'X-RateLimit-Remaining': str(remaining), 'X-RateLimit-Reset': str(reset)}
        if retry is not None:
            headers['Retry-After'] = retry
        return HTTPError(URL, status, 'error', headers, io.BytesIO(body.encode()))

    def fixtures(self):
        good = h.collect_repository(PROJECT['repo'], NOW, getter=pager(weekly_series()), source_sha=SHA)
        record = {**PROJECT, 'source_url': h.API + PROJECT['repo'] + '/stargazers/history',
                  'checked_at': NOW.isoformat(), 'source_sha': SHA, 'status': 'ok', 'last_good': good}
        cache = {'schema_version': 1, 'repositories': {record['repo']: record},
                 'budget': {'utc_date': NOW.date().isoformat(), 'requests_used': 4, 'limit': 16}}
        return cache, record

    def test_failed_flush_is_blocked(self):
        cache, record = self.fixtures()
        project = {key: record[key] for key in ['repo', 'name', 'readme_url']}
        def fail(records):
            raise RuntimeError('test failure')
        with tempfile.TemporaryDirectory() as directory, patch.object(h, 'collect_repository', return_value=record['last_good']):
            result = b.collect([project], {'schema_version': 1, 'repositories': {}}, {},
                type('Transport', (), {'attempts': 4})(), record['source_sha'], Path(directory) / 'c.json', fail,
                now=h.parse_time(record['last_good']['fetched_at']))
        self.assertEqual(result['status'], 'blocked')
        self.assertEqual(result['failed_repositories'], [])
        self.assertEqual(result['failures'], [])
        self.assertEqual(b.failure_summary(result), '')

class CheckpointGitTests(unittest.TestCase):
    def setUp(self):
        import subprocess
        self.subprocess = subprocess
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        self.origin, self.actor, self.checkout = [self.root / name for name in ('origin.git', 'actor', 'checkout')]
        self.git(self.root, 'init', '--bare', '--initial-branch=main', str(self.origin))
        self.git(self.root, 'init', '--initial-branch=main', str(self.actor))
        self.git(self.actor, 'config', 'user.name', 'Fixture')
        self.git(self.actor, 'config', 'user.email', 'fixture@example.invalid')
        cache, self.record = BackfillTests().fixtures()
        self.cache = dict(cache, repositories={})
        (self.actor / 'data').mkdir()
        (self.actor / 'data/star_history.json').write_text(json.dumps(self.cache))
        (self.actor / 'README.source.md').write_text('Original name')
        self.git(self.actor, 'add', '.')
        self.git(self.actor, 'commit', '-m', 'Initial')
        self.git(self.actor, 'remote', 'add', 'origin', str(self.origin))
        self.git(self.actor, 'push', 'origin', 'main')
        self.git(self.root, 'clone', str(self.origin), str(self.checkout))

    def git(self, root, *args):
        return self.subprocess.run(['git', *args], cwd=root, text=True, capture_output=True, check=True).stdout.strip()

    def load(self, root):
        project = {key: self.record[key] for key in ('repo', 'name', 'readme_url')}
        project['name'] = (Path(root) / 'README.source.md').read_text()
        return [project], json.loads((Path(root) / 'data/star_history.json').read_text()), {}

    def no_tests(self, root, *args, **kwargs):
        if args[:2] == ('python3', '-m'):
            return self.subprocess.CompletedProcess(args, 0)
        return self.original_run(root, *args, **kwargs)

    def remote_archive(self):
        return json.loads(self.git(self.origin, 'show', 'main:' + str(b.publisher.ARCHIVE_PATH)))

    def remote_cache(self):
        return json.loads(self.git(self.origin, 'show', 'main:data/star_history.json'))

    def seed(self, cache=None, archive=None):
        self.git(self.actor, 'pull', '--ff-only', 'origin', 'main')
        if cache is not None:
            h.write_cache(self.actor / 'data/star_history.json', cache)
        if archive is not None:
            observations.save(self.actor / b.publisher.ARCHIVE_PATH, archive)
        self.git(self.actor, 'add', '.')
        self.git(self.actor, 'commit', '-m', 'Current evidence fixture')
        self.git(self.actor, 'push', 'origin', 'main')

    def flush(self, records, load=None):
        self.original_run = b.publisher.run
        with patch.object(b, 'load', side_effect=load or self.load), patch.object(
                b.publisher, 'run', side_effect=self.no_tests):
            b.flush(self.checkout, records)

    def assert_worktree_removed(self):
        self.assertEqual(self.git(self.checkout, 'worktree', 'list', '--porcelain').count('worktree '), 1)

    def test_invalid_incoming_record_fails_before_fetching_or_replacing_cache(self):
        invalid = deepcopy(self.record)
        invalid['last_good']['monthly_counts'][0] += 1
        with patch.object(b.publisher, 'latest_main') as fetch:
            with self.assertRaises(ValueError):
                b.flush(self.checkout, {invalid['repo']: invalid})
        fetch.assert_not_called()

    def test_corrupt_archive_fails_closed_and_removes_worktree(self):
        (self.actor / b.publisher.ARCHIVE_PATH).write_text('{broken archive')
        self.git(self.actor, 'add', '.')
        self.git(self.actor, 'commit', '-m', 'Corrupt archive fixture')
        self.git(self.actor, 'push', 'origin', 'main')
        before = self.git(self.origin, 'rev-parse', 'main')
        with self.assertRaises(ValueError):
            self.flush({self.record['repo']: self.record})
        self.assertEqual(self.git(self.origin, 'rev-parse', 'main'), before)
        self.assert_worktree_removed()

if __name__ == '__main__':
    unittest.main()
