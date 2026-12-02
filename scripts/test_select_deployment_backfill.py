"""Offline tests for the deployment-evidence job helper. Synthetic fixtures only."""
from datetime import date
import hashlib
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import select_deployment_backfill as job  # noqa: E402

SHA = "a" * 40
DAY = date(2026, 11, 2)


def pid(n):
    return hashlib.sha256(("https://example.org/open%d" % n).encode()).hexdigest()


def url(n):
    return "https://example.org/open%d" % n


def catalog(n=40, stars=lambda i: 1000 - i):
    return {"projects": [{"id": pid(i), "url": url(i), "name": "Open%d" % i,
                          "github": {"stars": stars(i)} if stars(i) is not None else None}
                         for i in range(n)]}


def art(ids):
    return {"artworks": {i: {"review_status": "approved"} for i in ids}}


def evidence(records=None):
    return {"schema_version": 1, "projects": records or {}}


def record(n, checked="2026-10-13", status="approved"):
    return {"project_url": url(n), "review_status": status, "checked_at": checked}


def outcomes(projects, run_id="r1", day="2026-11-02", **extra):
    return {"run_id": run_id, "date": day, "agent": "Kanzler (AI)", "source_sha": SHA, "pr": None,
            "notes": "", "projects": projects, **extra}


def apply(state, projects, cat, ev, **kw):
    return job.update_state(state, outcomes(projects, **kw), catalog=cat, evidence=ev)


def maintenance_state(cat, ev):
    """Reach maintenance legitimately: skip every uncovered project editorially, then switch."""
    ids = set(ev["projects"])
    skips = [{"id": p["id"], "project_url": p["url"], "outcome": "skipped", "reason": "no_schema_fit"}
             for p in cat["projects"] if p["id"] not in ids]
    state = job.empty_state()
    for start in range(0, max(len(skips), 1), 25):
        chunk = skips[start:start + 25]
        if chunk:
            state = apply(state, chunk, cat, ev, run_id="s%d" % start, day="2026-11-01")
    return apply(state, [], cat, ev, run_id="switch", day="2026-11-01",
                 set_mode={"mode": "maintenance", "reason": "full coverage"})


class StateTests(unittest.TestCase):
    def test_checked_in_initial_ledger_is_valid(self):
        path = Path(__file__).resolve().parents[1] / job.STATE_PATH
        self.assertEqual(job.validate_state(json.loads(path.read_text())), [])


if __name__ == "__main__":
    unittest.main()
