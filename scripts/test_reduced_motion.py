"""Visitors who ask for reduced motion must not get smooth scrolling."""

from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parent.parent


class ReducedMotionTests(unittest.TestCase):
    def test_reduced_motion_disables_smooth_scrolling(self):
        css = (ROOT / 'site/styles.css').read_text()
        reduced_motion = css.split('@media(prefers-reduced-motion:reduce)', 1)[1]
        html_rule = reduced_motion.split('html {', 1)[1].split('}', 1)[0]
        self.assertIn('scroll-behavior:auto', html_rule)


if __name__ == '__main__':
    unittest.main()
