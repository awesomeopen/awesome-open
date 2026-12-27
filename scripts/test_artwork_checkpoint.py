"""Network-free recovery, interruption and generation-budget gates."""
from datetime import datetime, timezone
from pathlib import Path
import shutil
import tempfile
import unittest

import artwork_checkpoint as checkpoint


class CheckpointTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        self.staging = self.root / "staging"
        self.staging.mkdir()
        self.state = self.root / "state"
        self.plan = {"schema_version": 1, "batch_id": "art-20261108", "source_revision": "a" * 40,
                     "project_ids": ["1" * 64, "2" * 64]}
        self.now = datetime(2026, 11, 8, 12, tzinfo=timezone.utc)
        self.storage = {"provider": "test fixture", "destination": "private-folder",
                        "object_id": "object-1", "version": "1"}
        self.counter = 0

    def bundle(self, kind="probe", pid=None):
        self.counter += 1
        specs = []
        for role in sorted(checkpoint.ROLES[kind]):
            ids = [pid]
            for project_id in ids:
                name = f"{self.counter}/{role}-{project_id or 'batch'}.bin"
                target = self.staging / name
                target.parent.mkdir(parents=True, exist_ok=True)
                if role == "recovery_index":
                    target.write_bytes(checkpoint.encode(self.recovery_index()))
                elif role == "candidate":
                    target.write_bytes(checkpoint.encode({"candidate_revision": "c" * 40}))
                elif role == "reservation":
                    target.write_bytes(checkpoint.encode({"plan_sha256": checkpoint.validate_plan(self.plan), "project_id": pid}))
                elif role == "failure":
                    target.write_bytes(checkpoint.encode(self.quarantine_failure(pid) if kind == "quarantine" else self.failure(pid)))
                else:
                    target.write_bytes(f"Fixture for {role} {project_id}".encode())
                specs.append({"path": name, "role": role, "project_id": project_id})
        output = self.root / f"archive-{self.counter}.zip"
        result = checkpoint.create_archive(self.plan, kind, pid, specs, self.staging, output)
        return output, specs, result

    def receipt(self, kind="probe", pid=None, now=None, storage=None):
        archive, _, _ = self.bundle(kind, pid)
        restored = self.root / f"restored-{self.counter}.zip"
        # A local copy simulates retrieval only in this offline fixture.
        shutil.copyfile(archive, restored)
        receipt = checkpoint.verify_restore(archive, restored, storage or self.storage, now or self.now)
        name = f"probes/{self.counter}.json" if kind == "probe" else f"skips/{pid}.json" if kind == "skip" else f"quarantines/{pid}.json" if kind == "quarantine" else f"{pid}.json"
        checkpoint.write_new(self.state / "receipts" / name, receipt)
        return receipt

    def failure(self, pid):
        return {"schema_version": 1, "plan_sha256": checkpoint.validate_plan(self.plan),
                "project_id": pid, "scope": "project", "outcome": "no_output",
                "operation": "Generate fixture artwork", "reason": "Fixture project input rejected before output",
                "recorded_at": self.now.isoformat(), "retry": "future_batch_review"}

    def quarantine_failure(self, pid):
        return {**self.failure(pid), "outcome": "unknown_output", "retry": "blocked_pending_review",
                "request_state": "terminal_failure", "returned_artifacts": "none",
                "failure_class": "project_rejection"}

    def test_deterministic_bytes_and_no_overwrite(self):
        archive, specs, result = self.bundle()
        other = self.root / "deterministic.zip"
        again = checkpoint.create_archive(self.plan, "probe", None, list(reversed(specs)), self.staging, other)
        self.assertEqual(result, again)
        self.assertEqual(archive.read_bytes(), other.read_bytes())
        with self.assertRaisesRegex(ValueError, "already exists"):
            checkpoint.create_archive(self.plan, "probe", None, specs, self.staging, archive)

    def test_probe_required_and_reservation_stops_next_generation(self):
        with self.assertRaisesRegex(ValueError, "probe is required"):
            checkpoint.begin(self.plan, self.state, self.now)
        self.assertFalse((self.state / "started").exists())
        self.receipt()
        pid = checkpoint.begin(self.plan, self.state, self.now)
        self.assertEqual(pid, self.plan["project_ids"][0])
        with self.assertRaisesRegex(ValueError, "Recover outstanding"):
            checkpoint.begin(self.plan, self.state, self.now)
        self.receipt("generation", pid)
        pid2 = checkpoint.begin(self.plan, self.state, self.now)
        self.assertEqual(pid2, self.plan["project_ids"][1])
        self.receipt("generation", pid2)
        self.assertIsNone(checkpoint.next_project(self.plan, self.state, self.now))

    def test_twelve_attempt_pilot_requires_every_serial_restore(self):
        self.plan["project_ids"] = [f"{i:064x}" for i in range(1, 13)]
        self.receipt()
        for i, pid in enumerate(self.plan["project_ids"]):
            self.assertEqual(checkpoint.begin(self.plan, self.state, self.now), pid)
            with self.assertRaisesRegex(ValueError, "Recover outstanding"):
                checkpoint.begin(self.plan, self.state, self.now)
            # A verified project-local no-output skip still consumes one slot.
            self.receipt("skip" if i == 5 else "generation", pid)
        self.assertIsNone(checkpoint.next_project(self.plan, self.state, self.now))

    def test_same_local_file_cannot_count_as_restored(self):
        archive, _, _ = self.bundle()
        with self.assertRaisesRegex(ValueError, "separately retrieved"):
            checkpoint.verify_restore(archive, archive, self.storage, self.now)
        linked = self.root / "linked.zip"
        linked.hardlink_to(archive)
        with self.assertRaises(ValueError):
            checkpoint.verify_restore(archive, linked, self.storage, self.now)

    def test_path_traversal_symlink_and_empty_file(self):
        for value in ("../outside", "/tmp/outside", "x/../a", "x//a", "./a", "x\\a", "checkpoint.json"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                checkpoint.safe_path(value)
        (self.staging / "link").symlink_to(self.root)
        with self.assertRaisesRegex(ValueError, "Symlinks"):
            checkpoint.artifact_bytes(self.staging, "link/anything")
        (self.staging / "empty").touch()
        with self.assertRaises(ValueError):
            checkpoint.artifact_bytes(self.staging, "empty")

    def recovery_index(self):
        plan_hash = checkpoint.validate_plan(self.plan)
        return {"plan_sha256": plan_hash, "candidate_revision": "c" * 40, "images": {
            pid: {kind: {"schema_version": 1, "plan_sha256": plan_hash, "kind": kind,
                         "project_id": pid, "archive_sha256": "d" * 64,
                         "verified_at": self.now.isoformat(), "storage": self.storage}
                  for kind in ("generation", "finalization")}
            for pid in self.plan["project_ids"]}}

    def test_publication_index_and_small_per_image_finalization(self):
        archive, _, _ = self.bundle("finalization", "1" * 64)
        self.assertEqual(checkpoint.inspect_archive(archive)["kind"], "finalization")
        archive, _, result = self.bundle("publication")
        self.assertEqual(checkpoint.inspect_archive(archive)["kind"], "publication")
        missing = self.recovery_index()
        del missing["images"]["2" * 64]
        with self.assertRaisesRegex(ValueError, "every planned"):
            checkpoint.validate_recovery_index(missing, result["manifest"])
        wrong = self.recovery_index()
        wrong["images"]["1" * 64]["generation"]["plan_sha256"] = "f" * 64
        with self.assertRaisesRegex(ValueError, "another plan"):
            checkpoint.validate_recovery_index(wrong, result["manifest"])

    def test_candidate_binding_detects_stale_bytes_records_and_checksums(self):
        pid = "1" * 64
        candidate = self.root / "candidate"
        archives = self.root / "archives"
        archives.mkdir()
        paths = {"final": f"site/specimens/{pid}.webp", "cutout": f"site/specimens/cutouts/{pid}.webp"}
        payloads = {"final": b"final image fixture", "cutout": b"cutout image fixture"}
        lock = {paths[role]: {"bytes": len(data), "sha256": checkpoint.digest(data)} for role, data in payloads.items()}
        art_record = {"path": paths["final"][5:], "alt": "Fixture"}
        cutout_record = {"path": paths["cutout"][5:]}
        for role, path in paths.items():
            checkpoint.write_new_bytes(candidate / path, payloads[role])
        checkpoint.write_new(candidate / "data/specimen_art.json", {"artworks": {pid: art_record}})
        checkpoint.write_new(candidate / "site/specimens/cutouts.json", {"cutouts": {pid: cutout_record}})
        checkpoint.write_new(candidate / "brand/assets.lock.json", {"files": lock})
        payloads.update({"artwork_record": checkpoint.encode(art_record), "cutout_record": checkpoint.encode(cutout_record),
                         "checksums": checkpoint.encode(lock)})
        specs = []
        for role, data in payloads.items():
            name = f"finalization/{role}.bin"
            checkpoint.write_new_bytes(self.staging / name, data)
            specs.append({"path": name, "role": role, "project_id": pid})
        final_archive = self.root / "finalization.zip"
        checkpoint.create_archive(self.plan, "finalization", pid, specs, self.staging, final_archive)
        generation, _, _ = self.bundle("generation", pid)
        receipts = {}
        for kind, source in (("generation", generation), ("finalization", final_archive)):
            restored = archives / (checkpoint.digest(source.read_bytes()) + ".zip")
            shutil.copyfile(source, restored)
            receipts[kind] = checkpoint.verify_restore(source, restored, self.storage, self.now)
        skip, _, _ = self.bundle("skip", "2" * 64)
        restored_skip = archives / (checkpoint.digest(skip.read_bytes()) + ".zip")
        shutil.copyfile(skip, restored_skip)
        skip_receipt = checkpoint.verify_restore(skip, restored_skip, self.storage, self.now)
        index = {"plan_sha256": checkpoint.validate_plan(self.plan), "candidate_revision": "c" * 40,
                 "images": {pid: receipts}, "skips": {"2" * 64: skip_receipt}}
        result = checkpoint.verify_candidate(self.plan, index, candidate, archives)
        self.assertEqual((result["project_count"], result["skipped_count"]), (1, 1))
        target = candidate / paths["final"]
        before = target.read_bytes()
        target.write_bytes(b"changed final")
        with self.assertRaisesRegex(ValueError, "image differs"):
            checkpoint.verify_candidate(self.plan, index, candidate, archives)
        target.write_bytes(before)
        manifest = candidate / "data/specimen_art.json"
        before = manifest.read_bytes()
        manifest.write_bytes(checkpoint.encode({"artworks": {pid: {**art_record, "alt": "Changed"}}}))
        with self.assertRaisesRegex(ValueError, "records differ"):
            checkpoint.verify_candidate(self.plan, index, candidate, archives)
        manifest.write_bytes(before)
        lock[paths["final"]]["sha256"] = "e" * 64
        (candidate / "brand/assets.lock.json").write_bytes(checkpoint.encode({"files": lock}))
        with self.assertRaisesRegex(ValueError, "checksums differ"):
            checkpoint.verify_candidate(self.plan, index, candidate, archives)

if __name__ == "__main__":
    unittest.main()
