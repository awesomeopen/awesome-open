from pathlib import Path
import tempfile
import unittest

import qr


def reference_penalty(modules):
    """The original list-based ISO/IEC 18004 penalty, kept to check the fast path."""
    size, score = len(modules), 0
    lines = modules + [list(col) for col in zip(*modules)]
    finder = ([True, False, True, True, True, False, True, False, False, False, False],
              [False, False, False, False, True, False, True, True, True, False, True])
    for line in lines:
        run, prev = 0, None
        for value in line + [None]:
            if value == prev:
                run += 1
            else:
                if run >= 5:
                    score += run - 2
                run, prev = 1, value
        for i in range(size - 10):
            if line[i:i + 11] in finder:
                score += 40
    for y in range(size - 1):
        for x in range(size - 1):
            if modules[y][x] == modules[y][x + 1] == modules[y + 1][x] == modules[y + 1][x + 1]:
                score += 3
    dark = sum(map(sum, modules))
    total = size * size
    score += max(0, (abs(dark * 20 - total * 10) + total - 1) // total - 1) * 10
    return score


class QRTests(unittest.TestCase):
    def test_cached_templates_are_not_mutated_between_codes(self):
        first = qr.encode('https://example.org/a')
        qr.encode('https://example.org/b')
        self.assertEqual(qr.encode('https://example.org/a'), first)


class QRCacheTests(unittest.TestCase):
    PROJECTS = [{'id': c * 64, 'name': 'Project ' + c} for c in 'ab']

    def test_cache_returns_the_encoded_svgs_and_drops_unused_entries(self):
        from build_site import qr_codes
        expected = qr_codes(self.PROJECTS)
        with tempfile.TemporaryDirectory() as cache:
            stale = Path(cache) / ('0' * 64 + '.svg')
            stale.write_text('obsolete')
            self.assertEqual(qr_codes(self.PROJECTS, cache), expected)
            self.assertFalse(stale.exists())
            self.assertEqual(len(list(Path(cache).glob('*.svg'))), 2)
            for entry in Path(cache).glob('*.svg'):
                entry.write_text('cached')
            self.assertEqual(set(qr_codes(self.PROJECTS, cache).values()), {'cached'})
            self.assertEqual(qr_codes(self.PROJECTS[:1], cache), {k: 'cached' for k in list(expected)[:1]})
            self.assertEqual(len(list(Path(cache).glob('*.svg'))), 1)


if __name__ == '__main__':
    unittest.main()
