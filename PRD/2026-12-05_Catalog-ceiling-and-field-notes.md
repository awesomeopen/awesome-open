# PRD: A 667-project Catalog and Field Notes

- **Date:** 2026-12-05
- **Status:** Owner-approved editorial direction; rollout and implementation proposed.
- **Owner:** Project owner, with editorial decisions retained in reviewed PRs.
- **Baseline:** Main `1c4d27512928019b7832c752788a846ff691cb78`: 609 canonical
  projects, 634 category memberships, 553 approved Function summaries and 261
  approved specimen illustrations. Counts describe this revision, not a live counter.

## Decision and activation boundary

Keep the Catalog within **667 distinct projects**, “Neighbor of the Beast”.
667 is an editorial ceiling. Add a project only when its documented function
and collection fit justify a place; reaching 667 has no deadline. At capacity,
accept a newcomer only when a reviewed replacement improves the collection.
Otherwise keep the candidate outside the Catalog. Broad Open* discovery continues.

A separate public **Field Notes** list will retain verified candidates and
explain selected departures. It has three sections: **Found**, **Revisit** and
**Formerly listed**. Each entry shows a name, official link and brief note.

This PR records the direction and updates planning assumptions. It makes no
catalog moves, schema or code changes, public Field Notes page, collector changes
or hosted-task changes. The current [contribution workflow](../WORKFLOW.md) and
[task scopes](../automation/README.md) remain operational until the staged
handoff below is accepted and verified. Do not enforce a new write path or remove
records from this document alone. Detailed interface and storage choices below
are recommendations for implementation review, not claims about today's site.

## Why change the selection model

A finite collection gives editors a reason to explain what each project adds
for a visitor. Discovery can remain broad without making every verified name a
permanent enrichment obligation. Field Notes preserves useful findings without
expanding the illustrated Catalog or turning a source-access failure into an
editorial judgment.

At the baseline, 58 places remain below the ceiling. Cross-category rows count
once by the existing canonical identity. The available places may remain unused.
Existing entries are grandfathered pending individual review; there is no mass
pruning to reach a number, accelerate a launch or make room for speculative leads.

## Eligibility and editorial selection

