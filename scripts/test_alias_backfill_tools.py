"""Offline fixtures for alias rotation, source discovery and stop boundaries."""
import base64
import hashlib
import json
import socket
import unittest
from unittest.mock import patch

import resolve_alias_source as source


def project(n):
    url = f'https://github.com/example/open{n}'
    return {'id': hashlib.sha256(url.encode()).hexdigest(), 'url': url, 'name': f'Open{n}'}


class SourceTests(unittest.TestCase):
    def fixture(self, name='TwilightDuck/OpenQuill', branch='develop', path='README', redirect=False):
        metadata = {'full_name': name, 'default_branch': branch, 'id': 1413392799}
        readme = {'path': path, 'encoding': 'base64',
                  'content': base64.b64encode(b'Open Quill, formerly Open Whisper and Wisper Flow.').decode(),
                  'html_url': f'https://github.com/{name}/blob/{branch}/{path}'}
        responses = [(200, {}, json.dumps(metadata).encode()), (200, {}, json.dumps(readme).encode())]
        if redirect:
            responses.insert(0, (301, {'Location': 'https://api.github.com/repositories/1413392799'}, b''))
        calls = []
        def fetch(url):
            calls.append(url)
            return responses.pop(0)
        return source.Reader(fetch, clock=lambda: '2026-11-18T00:00:00Z'), calls

    def test_loops_unsafe_and_bounded_redirects(self):
        for target, error in [('https://api.github.com/repos/a/b', 'redirect_loop'),
                              ('http://github.com/a/b', 'unsafe_target'),
                              ('https://127.0.0.1/a', 'unsafe_target'),
                              ('https://github.com.evil.test/a', 'unsafe_target'),
                              ('https://user:password@github.com/a', 'unsafe_target')]:
            result = source.resolve('https://github.com/a/b', source.Reader(lambda url: (302, {'Location': target}, b'')))
            self.assertEqual(result['error'], error)
        reader = source.Reader(lambda url: (302, {'Location': url + '/next'}, b''), max_redirects=2)
        self.assertEqual(source.resolve('https://github.com/a/b', reader)['error'], 'redirect_limit')
        self.assertEqual(len(reader.events), 3)

    def test_dns_private_address_denied(self):
        for address in ['127.0.0.1', '10.0.0.1', '169.254.169.254', '::1']:
            with patch('resolve_alias_source.socket.getaddrinfo', return_value=[(socket.AF_INET, socket.SOCK_STREAM, 6, '', (address, 443))]):
                with self.assertRaises(source.SourceFailure):
                    source.public_addresses('api.github.com')

if __name__ == '__main__':
    unittest.main()
