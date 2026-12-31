# Preserve originals once, verify final files by batch

The [#332 procedure](https://github.com/awesomeopen/awesome-open/pull/332)
replaces legacy finalization/publication archives and subset-plan re-packaging.
Preserve historical archives. The [private archive](artwork-git-archive.md) and
[recovery contract](artwork-recovery.md) retain their probe, serial reservation,
original restore, failure/skip/quarantine, durable-index and access gates.

Archive each original, prompt, source and provenance once with its restore
receipt. Validate final assets/metadata locally and through an independently
retrieved exact Git candidate; corrections repeat validation and Git verification.

## Select a publication batch

Keep the generation plan unchanged. `artwork_candidate.py select` records an
ordered subset, deferred IDs, scope-change reason and predecessor index hash.
Retain the full index chain, archives, receipts and reservations. Deferred IDs
keep their original pending/generated/skipped/quarantined state; deferral grants
no generation or retry permission.

Select only IDs with matching generation receipts and restored archives; skips
and quarantines cannot qualify. Retain deferred reservations and unresolved
history. Independently restore the selected batch's private index before asset
upload, recording its identity/version/hash. Subsets reuse original archives;
new generation retains the serial gate and original plan.

## Validate and retain the candidate

1. Restore selected originals by receipt identity and archive hash. Inspect every
   archive member with the legacy helper. Compare prompts and source provenance;
   inspect actual pixels and record truthful source, rights, safety and technical
   review under the [specimen contract](../site/SPECIMEN-ART.md).
2. Produce WebP/cut-outs deterministically, recording versions/options in the
   private index. Preserve existing assets, records and mixed-version headers.
   Reuse matching outputs; reproduce missing outputs without regenerating originals.
3. Commit only the selected two assets per project, their additions in the two
   manifests and incremental asset-lock entries. Run the full offline suite,
   builds, preview/browser and brand checks. Use `candidate` below on the clean
   committed checkout. It checks exact scope, existing-record preservation,
   original receipts, prompt equality and final hashes. Existing artwork schema
   and browser checks remain responsible for formats, provenance and display.
4. Push one ordinary batch branch and open its scoped artwork draft PR. Independently
   fetch that remote branch into a fresh checkout, verify its head, and run
   `candidate` there with the same recovered inputs. Compare the two output files
   byte-for-byte. Preserve the remote repository, branch, PR, full commit and
   candidate report in the durable batch index. Restore the index after this
   batch checkpoint. A local commit or successful push response alone is insufficient.
5. Corrections require affected local checks, ordinary commit/push, independent
   fetch and exact-head validation. The durable branch/PR locator recovers later
   heads without re-archiving every correction. Never reuse older reports; retain
   the remote branch until merge and merged history thereafter. Verify replacement
   durability before removing the sole remote candidate.
6. Follow all current main/overlap checks, exact-head CI, PR protection and Pages
   verification requirements. Only valid new-artwork-only PRs have standing
   publication authorization. Policy/code PRs remain subject to owner review.

Before remote verification completes, recover originals and reproduce missing
outputs; failed remote verification holds publication and preserves local output.
External reads and truthful reviews remain operator responsibilities. Access
failures and uncertain outcomes retain the recovery contract's stop rules.

```sh
python3 scripts/artwork_candidate.py select --plan tmp/art/plan.json \
  --history tmp/art/prior-index.json --project-id FULL_PROJECT_ID \
  --reason 'Owner-requested one-image pilot; remaining IDs deferred' \
  --output tmp/art/selection.json
# receipts.json maps exactly the selected IDs to their original generation receipts.
# archives/ contains independently restored <archive-sha256>.zip files.
python3 scripts/artwork_candidate.py candidate --selection tmp/art/selection.json \
  --history tmp/art/prior-index.json --receipts tmp/art/receipts.json \
  --archives tmp/art/archives --root . --base FULL_BASE_COMMIT \
  --output tmp/art/candidate.json
```

Outputs are immutable: a retry uses a new report path or compares an existing
report. Both commands are network-free and make no generation calls. Plan,
receipts, private source captures and recovery references stay outside the public
catalog Git repository. Private archive access and transfers follow the archive contract.

## Bounded generation queue — pending activation

The current serial procedure stays active until a reviewed helper change, runner
feasibility checks and a measured pilot pass. This policy alone changes no hosted
prompt or schedule. Successful-QA cleanup follows the independently effective
[retention rule](artwork-git-archive.md#successful-qa-retention-and-cleanup).

Proposed operation: reserve at most **40 distinct canonical attempts** in one
queue, with no duplicate generation or replacement of accepted artwork. Drain or
reconcile that queue before another campaign. Select roughly **20–40 recovered,
validated originals** for publication, allowing smaller tails, skips and holds;
keep one publication batch in flight. Generate and independently preserve originals
before heavyweight batch checks; all per-image identity, source, pixel, technical,
provenance, rights and safety reviews and full publication checks still apply.

Use up to four actual built-in generation workers only after verifying tool,
quota and parallel capacity. Give each disjoint reservations and at most one
outstanding generated image until its original is independently durable. One
coordinator serializes private writes and index updates. Keep fresh probes,
exact remote restores and receipt hashes; workers do not each clone the repo.
Denial, moderation/quarantine and uncertain outcomes retain their stop/reconciliation
rules, with no automatic retry or paid fallback.

Implementation prerequisite: `artwork_checkpoint.py next_project/begin` currently
reject outstanding markers and gaps in plan order; `artwork_candidate.py select`
preserves plan order. A separate backwards-compatible helper draft must add
bounded atomic worker reservations and per-worker receipt completion, serialize
index updates, and retain legacy plan/receipt validation and ordered publication
selection. Test concurrent duplicate claims, crash/resume, stale probes, mismatched
restores, skip/quarantine conflicts and global access stops through the actual CLI.
Do not bypass current markers or simulate concurrency with independent plans.

After helper review and real runner verification, pilot four workers (or fewer
actually available), then about 20 originals, then 40 only after successful
validated publication at each stage. Verify the normal publisher and live bytes.
For capacity/recovery failure, pause expansion, reconcile in-flight work and return
to six. Record attempts/restores/publications, elapsed time, archive growth and
slowest browser shard against its limit. No parallel-speed or 50-minute guarantee.
Update the hosted prompt only after merged contracts, verified helpers and owner
authority; repository edits do not register tasks.
