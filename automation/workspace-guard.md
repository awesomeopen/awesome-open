# Portable workspace guard

`scripts/workspace_guard.py` is an opt-in interface for
[#594](https://github.com/awesomeopen/awesome-open/issues/594). It checks admission,
supervises a cooperating command and reports registered output integrity. Execution
requires Linux task visibility; admission/inventory use POSIX locks. Existing
installed guards, cleanup procedures and hosted jobs remain authoritative until
an owner-reviewed runner handoff. This helper has no deletion operation.

## Configuration and entry points

Provide one local JSON configuration with `schema_version: 1`, nonempty `lane`,
`job`, `phase`, and absolute existing `workspace`, `control`, `scratch` paths on
one filesystem. `lock` is the stable shared lane-lock file, outside scratch.
Control and scratch must be distinct; control cannot be inside scratch. Every
cooperating job on that filesystem must use the same lock. Do not create a new
lock to avoid contention. Source checkouts and recovery files stay outside scratch.

Explicit `minimum_peak_bytes` and `inode_floor` preserve the installed phase's
limits. `forecast` contains nonnegative integer `peak_bytes`, `peak_inodes`,
`retained_bytes` and `contingency_bytes`. Forecast simultaneous new output and
staging; existing occupied bytes are already reflected in free space. Admission
requires 5 GiB plus the greater of minimum/forecast peak, retained staging and
contingency. Required free inodes are the greater of the explicit floor and
forecast inodes plus 10,000. No smaller forecast may relabel a larger phase.

| Existing site profile | Minimum peak | Admission inode floor |
| --- | ---: | ---: |
| Lane A | 2 GiB | 30,000 |
| Lane B | 2 GiB | 100,000 |

Other phases need their measured forecast and existing limits; A's catalog phase
uses 128 MiB and 10,100 inodes. Synthetic test settings authorize only fixtures.
There are no implicit lane defaults or automatic installation/config migration.

```sh
python3 scripts/workspace_guard.py --config local-guard.json check
python3 scripts/workspace_guard.py --config local-guard.json run -- python3 task.py
python3 scripts/workspace_guard.py --config local-guard.json --manifest output.json inspect
python3 scripts/workspace_guard.py --config local-guard.json --receipt resolved.json reconcile
```

`check` reports capacity only; `run` repeats admission under the lock and requires
empty scratch. During execution it measures scratch plus the command log, enforces
a per-file bound, and retains 5 GiB/10,000 free inodes. Sampling can briefly
overshoot; unrelated writers remain outside this cooperative guard. Commands must
keep descendants in their process group and write generated output only in scratch.

A supervisor inherits the lock and watches the controller pipe. Controller death
terminates the child group before releasing the lock. Execution requires Linux
`/proc` task visibility and `waitid(WNOWAIT)`: the unreaped leader pins the group
identity until signaling and quiescence checks finish. Only then does the guard
reap the leader, recheck output/reserves and hash the final inventory. Unverified
quiescence fails closed; zombie tasks count as stopped, not live writers. Command
failure, reserve failure or interruption retains output and blocks another run. Reports and logs
remain under `control/reports/`; `active.json` identifies the current report.
Malformed/missing active state fails closed. Successful output also remains until
an existing approved handoff/release procedure empties scratch.

`reconcile` requires a receipt containing the exact `report_sha256`, current
`inventory` from `files(scratch)`, `processes_stopped: true`, an `operator` and
`resolution`. It preserves the original report and creates a linked acknowledgment.
The operator must verify stopped processes and resolve retained evidence first;
an acknowledgment never deletes output or grants a retry around denial. If the
supervisor or machine also crashes, inspect surviving processes and recovery
before reconciliation. This is a cooperating-process guard, not a sandbox.

## Report-only inventory and rollout

A manifest identifies schema 1, exact `lane`, `job`, `phase` and nonoverlapping
`targets` beneath scratch. Each target supplies `path`, `kind: reproducible-output`,
`files` from `files(path)`, exact `source_sha`, `command`, `recovery_reference`,
`consumer_evidence`, `receipt`, `receipt_sha256`, and `protected` path/hash pairs.
The receipt must record `success: true`, the same source/command and
`inventory_sha256` from `fingerprint(files)`. Receipt and protected files must be
regular workspace files outside every target. Missing, changed, linked, incomplete
or ambiguous evidence refuses the report. Inspection works even below admission
capacity and always returns `delete_authorized: false`.

Inventory agreement checks local bytes and declarations. Independent durable
recovery, current consumers, Git scope and successful QA still require verification
under the existing retention contracts. Unique originals, owner/unpublished work,
failed diagnostics and Git evidence remain protected. Historical or nonreproducible
removals need exact separate approval. Worktrees are not inferred disposable.

The comparison used the transferred B candidate with SHA-256
`2357795269b0ec1a81c7cd5405f7c2796af5e9e8a503174c0011a2fc511c3809` and A's
installed guard. It found B's preflight-only supervision and parent-death lock gap;
the process fixtures here cover both. Before replacing either installed guard,
repeat equivalent fixtures on that intended runner, verify its shared lock,
phase paths/limits, recovery evidence and actual saved-job entry point. Cleanup
application and unattended adoption remain separate reviewed work.
