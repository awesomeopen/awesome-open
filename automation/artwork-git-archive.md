# Private Git archive for artwork recovery

Use the existing private archive for irreplaceable generation evidence and compact
verification receipts. The [candidate procedure](artwork-candidates.md) and
[recovery gates](artwork-recovery.md) govern publication. The original
[750 MB policy and sizing history](https://github.com/awesomeopen/awesome-open/blob/02e015283f716f795c6780de236299fef8406eab/automation/artwork-git-archive.md)
remain historical evidence; the bounded capacity policy below replaces that threshold.

## Prerequisites

Reuse the owner-approved private `awesomeopen/awesome-open_bin` and retained
branch. Verify owner/name, repository ID, privacy, supported access, retention,
capacity and recovery on every resumed run. Do not create a QA archive, add
recurring CI uploads, change providers/settings/credentials or buy capacity.

Preserve existing Drive archives, versions, receipts and unresolved failures.
Do not retry denied Drive operations or switch transport to evade a denial.
A policy merge alone does not reverse an access decision. Check materially new
relevant evidence before any denied action is retried; reconcile uncertain
outcomes first. A Git permission failure stops dependent transfers and generation.

Raw generation originals, complete prompts, source captures, provenance, plans,
reservations, failure evidence and recovery locators belong in the private
archive. Never upload them as public recovery files, PR attachments, logs or CI
artifacts. Public artwork PRs retain only the reviewed publication scope and
manifest required by the specimen contract. A privacy or rights conflict in a
required manifest field blocks publication pending review; do not silently omit
or alter required provenance.

## Store once and restore independently

1. Preserve the original generation ZIP byte-for-byte, with its original plan,
   full prompt, consulted source bytes and actual tool/output provenance. Use
   content-addressed paths such as `archives/<archive-sha256>.zip`. Retain skip,
   quarantine, reservation and historical index bytes unchanged. Add new index
   versions under distinct paths; keep their predecessor hashes and all referenced
   objects. Use ordinary fast-forward commits and pushes; never rewrite retained
   history, force-push or delete the only recoverable copy.
2. Record the remote repository identity, retained branch, full immutable commit,
   archive path, byte count and SHA-256 in the private handoff. The branch keeps
   the commit reachable; restore from the recorded commit, not a moving tip.
   For `artwork_checkpoint.py` storage fields use `provider: "github-git"`,
   `destination` as the verified repository identity, `object_id` as the exact
   path and `version` as the full commit. Never put credentials in these fields.
3. Fetch from that remote into a new independent repository with no local clone
   source, reference repository, alternates, shared object store or reused cache.
   Verify the fetched commit and repository identity. Materialize actual ZIP and
   evidence bytes; a push response, local copy, Git object name or LFS pointer
   is insufficient. Check the ZIP byte count and SHA-256, then run the existing
   `verify-restore` against the preserved original. It validates member hashes,
   plan, project and artifact roles. Fail closed on missing or mismatched bytes.
4. Append the resulting receipt and updated run index in the private archive,
   push and independently restore that checkpoint too. Compare exact index and
   receipt bytes/hashes; record its commit, paths and hashes outside the disposable
   computer in the private handoff. An index references the earlier immutable
   archive commit; its own commit is recorded by this later receipt/handoff to
   avoid self-reference. A fresh executor must be able to recover the plan,
   complete index chain and referenced archives from those locators alone.
5. Before new generation, round-trip the existing small probe by the same route.
   Renew it after executor restart, destination/credential change or 24 hours.
   Keep `begin`, one in-flight reservation, per-image restore and durable index
   completion before the next image. Skips and quarantine retain their exact
   evidence and retry restrictions. A publication batch may select up to 40 IDs;
   generation durability cannot be postponed until all 40 are complete.

The existing helpers remain offline byte validators; operators must establish
remote identity, privacy and genuine independent retrieval. Test fixtures using
local copies do not establish remote recovery. Where an old receipt names Drive,
keep it intact and append a Git restore receipt and migration mapping in the new
index. Check any selected receipt against its actual restored archive and original
plan. Retain the full prior index, outstanding reservations, skips and holds.

## Bounded capacity plan

Keep ordinary Git, the helper's **32 MiB per-archive** limit and **128 MiB of new
uncompressed Git objects per push**, including indices. Split larger transfers
into ordinary incremental commits. Measure ZIP payload, compressed Git storage,
working copies, transfer/clone duration, quotas and free bytes/inodes separately.
Recalculate projected peak at generation, restore, candidate and validation
boundaries; preserve the installed **5 GiB reserve**. A capacity or access failure
stops dependent work; another lane or reduced reserve is not a remedy.

Pause expansion before either retained ZIP payload or compressed Git storage
reaches **1,500,000,000 bytes**, or earlier if projected work crosses it. Obtain an
owner-reviewed capacity decision before proceeding. Measure after every batch;
at **750 MB and 1 GB**, review growth, history overhead and independent restore
time against the remaining workload. No automatic repository splitting, LFS,
history rewriting, pruning, paid storage or plan change.

Sizing basis: at 355/641 illustrated projects, #576 reported 318,961,322 ZIP bytes
and 293,550,648 working Git bytes. Nine images added 22,548,848 ZIP bytes
(about 2.505 MB each), plus about 3.7 MB public assets. Linear ZIP projection is
about **1.04 GB** for 286 remaining projects, **1.10 GB** for 312 through the
accepted 667 direction. The 1.5 GB review gate leaves measured overhead room;
it is not a throughput, compression or capacity guarantee. Candidate copies,
receipts and Git history can change the growth rate. The editorial ceiling is
not an activated discovery filter.

GitHub recommends repositories [ideally below 1 GB and strongly below 5 GB](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github).
Its [repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits)
recommend 10 GB compressed on-disk storage and list enforced 100 MB objects and
2 GB pushes; large-file guidance expresses the file bound as 100 MiB. Our limits
remain lower. These provider limits are distinct from this policy review gate
and do not guarantee account storage or transfer performance (checked 2026-12-31).

## Successful QA retention and cleanup

This section becomes effective on policy merge independently of the parallel
pilot. Keep raw originals, prompts, source/provenance, plans, reservations,
skips/quarantine, independent restore receipts, exact final publication candidate
and compact verification/publication receipts in the existing private archive.
Preserve historical archives, unique owner material, unfinished work and actionable
failure diagnostics until resolved; keep resolution receipts thereafter.

Successful reproducible local builds, previews, browser screenshots and routine
logs need no permanent QA archive. Before cleanup, independently retain and verify
a compact receipt: exact source/candidate/head, commands and results, image and
candidate hashes, CI/run links and publisher/live references where applicable.
Required archival evidence and exact remote candidate retrieval remain mandatory.
Do not remove the only evidence of an unresolved failure or pending publication.

Inventory the exact generated-only paths and hashes; verify the clean pinned
source, build recipe, successful QA and absence of active consumers. Register
that inventory with the installed cleanup mechanism and release only verified
reproducible bytes after evidence handoff. Recheck capacity at each stage. The
published #555 Scoreboard preview (260,513,792 bytes) is a candidate for this
inspection after merge, not an instruction to delete it without verification.

Reuse one clean authoring checkout and private writer. Retire completed disposable
worktrees through ordinary Git removal only after exact durable Git refs and
unique ignored evidence are independently protected. Never force removal, delete
branches, prune history or use authoring caches for mandatory fresh independent
archive restores and remote candidate retrieval.

## Verified OpenOCD pilot

[OpenOCD #373](https://github.com/awesomeopen/awesome-open/pull/373) and
[OpenUtau #379](https://github.com/awesomeopen/awesome-open/pull/379) verified
independent archive/index/candidate retrieval and normal publication with matching
served hashes. Preserve their [dated receipts and revision/run references](https://github.com/awesomeopen/awesome-open/blob/02e015283f716f795c6780de236299fef8406eab/automation/artwork-git-archive.md#verified-openocd-pilot).
Every resumed batch still needs fresh access, capacity and recovery checks;
historical success does not reverse any later denial.

Contribution by Junge (AI)
