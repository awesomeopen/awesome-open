"""Offline tests. Run with python3 -m unittest discover -s scripts -p 'test_refresh.py'."""
import unittest

from refresh import detect_license, destination, sample


class ResearchSampleTests(unittest.TestCase):
    def test_source_lines_and_balanced_sample(self):
        md = """# Hardware
## Motion
- [Controller](https://github.com/team/control)
- [Controller 2](https://github.com/team/sim)
- [Duplicate](https://github.com/Team/Control.git)
## Firmware
| [Firmware](https://example.org/firmware) | Community description |
| [Name](#anchor) | Internal |
- [Untrusted](javascript:alert)
- [Not public](http://insecure.example.org)
"""
        result = sample(md, "owner/repo", 2)
        self.assertEqual([x["line"] for x in result["entries"]], [3, 7])
        self.assertEqual(result["entries"][-1]["section"], "Firmware")
        self.assertEqual(result["coverage"]["reasons"],
                         dict(destination=2, duplicate=1, sampleLimit=1))
        self.assertEqual(result["coverage"]["total"], 6)
        self.assertNotIn("Community description", str(result))

    def test_group_filter_and_legacy_links(self):
        md = """# Robotics
## Books
### C++
- [Title](https://example.org/book)
## Software
[**Gazebo**](http://gazebosim.org/)
~~~md
- [Sample](https://example.org/dummy)
~~~
<details><summary><strong>Drivers</strong></summary>
- [Driver](https://github.com/team/driver)
</details>
"""
        items = sample(md, "owner/list", 8)["entries"]
        self.assertEqual([i["name"] for i in items], ["Gazebo", "Driver"])
        self.assertEqual(items[0]["url"], "https://gazebosim.org/")
        self.assertEqual(items[1]["section"], "Drivers")

    def test_reject_unsafe_and_held_out_destinations(self):
        for url in ["file:///etc/hosts", "https://localhost", "https://127.0.0.1",
                    "https://a.example@b.example", "https://owner.internal/",
                    "https://example.org:8080/", "https://github.com/owner/project",
                    "https://github.com/ishandutta2007/Awesome-Robotics-Deployment"]:
            with self.subTest(url=url):
                self.assertIsNone(destination(url, "owner/project"))

    def test_license_is_explicit(self):
        self.assertEqual(detect_license("CC0 1.0 Universal"), "CC0-1.0")
        self.assertEqual(detect_license("Original text"), "Unknown")
        header = "Attribution 4.0 International\n"
        self.assertEqual(detect_license(header), "Unknown")
        deed = header + "=" * 700 + "\nCreative Commons Attribution 4.0 International Public License"
        self.assertEqual(detect_license(deed), "CC-BY-4.0")