Eligibility remains broad: an official source establishes a distinct software
identity, an Open-prefixed name (including documented expanded names) and its
function. Case, punctuation and spacing follow the current
[contribution rules](../CONTRIBUTING.md#scope). Hosted, proprietary, paid, small
and archived projects can qualify. An organization name alone is insufficient.

Selection adds a reasoned editorial review after identity and duplicate checks:

| Question | Evidence and judgment to record |
| --- | --- |
| Is this distinct software? | Official name/function, canonical identity, redirects and aliases; distinguish packaging, independent implementations, forks and successors. |
| What can a visitor use it for? | A concrete, explainable job supported by official documentation, with material limits stated. A niche job can be useful. |
| What does it add to this collection? | Explain the relevant category, use case or perspective and its relationship to already listed software. Several implementations of the same job can earn places. |
| Is the evidence sufficient for the decision? | Name the sources, checked date, revisions where available, uncertainties and any reason to revisit. |
| At capacity, why is this replacement better? | Name the outgoing identity and compare the visitor value and collection fit of both. Preserve the outgoing project's history and explain the move. |

No numeric quality score or automated ranking decides admission. Stars, recent
activity, license type and age are not thresholds. Popularity cannot substitute
for a useful job; inactivity alone cannot justify removal. A successful build
validates a proposal's structure, not its editorial merit.

The owner makes the final selection and replacement decisions. Assistants may
research and propose with sources; they must not infer acceptance from available
slots, a review status in an evidence file or the absence of an objection.
For subjective ties, retain the existing entry and record what evidence would
change the decision. Record disagreement and uncertainty in the review rather
than manufacturing consensus.

## Field Notes: proposed public surface

Recommend a static `/field-notes/` sibling page, linked from the Catalog’s
About pane and the contributor guide. Use the established
[sibling-page shell](../site/RETRO-SCRAPERISM.md#route-shell-for-sibling-pages-b42),
normal links, keyboard focus and a readable narrow layout. Alphabetical order
within each section avoids a second ranking system. Keep Catalog search and
counts scoped to Catalog membership; a clearly labeled link can lead readers to
Field Notes. A separate list search is optional, to be justified by actual size.

| Section | Entry note answers | Review path |
| --- | --- | --- |
| Found | What does this verified software do, and why is it recorded here? | An editor may propose Catalog selection after the full review. A finding promises neither promotion nor enrichment. |
| Revisit | Why is it outside the Catalog, and what specific evidence or change would warrant reconsideration? | Reconsider when that condition changes; avoid repeated unchanged requests or permanent automatic exclusions. |
| Formerly listed | Why and through which reviewed decision did it leave the Catalog? | Link the preserved record/decision through the brief note. Restoration needs a fresh editorial and capacity check. |

Only verified software belongs in this public list. Unresolved identity, an
unreadable source without retained evidence or a speculative name stays in the
existing research handoff. Temporarily unreachable sources do not move a Catalog
entry automatically. Explain editorial moves factually without inferring a
security, quality, licensing or maintenance verdict.

Public rows contain only name, official link and brief note, with necessary
source/decision links within the note. Do not add specimen illustrations,
Function backfills, generated metrics, HN charts or rankings to Field Notes.
Retained historical evidence may remain available through an old record's
clearly labeled history; that is separate from enriching a Field Notes row.

Publication remains moderated through reviewed Git PRs. Reuse current public
contribution channels initially; no anonymous submission service or new scheduled
moderator is required. Do not publish private URLs, credentials, archive locators
or unsupported accusations. Corrections can use the same contribution path.
The page explains who selects entries, the meaning of the three sections, the
667 ceiling and that a finding does not promise Catalog acceptance or a review date.

### Required effort bounds

Field Notes must be a by-product of one editorial pass during ordinary discovery.
Retain only useful verified findings; do not log every lead. Reuse that pass's
identity, sources and decision rather than starting another review to write a row.
Formerly listed entries reuse the already reviewed move reason and decision link.

Revisit requires a named evidence or change trigger in its note. Reconsideration
starts when someone supplies evidence addressing that trigger, or the change is
encountered during ordinary discovery. Do not create an independent recurring
curation queue, polling, link sweeps or enrichment work for Field Notes. Its list
size must not create a scheduled workload. Existing Catalog jobs keep their scopes.

### Optional Revisit form and declarative WebMCP

This is an optional design proposal, not a launch requirement or approved
implementation. A normal human-usable form could help a person or agent prepare
consistent evidence for manual reconsideration through the existing moderated
GitHub contribution path. Filing a report does not promote or publish a project.

Use one visible, accessible HTML form as the interface and parameter contract for
both manual and agent-assisted use. A person can complete it without an agent.
On a supported browser, an agent fills the same structured fields; the maintainer
keeps authorship, can edit every proposed value and controls the final click.
Both paths produce the same deterministic, copyable report shape below.

Open the form from the selected Revisit row. Preselect and display the immutable
canonical project identity and the current named revisit condition from that
row's reviewed data. Neither the person nor the model invents these values.
Treat them as fixed context, outside agent-fillable fields; bind the context to
its source revision and verify it again before rendering a report. A stale or
tampered identity/condition requires reloading or reviewer correction, not an
inferred replacement.

Ask for only a short **What changed** explanation and an **Official evidence URL**.
Render this required report format deterministically, identically for manual and
agent-assisted completion:

```text
Project: <canonical ID and official project URL from the selected row>
Revisit condition: <current reviewed condition from the selected row>
Context revision: <revision of that row>
What changed: <short explanation>
Official evidence: <public official HTTPS URL>
```

Validate required fields and safe public URL syntax before preparing the payload.
Reject incomplete reports; reject or refer to an existing report for known
duplicates, and decline unchanged reports that do not address the condition.
Duplicate and unchanged-evidence decisions belong to the existing moderated
review where they cannot be established locally; do not promise an automatic
cross-GitHub deduplication service. A reviewer separately verifies the official
source and claimed change. **Format validity is not evidence validity.**

Chrome's [declarative WebMCP form documentation](https://developer.chrome.com/docs/ai/webmcp/declarative-api)
(checked 2026-12-05) describes annotated HTML forms that agents can focus and
prefill, with manual submission by default and optional `toolautosubmit`.
If adopted, expose only the two editable fields for agent prefilling, retain
visible human review and an explicit human click, and omit `toolautosubmit`.
Do not infer support across browsers or origins from that documentation.

Following the current [submission plan](../site/SUBMISSIONS.md), choose a
prefilled GitHub issue draft only if that moderated route is verified at
implementation time; otherwise provide a copyable report and the current
contribution link. The person reviews and submits on GitHub. This optional form
must make no direct GitHub writes or publication, provision no backend or service,
and create no separate queue or issue consumer. The proposed URL intake service
in that plan remains separate and unimplemented.

Keep the ordinary form and copyable format usable without native WebMCP. If the
enhancement is implemented, verify native registration and prefilling on an
actually supported browser and origin; record the tested version and conditions.
Test cancellation, stale context and missing native support without submitting
anything automatically. Failure of the enhancement leaves the manual path usable.

#### Demo: evidence for a named revisit condition

Demonstrate the optional flow with the concrete condition **“needs self-hosting
docs”**, bound to a selected row and its revision. This is a demo scenario, not a
claim about an existing project's evidence or a deployed form.

1. Open the visible form from the row. On a supported browser, ask the agent to
   fill **What changed** and **Official evidence URL** from published official
   self-hosting documentation. Show the fixed project identity and condition
   alongside the proposed values. Use actual reviewed documentation in the demo;
   do not fabricate a URL or a claim that the condition has been met.
2. The maintainer visibly corrects the agent's URL to the relevant documentation
   page or section, then reviews the short explanation. No issue, PR or navigation
   occurs while filling or reviewing. The corrected values remain authoritative.
3. **Submit** renders the local copyable report and current contribution link.
   **Reset** clears proposed values and any result, cancels pending agent execution
   and performs no handoff. Repeat by filling the same form manually and compare
   the output shape. An external filing step remains a separate human action.

Today's Catalog contribution link opens CONTRIBUTING and the pull-request path.
The demo therefore ends at the local report and that link until an exact filing
route is verified; it creates neither an issue nor a second review queue.

The upstream [no-autosubmit fixture](https://github.com/web-platform-tests/wpt/blob/7901dcf61875fb2ace4a3cd4e3729c66fc9df06f/webmcp/declarative/executeTool-no-autosubmit.https.html)
(checked 2026-12-05) asserts waiting for a manual submit click and cancellation
of pending execution on reset. It supports this proposed interaction; reading
the fixture is not proof of behavior in the Catalog or any particular browser.
Verify the implemented demo on the supported browser/origin before presenting
those behaviors as working. Keep `toolautosubmit` absent.

### Future work: inspectable agent-assisted exploration

This solution makes agent work inspectable and reusable by users.

Explore the same visible form approach for searches, comparisons and local
previews. These ideas are optional future work, not launch requirements,
architecture decisions or authorization to build. Keep the Revisit form's manual
parity and Field Notes' one-pass discovery limits.

**Hypothetical comparison:** a person asks for two self-hosted video editors that
run offline. An agent sets the same visible filters a person would use. The
person can change one filter and rerun the comparison without prompting an
agent. Return only evidence-backed matches; show fewer than two when evidence
supports fewer, and identify unknown capabilities rather than inferring them.

For any later prototype:

- Make agent-filled fields visibly and accessibly identifiable, with editable
  values and Reset. Preserve ordinary labels, keyboard operation and the same
  manual controls so people can inspect, correct and reuse the work.
- Show one response to people and expose its equivalent structured content to
  agents: applied filters, results and links, supporting sources and unknowns.
  A rerun uses the values currently visible in the form.
- Keep fast local previews, read-only searches and dry runs free of side effects.
  Publishing, sending or persisting requires a separate explicit human action;
  a preview or agent-filled form must not silently perform it.
- Verify native WebMCP support on the actual browser/origin and retain the manual
  fallback described above. Verify data and evidence coverage for each proposed
  filter; current static data and evidence fields are not assumed to support
  these queries. A prototype should demonstrate manual/agent result parity,
  correction and rerun, accessible field state, Reset and the action boundary.

## Identity, storage and movement

Recommend a small curated Field Notes source plus an explicit membership/history
model shared by build consumers. The implementation PR must select exact paths,
schema version and validation rules after a consumer inventory. Do not overload
summary review statuses, URL-health outcomes or aliases to encode editorial
membership. Keep this planning PR free of placeholder data and schema files.

The model needs these concepts, regardless of its final serialization:

- Existing full URL-derived canonical ID, canonical URL, display name and verified
  alias/identity references. Canonical IDs must not depend on section or category.
- Current destination: Catalog or one Field Notes section; no accidental double
  membership. Intentional cross-category Catalog rows remain one project.
- Public brief note; separately retained source URLs/revisions, checked date,
  editor, decision PR and reason for the move or reconsideration.
- Membership events with the actual reviewed change and effective publication
  revision, previous destination and replacement relationship where applicable.
  Keep review time and observed software-event dates distinct.

Before the first move, choose and test a stable resolution strategy for the
existing `/records/<full-id>.html` records, hashes, aliases, downloads and inbound
links. Recommended behavior: the old record URL resolves to a concise historical
record stating “Formerly listed”, its decision and the current destination,
with retained evidence explicitly dated. Do not redirect an outgoing project to
an unrelated replacement. The exact rendering and retention mechanism require
implementation approval; the current builder does not promise this behavior.

Preserve original illustration artifacts, rights/provenance, reviewed summaries,
aliases and dated evidence under their existing retention contracts. A membership
move changes display and future work eligibility, not the historical facts or
canonical identity. Validate retention independently from public export size.
Do not delete assets, prune evidence, deindex URLs or invent a removal procedure
to pass a budget. Public historical output and any discoverability policy need
explicit review before migration.

A rename of the same software follows [project history](../site/PROJECT-HISTORY.md)
and [aliases](../site/PROJECT-ALIASES.md); a successor is a separate identity
unless evidence establishes continuity. An exact duplicate is an identity repair,
not an editorial replacement. A temporary outage follows
[URL health](../automation/canonical-url-health.md). These paths retain their own
evidence and review rules. No cached observations transfer between unrelated IDs.

## Admission, replacement and concurrency

Below 667, a qualified candidate may enter through an owner-reviewed catalog PR.
At 667, propose the incoming and outgoing decisions together with the membership
and preservation changes. If no defensible improvement is established, retain the
Catalog and use Found or Revisit where supported. Existing projects may move
only after individual review and after the preservation path is available.

At merge preparation, recompute the distinct canonical set from fresh main and
the complete proposed change: current count + genuinely new identities − complete
membership removals. Adding another category or a verified alias contributes zero.
Removing one of several category rows does not free a place. At capacity, validate
both sides atomically; a failed half must leave the prior collection intact.

A passing check against an older base cannot reserve a place. The implementation
must choose a supported merge-time serialization or equivalent fresh-head gate
and prove that two concurrent additions cannot exceed 667. Do not assume today's
serialized generated-file publisher serializes editorial merges. No branch-rule
or permission change is authorized by this PR.

Pending discovery PRs retain their researched evidence and review state. They
are not accepted slots and must not be automatically closed, converted or merged.
During shadow review, add an editorial recommendation without changing their
scope. At activation, the owner explicitly decides whether each pending proposal
continues, needs revision or should become Field Notes. Already merged entries
join the grandfathered baseline. Recount after every accepted change.

## Effects on existing systems

| Area and current contract | Later change to design and verify |
| --- | --- |
| [Discovery and enrichment](../automation/README.md), [shared selector](../automation/enrichment-batches.md) | Keep broad discovery. Route verified findings through editorial review; restrict new enrichment to accepted Catalog membership. Preserve reservations and prepared work, including owner-reviewed proposals. No schedule, batch-size or ownership change in this PR. |
| [Specimen artwork](../site/SPECIMEN-ART.md), [private archive](../automation/artwork-git-archive.md) | 261 illustrated leaves 348 gaps in the current 609 and 406 to a hypothetical fully illustrated 667. The lower ceiling reduces the earlier roughly 1,000-project scope but still needs measured archive/public capacity review. Preserve original restoration gates, unresolved holds, batch limits and the archive's 750 MB review threshold. No new artwork for Field Notes. |
| [HN evidence](../site/HN-PUBLISHED-EVIDENCE.md), [observation archive](../site/CHART-OBSERVATIONS.md) and star history | Separate current collection membership from retained dated evidence. Audit queues, identity rules, recovery and export consumers before moving any entry. Keep request limits, rollover compatibility and publication checks unchanged; older evidence must not be relabeled current. |
| [Scoreboard](../site/SCOREBOARD.md) | Future current rankings use active Catalog membership; preserve dated frozen snapshots and clarify their historical scope. Field Notes has no ranks. HN current-window qualification and original chart periods/scales remain intact. Membership change must not rewrite past winners. |
| [Observatory](../site/OBSERVATORY.md), README count and reports | Catalog denominator is unique active IDs. Show Field Notes separately if reported; exclude it from Catalog coverage. Distinguish actual count, ceiling, remaining places, missing enrichment and historical totals. Replacements can change coverage without changing count. |
| [Catalog web tools](../site/WEBMCP-CABINET.md), bundled WebMCPlet and static records | Inventory search, filters, comparison, selection, permalinks and saved/shared IDs. Tool responses must distinguish current membership and a former record without silently substituting another project. Field Notes is outside Catalog tool results by default; any new tool scope needs separate review. Standalone WebMCPlet development remains separate. |
| [Submission plan](../site/SUBMISSIONS.md) and [workflow](../WORKFLOW.md) | At rollout explain eligibility, selection and Field Notes outcomes through the same contributor entry point. Preserve review/publication boundaries. Do not imply the proposed URL intake service already exists. |

The ceiling does not bound evidence volume, archive history or per-image size.
Keep existing strict PR budgets and publisher severity; do not reduce capacity
limits just because the editorial maximum is lower. Preserve the 1,000-record
stress/capacity scenarios and remeasure real builds at the intended evidence mix.
The deferred personal/custom Scoreboard should be reconsidered on demonstrated
comparison needs and richer evidence within this ceiling, not a 1,000-entry trigger.

## Rollout and rollback

1. **Planning:** merge this PRD and clearly scoped documentation after owner review.
   Preserve current source, data, jobs and public behavior.
2. **Shadow review:** evaluate pending and new candidates against the questions
   above. Include a niche/archived or proprietary example, a duplicate/rename, an
   unclear identity and a hypothetical capacity replacement. Record reasons in
   ordinary reviews, with no automatic Catalog moves. Resolve editorial ambiguity
   with the owner; do not invent a launch quota or deadline.
3. **Implementation proposal:** inventory consumers and propose storage, public
   surface, stable resolution, retention and the concurrent-merge guard. Supply
   fixtures and migration/rollback tests. Review measured public and private storage
   implications; any permission or infrastructure requirement is separate approval.
4. **Dry migration:** derive membership from fresh main, compare every ID and
   category occurrence, preserve every existing record and prepared reservation,
   and test zero-move output plus a synthetic replacement. Grandfather all accepted
   entries; populate no mass rejection list. Obtain owner approval for real moves.
5. **Activation:** after merged implementation and tests, explicitly hand off and
   verify affected hosted prompts/scopes and contributor docs against the same
   contract version. Cadences and ownership stay unchanged. Record activation
   evidence in the rollout PR; a repository document alone cannot update a task.
6. **Pilot and verify:** publish a small owner-reviewed Field Notes set and, only
   when justified, an individually reviewed move. Verify the normal publisher,
   accepted source revision, public entry paths, counts and retained old URLs.
   Expand editorial use after the owner reviews those results.

If rollout fails, pause dependent membership changes, preserve queued research
and restore the last accepted membership through an ordinary reviewed commit.
Rebuild and verify through the normal publisher. Do not force-push, erase history,
regenerate accepted artwork or discard newly collected evidence. Rollback must
reconcile concurrent changes and preserve the 667 gate once activated; it cannot
blindly replay an old whole-file snapshot. The exact revert/forward-repair steps
and restoration checks are implementation deliverables before the first move.

## Acceptance tests for implementation

- Count unique IDs across categories; demonstrate 609/58 and 667/0 fixtures,
  duplicate rows, a zero-net replacement and two concurrent final-slot proposals.
  Reject overflow without partially publishing a move.
- A supported small, archived, hosted or proprietary project can pass selection;
  popularity alone cannot. Explain a useful niche, redundant packaging and an
  uncertain identity with distinct review outcomes.
- Verify Found, Revisit and Formerly listed rows contain only the minimal public
  fields. Promotion requires editorial acceptance; Revisit retains a concrete
  condition. Unsupported leads cannot leak into public verified findings.
- Trace a discovery pass: only selected useful verified findings get notes; no
  all-leads log or second research pass is created. Formerly listed reuses the
  reviewed move reason. A Revisit row without a named trigger fails validation.
  Repeating the same unchanged findings performs no new source requests or work;
  no Field Notes scheduler, polling, link sweep or enrichment queue is introduced.
- If the optional form is adopted, manual and agent-prefilled inputs produce the
  same required format and fixed row identity/condition. Exercise missing fields,
  unsafe URLs, stale/tampered context, known duplicates and unchanged evidence.
  Verify human review/click, no `toolautosubmit`, and the manual fallback. Verify
  native prefilling only on the recorded supported browser/origin. A valid report
  alone must cause no catalog write, promotion, publication or automated review.
- For the optional demo, use the same accessible form and parameter contract for
  manual and agent input. Show a human correction to the evidence URL surviving
  into the deterministic report. Assert no issue, PR or navigation before review;
  Submit produces only the local result/link, while Reset clears the result and
  cancels pending execution with no handoff. Verify keyboard use, visible focus,
  manual fallback and identical report shape; document native support actually tested.
- Show that all grandfathered IDs, aliases, evidence dates, provenance, existing
  artwork hashes and unrelated data survive migration, replacement and rollback.
  Exercise rename, successor, duplicate correction and temporary outage separately.
- Follow contributor → guidance → proposal and Catalog → Field Notes → official
  source on keyboard, phone and desktop, at `/awesome-open/` and preview root.
  Follow an old project URL, saved cabinet selection and tool lookup after a move.
  Missing history must fail validation rather than silently resolve elsewhere.
- Verify current Catalog counts, Observatory coverage, new-work selectors and
  Scoreboard eligibility exclude Field Notes; historical snapshots keep their
  dated membership and evidence. Test HN partial/failure, current versus retained
  windows, identity changes, chart dates/scale and no extra collection requests.
- Run full offline tests, README/catalog/site builds, strict budgets, applicable
  browser and exact-head CI checks. Verify accepted-revision publisher and Pages
  output before claiming rollout. Failure leaves current membership usable.

## Documentation audit and follow-up

Audited main above: AGENTS, contribution guide, authored/generated README entry
points, TODO, workflow, brand foundation/decisions, relevant PRDs, automation
inventory, enrichment, archive, HN, Observatory, Scoreboard and web-tool contracts.
The README's contribution link already reaches the guide; no catalog or generated
README edit is needed for this planning PR.

| Finding | Treatment in this PR |
| --- | --- |
| Current name-based inclusion in CONTRIBUTING, foundation and workflow | Retain operational rules; link the accepted direction and explicit activation boundary. |
| Roughly 1,000 as expected curated size in CONTRIBUTING and performance PRD | Replace the forward growth assumption with the new direction; retain model numbers and measured baselines. |
| Archive introduction assumes 900 remaining / 1,000 total | Identify the original planning baseline and link the revised scope; retain capacity thresholds and recovery procedure. |
| HN document mixes historical target/pruning language and capacity scenarios | Add an explicit historical-assumption note; preserve dated evidence and numerical scenarios. |
| TODO defers personal Scoreboard until 1,000 | Remove the obsolete count trigger; keep it deferred pending evidence and demonstrated need. |
| Historical decisions, URL-health estimates, API 1,000-hit limit, budget formulas | Preserve them. Partial changes to growth assumptions do not supersede whole evidence/design decisions. |

Open [#442](https://github.com/awesomeopen/awesome-open/pull/442) owns the publisher
validation paragraph in CONTRIBUTING; this PR leaves it untouched. Open #432
also concerns validation. Discovery #440/#446/#448, summaries #441, aliases #443
and evidence #445 retain their separate review scopes. This PR changes no pending
proposal and does not treat its implementation as merged.

## Shadow review — 2026-12-06

**Recommendation: all five pending candidates merit Catalog consideration below
capacity; one packaging-only lead does not add a software identity.** These are
assistant recommendations for owner review, not admissions or changes to the
current discovery rules. The owner authorized this shadow exercise only.

Checked main `03f915d44795e3593e94a3d3386edc992e1e1988` against this PRD at
`44d88ad92cbedc62446c447f2a1b639fc665e09c`. The curated source is unchanged from
the 609-project baseline. [#440](https://github.com/awesomeopen/awesome-open/pull/440)
(`bba121d`), [#446](https://github.com/awesomeopen/awesome-open/pull/446)
(`46a66f7`) and [#448](https://github.com/awesomeopen/awesome-open/pull/448)
(`6f419d8`) remain open drafts. Their rows and existing identity checks supplied
the starting point; the official source commits below were independently resolved
and their README text read. Catalog URLs and aliases showed no duplicate of these
five identities. No candidate software was installed or executed.

| Candidate and pinned official evidence | Shadow outcome and collection fit | Material limit |
| --- | --- | --- |
| [OpenJPEG](https://github.com/uclouvain/openjpeg/blob/8314119b067c0fc77834731168daaebd379fdb12/README.md) | **Recommend Catalog.** C JPEG 2000 codec and applications give image-software developers a concrete integration job. Existing [OpenJPH](https://github.com/aous72/OpenJPH/blob/27f647d8ef494a95cfa03669a7ef93821f59112d/README.md) explicitly targets HTJ2K/Part 15; that narrower implementation does not make OpenJPEG a duplicate. | README explicitly says unmaintained and API documentation needs refactoring. Retain those facts without converting maintenance into an exclusion rule. No comparative performance claim. |
| [OpenWitness](https://github.com/shvma/openwitness/blob/09e85775724e6ae07ebddc5ed3672f96821b2b13/README.md) | **Recommend Catalog.** Measuring declared MCP scenarios and verifying signed evidence gives release engineers a distinct job. Listed [OpenShell](https://github.com/NVIDIA/OpenShell/blob/bac974e944941f56fa0ab0fbfa39bac516c0c6b7/README.md) describes runtime sandbox/policy enforcement; admission evidence is a complementary function. | Its evidence covers the recorded scenario and observation window. Local demo/pilot claims are the author's, not our runtime verification or a general security endorsement. |
| [OpenSay](https://github.com/sky-jiangcheng/opensay/blob/c264f209dbc184cbc7f57ba319f8859e81b3a9bf/README.md) | **Recommend Catalog.** Text-first English/IELTS expression practice, model scoring and saved sessions offer learners a specific practice loop. Listed [OpenStudy](https://github.com/OpenStudy-dev/OpenStudy/blob/3cb98d3f1ced0d61ee0ddf1dc7a468281762b858/README.md) organizes courses and study material; it does not establish the same product identity or workflow. | Voice input is deferred in this pin. Do not describe it as a tested speech-recognition tutor or treat model scores as verified IELTS assessment. |
| [OpenIVM](https://github.com/openivm/openivm/blob/c88700e9e82adc16d17773b2493e49f38458aedc/README.md) | **Recommend Catalog.** DuckDB materialized-view pipelines and incremental refresh serve a focused data-engineering job. Listed [openLooKeng](https://github.com/openlookeng/hetu-core/blob/73989707b733c11c74147d9228a0600e16fe5193/README.md) describes federated SQL exploration across sources; sharing SQL does not make these interchangeable. | Supported operators and refresh strategies vary; some queries use full refresh. First-release production-workload uncertainty is explicit. No benchmark advantage adopted. |
| [OpenInvento](https://github.com/openinvento/openinvento/blob/62ce8fa695bf0012e0ef06c501f1c24389ac4b5e/README.md) | **Recommend Catalog.** Shared inventories, custom fields, attachments and QR/barcode support form an explainable item-management workflow. Listed [OpenBoxes](https://github.com/openboxes/openboxes/blob/65a4cf9a6694ad86e0fc6e94867eac9326e8f53f/README.md) documents general-purpose warehouse/supply-chain use as well as healthcare origins. The workflows can coexist; this is not a claim that OpenInvento is simpler or better. | Source-available terms do not disqualify it. Installation, usability and relative feature coverage were not tested. |
| [openjph-feedstock](https://github.com/conda-forge/openjph-feedstock/blob/b921eac2a212e17af9eb43a430ebc0507a3eadd1/README.md) | **Skip as a separate candidate.** This real packaging repository identifies aous72/OpenJPH as both home and development source and documents installing its package. It supplies another distribution route for the already listed identity. | This is an identity boundary, not a negative judgment of packaging work. No extra Catalog or Field Notes row is warranted from this evidence. |

**Hypothetical at capacity:** if there were 667 entries and OpenInvento were
proposed to replace OpenBoxes, keep OpenBoxes. The sources establish two useful
inventory workflows, but this pass does not establish that losing the incumbent's
warehouse/supply-chain coverage improves the collection. No trade is recommended.
A sufficient one-line **Found** outcome in that hypothetical would be:
“OpenInvento — self-hosted shared inventories with custom fields and barcode
support; recorded without a demonstrated replacement case.” This is an example
note, not a published row or a promise to revisit on a schedule.

**Effort and judgment:** roughly 10 minutes of source reading and editorial
comparison, excluding documentation checks and CI; an estimate, not a benchmark.
The bounded pass used five candidate READMEs, five nearby-record READMEs and one
packaging README. The same evidence supports each decision and the hypothetical
Found sentence. No second research pass, new queue or follow-up polling is needed.
The rules distinguish distinct useful software from packaging and preserve an
incumbent when improvement is unproven. This pre-screened sample does **not** show
that selection will reduce admissions below capacity: all five have defensible
jobs. No conditional Revisit was manufactured. Later changed evidence can enter
ordinary discovery; the owner still decides selection and any replacement.

Contribution by Junge (AI)
