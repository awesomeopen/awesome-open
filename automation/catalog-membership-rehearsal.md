# Catalog membership rehearsal

`scripts/catalog_membership.py` implements an **inactive, offline first phase** of
[#544](https://github.com/awesomeopen/awesome-open/issues/544). It validates a
representation and dry transitions; it cannot activate the ceiling, merge a PR,
move a real record or publish Field Notes. Current inclusion and task scopes stay
unchanged. The [accepted rollout](../PRD/2026-12-05_Catalog-ceiling-and-field-notes.md)
remains the acceptance contract.

## Entry point

Use the existing offline `build_catalog.py` output, its exact source revision,
and a separately verified SHA-256 retention manifest (relative path → digest).
Keep rehearsal output outside curated data:

```sh
python3 scripts/catalog_membership.py snapshot --catalog tmp/catalog.json \
  --revision <full-source-commit> --retention tmp/retention.json > tmp/membership.json
```

The result contains `report` and `state`. Save the `state` object as the next
command's current input. A proposal has `base_digest` from the report and a
`changes` list. Each change contains `record`, `section`, `note`, `review` and
`replaces` (an outgoing canonical ID or null). `record` is the complete catalog
payload. Sections are `catalog`, `found`, `revisit`, `formerly_listed`.

```sh
python3 scripts/catalog_membership.py check --current tmp/current-state.json \
  --proposal tmp/proposal.json > tmp/result.json
```

Commands read input files and write only stdout. Tests provide complete synthetic
proposals. `review` records source URLs/full commit revisions where available,
checked date, editor, decision PR, reason and a named Revisit trigger. Structural
validation does not verify an official claim or prove owner approval. Public note
projections contain only name, official URL and brief note; Revisit names its
trigger, and Formerly listed retains the decision link and reviewed reason.
There is no network access, scheduler, enrichment or second research pass.

## Safeguards and remaining integration

Schema 1 snapshots grandfather every canonical ID and category membership,
including payloads and supplied retention fingerprints. The immutable record
payload keeps aliases, dates, artwork references and evidence separate from
membership. Existing record edits require their own identity/evidence repair.
Transitions retain departed records and append dry events with a null effective
publication revision. At capacity, both sides of a replacement share a decision;
overflow, partial replacements and stale state fail without mutating inputs.
A forward repair preserves intervening history instead of replaying an old file.
Grandfathered over-cap input is reported explicitly, never automatically pruned.

The stale-digest check is **not a merge lock**. Before activation, implement and
verify a supported serialized fresh-head check-and-merge path; an old green PR
reserves no slot. Two independently checked plans can both pass against the old
base. The tests reject the second against the updated state, but no GitHub
protection, publisher or admission gateway is installed by this phase. Current
checks have no `merge_group` trigger, and browser-base resolution assumes PR/push
payloads; merge-queue support would need separately reviewed integration.

Remaining consumers must be integrated before any real move:

| Consumer | Required follow-through |
| --- | --- |
| README/catalog builders and publisher | One active membership authority, fresh-head admission, accepted publication revision and rollback |
| Static records, Cabinet and WebMCP | Stable old URLs/IDs and dated historical resolution, never replacement redirects |
| Collection/enrichment selectors, HN archives and artwork | Active work eligibility separate from complete retained evidence; verify manifest completeness and actual retained bytes |
| Scoreboard, Observatory and count badges | Current membership denominators, preserved dated snapshots, Field Notes excluded |
| About/contributor entry points and hosted discovery | Minimal accessible Field Notes surface and verified owner-approved activation handoff |

No production membership file or placeholder public rows are introduced. The
optional form stays in #546. Existing strict budgets and validation remain in
force; local rehearsal success does not establish live rollout or retention on
another storage system.
