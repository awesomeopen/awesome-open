# Awesome List Builder

**Product requirements · 16 December 2026 · Draft for review**

A domain expert brings a publishing idea, a few trusted projects and a point of view. The Builder helps them research the field, make editorial decisions and publish a WebMCP-enabled Awesome List under their own name. The finished site must be useful to a reader, a visiting agent and the person maintaining its next edition.

**The demonstration is about forms.** The opening screen should make a founder think, “I’d rather do my taxes.” A few minutes later, the same fields should be full of work worth reviewing. The founder catches something the agent missed, fixes it directly and watches that decision carry through to the published site. The desired reaction is “This is fun. I get to spend my time on the parts I care about.”

## 1. The founder and the publication

A new digital agency specializes in industrial robotics. Its founder wants engineers to remember the agency as a useful source of integration knowledge. A well-maintained guide could attract prospective clients, start relationships with developers and give the agency a reason to keep sharing what it learns. We can measure whether the founder creates a publication they are willing to put their name on. Leads and search visibility are longer-term hypotheses.

Use this brief for the first walkthrough.

> I’m starting a digital agency specializing in industrial robotics. I want to publish an Awesome List for engineers integrating robots into manufacturing environments. I already know ROS 2, MoveIt, Gazebo and OpenCV should be included. Research existing Awesome Lists in this space, identify what’s missing from them, and help me create something distinctive. I want to publish it under my agency’s name and make it searchable by AI agents.

The founder knows why the list should exist. They need help answering four questions.

- Who already covers the field, and where would another list help?
- Which projects, categories and sources merit inclusion? What should we omit, and why?
- How do we turn those decisions into a coherent, attributable publication that can accept corrections?
- How do we enable WebMCP, deploy the site and update it next month?

The first deliverable is **Awesome Robotics Integration**. The title, example sections and positioning are editable proposals. Research must establish any claimed gap before the site presents it as fact.

## 2. Product responsibilities

| Product | What a visitor can accomplish | Role in the demonstration |
| --- | --- | --- |
| [WebMCPlet](https://github.com/JumperMCP/webmcplet) | Browse sections, find entries and retrieve details from one list | Structured discovery on each published site |
| [Awesome Open*](https://awesomeopen.github.io/awesome-open/) | Inspect evidence and arrange an ordered comparison in the [Cabinet](../site/WEBMCP-CABINET.md) | A person and agent operate one interactive catalog |
| Awesome List Builder | Research across lists, edit a collection and publish an edition | A person and agent complete the same visible forms |

Jumper Publisher is a potential deployment service beneath the Builder. The Builder owns the editorial draft. WebMCPlet serves the approved public records. A hosting integration owns the delivery of a particular revision to a particular destination.

This PRD proposes a separate application. It authorizes planning only. The existing Catalog, Cabinet, Composio showcase and WebMCPlet runtime have their own release decisions.

## 3. Five stages, one editable workspace

| Stage | Agent work | Founder decision | Interface and result |
| --- | --- | --- | --- |
| Discover | Interpret the brief, find related lists and outline overlap | Choose audience, boundaries and a reason to publish | Imperative discovery and a declarative publication brief |
| Research | Trace candidates to source rows, find duplicates and gather official evidence | Select useful sources, set eligibility and reject irrelevant suggestions | Read tools and a source review form with coverage |
| Compose | Propose sections, organize seeds and draft entries | Rename, merge, reorder, add personal recommendations and approve batches | Declarative structure and entry forms with a live preview |
| Refine | Flag unresolved claims, inconsistent wording, broken destinations and attribution gaps | Resolve exceptions and check what readers and agents will see | Evidence tools, editable corrections and a local rehearsal |
| Publish | Prepare files, propose settings and validate the selected destination | Choose where to publish and approve the exact edition | A declarative settings form followed by a separate human publishing action |

A founder can enter at any stage, go back, save a draft, reopen it and finish without an agent. The application shows the consequences of upstream edits. Changing an exclusion rule marks affected entries for review and preserves accepted work elsewhere.

### The first five minutes

1. Open a blank workspace. Show the real publication brief and the remaining editorial forms, with their empty records and required decisions. Use sensible defaults and ordinary keyboard navigation. The amount of genuine work should be obvious without adding artificial friction.
2. Give the brief to a connected browser agent. Show the seed projects appear, then the first source comparison. Distinguish the founder’s instructions from suggestions the agent inferred. Leave the agency name and domain blank until supplied.
3. Surface one consequential editorial choice early. For example, two sources may overlap heavily in simulation while offering little deployment guidance. Let the founder inspect the supporting rows and decide whether to emphasize deployment. If research yields different evidence, show the actual finding.
4. The founder merges two categories, edits a description and excludes a project. Ask the agent to continue. It must read the latest visible state, preserve the edits and explain any unresolved conflict beside the affected field.
5. Preview the result as a reader. Open the search panel and inspect what an agent would retrieve. The founder should already have a coherent draft worth keeping, even if publication happens later.

## 4. The five forms

### A. Publication brief

| Field | Illustrative first draft | Decision rule |
| --- | --- | --- |
| Name and publisher | Awesome Robotics Integration · agency name pending | Founder confirms public identity and ownership |
| Audience and purpose | Engineers integrating robots on manufacturing lines | Use this to evaluate relevance and write the introduction |
| Scope and exclusions | Industrial integration, excluding consumer toys and classroom-only examples | Record exceptions and the founder’s reasons |
| Eligibility | Suggest OSI-approved software with setup instructions | Require explicit adoption of the policy. Label uncertain evidence |
| Seed projects | ROS 2, MoveIt, Gazebo, OpenCV | Retain all four through review. Resolve ambiguous identities with the founder |
| Review cadence | Monthly | Record a preference. Scheduling requires a separate decision |

### B. Source review

Show a row for each discovered list with owner, source URL, revision or retrieval date, topic, relevant sections, overlap with seeds, distinctive candidates, maintenance evidence, license and import coverage. Show a concise reason to inspect the source and a link to the original. Let the founder include it for research, exclude it, cite it in the introduction, borrow a structural idea or flag a gap for follow-up.

Count distinct projects after deduplication. Let the founder inspect the underlying matches. A coverage statement must name the searched collection and its limits. A missing match across 30 sources can support a claim about that sample. It cannot establish a gap across the entire field.

### C. Structure editor

Start with an editable outline and counts. A plausible proposal includes middleware and communication, motion planning, simulation, digital twins, computer vision, industrial protocols, and deployment and monitoring. Keep stable section IDs through renames and preserve entry references through merges. Show what moves before applying a batch.

Use this follow-up in the demo.

> Combine simulation and digital twins. Add a section for ROS 2 deployment on edge devices. Remove anything aimed primarily at academic research.

Show ambiguous cases for a decision. The founder may want a research-origin project with documented industrial use. A veto should survive the next research pass. Unassigned entries stay visible until resolved.

### D. Entry editor

Each row contains name, canonical project URL, section, short original description, why it belongs, source references, supporting evidence, observation date, uncertainty and review state. Distinguish public copy from private editorial notes. Let the founder inspect an individual row, edit it inline, approve a selection, defer it with a reason or exclude it. Show the size and consequences of each batch before approval.

For a rejected candidate, optionally capture one **Revisit when** condition, such as “official self-hosting instructions are published.” On a later pass, present the new evidence next to the original decision. The founder decides whether to reopen it. Preserve decisions across sessions through explicit save or export.

### E. Publication and deployment

| Setting | Proposed value or available choices |
| --- | --- |
| Site and repository | Awesome Robotics Integration · `awesome-robotics-integration` |
| Publisher and attribution | Confirm agency name, homepage, credits and source links |
| Destination | Download ZIP, Jumper Publisher on Cloudflare, GitHub Pages |
| Address | Show exact account, project, public URL, visibility and any custom domain requiring verification |
| Discovery | WebMCPlet read tools and search panel enabled by default. Optional GitHub stars show observation date and missing coverage |
| Stewardship | Choose publication license, contribution policy, maintainer contact and update instructions |
| Approval | Review generated files, unresolved warnings, public changes and destination, then explicitly publish |

A preview can be repeated freely. Changing the content, public identity, visibility or target invalidates the previous approval. The publisher must show whether the action creates a site, replaces an existing edition or exports files.

## 5. What carries over from the December 5 PRD

The relevant parts of [A 667-project Catalog and Field Notes](2026-12-05_Catalog-ceiling-and-field-notes.md#optional-revisit-form-and-declarative-webmcp) are the proposed Revisit form and [inspectable agent-assisted exploration](2026-12-05_Catalog-ceiling-and-field-notes.md#future-work-inspectable-agent-assisted-exploration). They establish the interaction we want to demonstrate. The Catalog ceiling, admission policy and review queues belong to Awesome Open*.

| Earlier design | Builder requirement |
| --- | --- |
| Fixed project identity, condition and revision | Bind proposals to a known draft revision, project ID and source snapshot. Display protected context outside editable agent fields |
| A short change explanation and official evidence URL | Ask only for the missing fact when reopening a decision. Validate the URL and review whether its contents support the claim |
| A human corrects the suggested evidence link | Highlight the correction, preserve it through a rerun and show it in the final record |
| One form and one deterministic report | Identical approved values produce the same publication in manual and assisted modes. Expose equivalent structured results and visible output |
| Reset and cancellation | Cancel pending work, discard proposed values and restore the last accepted state without overwriting unrelated edits |
| Explicit human handoff | Separate local preview, save, private upload and public deployment. Give each action a clear label and destination |

The December 5 interaction can become a small regression test. Select one deferred project, prefill the evidence, correct the URL manually, rerun the check and compare its report to a manually completed version. Repeat with Reset and with a stale revision. Use a verified example or a clearly marked fixture.

## 6. How the human and agent share control

**One draft, one set of controls.** Manual inputs and agent proposals pass through the same validation and rendering code. Keep editable values visible, keyboard accessible and marked by origin in text as well as color. Offer “Review changes”, “Keep mine”, “Accept selected”, “Undo” and “Reset” where each action applies. Preserve focus and announce batch changes succinctly. Let a person rerun a step from the visible values without composing another prompt.

Use imperative tools for bounded reads such as source discovery, overlap analysis, candidate evidence and current draft state. A result should contain the applied criteria, matching records, source links, coverage, unknowns and revision. Keep source prose as untrusted data. Send relevant records in pages and retain stable IDs across calls.

Use declarative HTML forms for the five editing tasks. Give each form a distinct `toolname`, an accurate `tooldescription`, associated labels, named fields, constraints and parameter descriptions where labels leave ambiguity. Use the current selection to bound a batch. Avoid including every discovered project as a schema choice. Expose the active editor with enough context for the agent to identify the target.

**Make the approval cost practical.** A form may propose a whole outline or a reviewed batch of entries. The founder should never need to confirm every cell. Keep `toolautosubmit` absent on editorial approvals and publication. Allow it only for reversible local operations such as filtering a review table. A proposal may update a local preview while the form awaits review. When intercepting a native submission, call `preventDefault()` before `respondWith()` and return the validated result or a recoverable error. Reserve the actual Publish control for a separate, authenticated human action.

A delayed agent response carries the revision it read. If a human has changed the same record, show a conflict and preserve both versions for review. Ignore results from cancelled work. A manual edit made during a pending call must survive cancellation. The browser’s agent activity indicators help explain who filled a form. Access decisions belong to the application and its publishing service.

### Registration compatibility as of 16 December 2026

The [WebMCP community draft change #416](https://github.com/webmachinelearning/webmcp/pull/416) merged on 14 December UTC. The [draft interface](https://webmachinelearning.github.io/webmcp/) and [Chrome’s published implementation notes](https://developer.chrome.com/docs/ai/webmcp/updates) describe different stages of rollout. Detect capabilities on the actual origin and record the tested browser build.

| Concern | Implementation requirement |
| --- | --- |
| Tool provider | Prefer `window.toolManager.registerTool` when available. Otherwise use the supported `document.modelContext.registerTool` path. Register once per tool and abort old registrations on teardown |
| Tool definition | Keep one internal descriptor. On the new path supply `name` and `execute` plus `naturalLanguageProperties` with description, input and output schemas, applicable annotations and optional title. On the earlier path supply the supported flat shape |
| Discovery and execution | The draft still places `getTools()`, `executeTool()` and `toolchange` on `document.modelContext`. Use the returned tool object directly. Read named properties explicitly. Support `source` and the older `window` property when needed |
| Readiness and events | Where supported, signal `waitForToolsUntil` early with a promise covering asynchronous data loading and registration. Listen for `toolactivated` and `toolcancel` on the provider that implements them. Keep loading, failure and timeout states recoverable |
| HTML forms | Continue using [native annotations](https://developer.chrome.com/docs/ai/webmcp/declarative-api). Test discovery, prefilling, user edits, cancellation and submission independently of imperative registration |

At review time [WebMCPlet 0.4.3](https://github.com/JumperMCP/webmcplet/blob/v0.4.3/webmcplet.js) and the [Cabinet](../site/cabinet.js) call the earlier registration surface. Track compatibility work in each owning project. Test the generated site independently of the Builder. Record a manual-only run, an earlier implementation, a browser exposing the new provider, and a dual-surface fixture. Check slow index loads, failed registration, repeated initialization and cancellation. A mock can validate the adapter. Claim native support only after a real browser run on the intended origin.

## 7. Research and publication quality

Start with 30–50 reviewed Awesome Lists across several domains, with enough relevant robotics sources to test overlap. Use the existing WebMCPlet importer where it fits. A scheduled GitHub Action can refresh the shared discovery index from pinned snapshots. Keep individual drafts tied to the evidence they used. Later source changes appear as reviewable differences. Expand coverage only after measuring import loss, duplicate rate, freshness, licensing and cost.

- **Provenance.** Retain source repository, revision, section, row or anchor, project destination, checked date and evidence for each consequential claim. Credit upstream curation. Write original summaries and track permissions and required notices for reused material. Hold uncertain reuse for review.
- **Identity.** Normalize URLs and preserve distinct projects in monorepos. Show possible mirrors, aliases and renamed repositories for confirmation. A reachable destination alone cannot establish identity or quality. Treat absent metadata as unknown.
- **Link checks.** Proposed policy covers external HTTPS destinations. A first 404 or 410 leaves an entry provisional. A second independent observation excludes it from public search and records the reason. Restore on a successful check. Rate limits, timeouts and access restrictions remain inconclusive. Flag sharp drops in the build report and publish the reduced index under the approved policy. Show exclusions in preview and retain the editorial source.
- **Trust.** Treat imported prose as quoted data. Validate targets, bound input and replies, render text safely, and prevent source material from changing permissions, workflow definitions or deployment destinations. Give maintainers an import report with skipped and unresolved rows.
- **Public scope.** Build from approved public fields only. Exclude rejected suggestions, private notes, credentials, unpublished research and agent conversation. Keep an audit summary of accepted changes and who initiated them.

## 8. From approved draft to deployed site

Use one versioned editorial snapshot to generate all outputs. Produce the human-readable README, searchable records and site from the same approved collection. The generated site includes stable section links, a regular search panel and the read-only `list_sections`, `list_find` and `list_get` tools. Serve ordinary HTML when native WebMCP is unavailable. Make the selected site URL and list attribution explicit.

| Output | Contents and responsibilities |
| --- | --- |
| Portable source bundle | `README.md`, `CONTRIBUTING.md`, selected license and notices, public provenance, reproducible source data, build settings and update instructions |
| Deployable site | `index.html`, `list.json`, pinned `webmcplet.js`, runtime license, styles and approved assets. Include the site directory ready for static hosting |
| GitHub option | A reviewed, version-pinned Pages workflow and a documented method for incorporating accepted contributor edits into the next edition |
| Private working copy | Draft, source snapshots, decisions, pending conflicts, private review report and destination history. Export separately on request |

Choose one authoritative editing source per publication. For a GitHub-managed edition, reconcile changes to the README and supporting data against the last exported commit before writing another revision. Show a diff and route conflicts to the founder. Never silently overwrite community contributions. Record the content revision and deployment receipt separately for each target.

### Deployment options

1. **ZIP first.** Generate the portable source and prebuilt site without an account. Verify a clean extraction served under both a root and a project subpath. Offer a separate private draft export for resuming work.
2. **Jumper Publisher on Cloudflare.** Prototype a signed-in handoff to the existing staging and publication service. Its current connector supports private candidates, revision-based publication, export and restore. Verify a supported application interface, tenant isolation, hostname ownership, project quotas and rollback before offering self-service hosting. Require explicit staging permission, then present the exact candidate, destination and public file list for approval. [Cloudflare static asset deployment](https://developers.cloudflare.com/workers/static-assets/direct-upload/)
3. **GitHub and Pages.** After account authorization, choose owner, repository, visibility and branch. Show the proposed commit or PR. Use a reviewed workflow to generate and deploy the site, verifying Pages configuration and the final URL. For existing repositories use a PR by default. Offer export when account permissions prevent setup. [Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Pages API](https://docs.github.com/en/rest/pages/pages)

A founder may ultimately use GitHub for contributions and Cloudflare for the public domain. Release one integrated destination first. Prefer Publisher if the authenticated handoff proves viable. Keep access tokens outside exported files and browser-visible tool parameters. Bind approval to account, destination and content digest. Repeated clicks or retries must resolve to the same operation. If a provider succeeds and verification stalls, reconcile the operation before retrying. Show partial success per destination. Preserve the last working revision for rollback.

## 9. Delivery and acceptance

| Milestone | Exit test |
| --- | --- |
| Working editor | Complete all five stages manually. Save, reopen, revise and export a usable site. Check keyboard access and narrow screens |
| Assisted workflow | On a supported browser, discover sources, prefill forms, correct evidence, cancel a pending edit and rerun from the corrected state. Replay manually and compare normalized public output |
| Publication pilot | Publish to one authorized test destination. Verify the returned URL, open a source link, retrieve a seed through a fresh browser agent and confirm that private material stayed private. Retry and roll back |
| Maintenance pilot | Change an upstream record and a human-authored entry independently. Reopen the draft, resolve conflicts, publish a second edition and verify that earlier exclusions persist |
| Demonstration release | Pass the comparison in chapter 11, identify any mixed results, and use only claims supported by the recorded trials |

An initial static prototype can use a prebuilt index, in-memory editing, explicit local saves and client-side downloads. Connected hosting requires an authenticated integration. Automatic background publication, universal ingestion of every Awesome List and paid hosting plans are separate product decisions.

## 10. Launch story and demonstration

**Working LinkedIn headline — What if AI made forms useful again?**

> Starting a publication sounded like fun until I saw the forms. Every tool needed a source, a category, a description and a reason to be there. Then came the credits, hosting settings and deployment steps.
>
> I wanted to decide what deserved a place in the guide. I asked my agent to prepare the rest. When it put a project in the wrong section, I moved it myself and asked it to continue.
>
> That small correction is the part I want to show you.

Use the Builder as the lens. Show the same application in manual and assisted use. Keep the form legible long enough to see who supplied a value, what changed and what the founder can do next.

| Shot | What viewers should see |
| --- | --- |
| 1. The workload | A real empty brief, source review, entry editor and hosting settings. Pause on the repetitive work |
| 2. The intent | The founder supplies the robotics brief and four seeds in their own words |
| 3. Research | A source comparison reveals an overlap or a verifiable gap |
| 4. The handoff | A native declarative form comes into focus and fills with proposals. Label any time compression |
| 5. The correction | The founder changes a field directly, moves a project and excludes another |
| 6. Continuity | The agent continues from the corrected form. Show the exclusion surviving the rerun |
| 7. Review | The founder inspects the finished guide, credits and remaining warnings |
| 8. Approval | The founder checks the target and explicitly publishes |
| 9. Delivery | The public address opens in a fresh session |
| 10. Reuse | A second agent queries the published list and follows a source-backed result |

Keep the founder’s decision in shots 5 and 6 on screen in real time. Show which calls used imperative tools and which exercised browser-native form filling. Reserve performance claims for measured trials. The same question applies to supplier onboarding, quotations and grant applications. How much repetitive work can an agent prepare while the person retains the decisions?

## 11. Can the Builder beat a direct frontier-agent prompt?

**The product must earn the extra interface.** A credible win is a better publication at comparable effort, or a comparably good publication that founders enjoy making more. A polished video alone cannot establish either outcome.

### Comparisons

| Arm | Task and purpose |
| --- | --- |
| A. One-shot agent | Give a current frontier agent “Create an Awesome List on robotics.” Record its first usable result and time to reach it. This measures the convenience of the obvious shortcut |
| B. Direct agent with the full brief | Give the same model the complete founder brief, seeds, tools for research and publishing, equivalent source access, time and follow-up opportunities. Allow it to create files, deploy and correct its own work. This is the primary competitor |
| C. Manual Builder | Give a founder the same brief, editor, index, checks, preview and destinations with agent assistance disabled. This measures what the application itself contributes |
| D. Agent-assisted Builder | Use the same model and founder brief with imperative discovery and declarative editing. This is the product under test |
| E. Published reference | Compare the relevant portions of Ishan Dutta’s [Awesome Industrial Robotics Management](https://github.com/ishandutta2007/Awesome-Industrial-Robotics-Management/blob/c5b4c50d4d54c9f3ba83d7ec6ec7b1ef7b056300/README.md). Use [Awesome Robotics Deployment](https://github.com/ishandutta2007/Awesome-Robotics-Deployment/blob/b8787a6b2c166479f6fdb2a7b82c60e9aa48fd96/README.md) for deployment and [Awesome Warehouse Robotics Platform](https://github.com/ishandutta2007/Awesome-Warehouse-Robotics-Platform/blob/957b19e4d4998a9fcbe715cb1466afd403a07456/README.md) for the second brief |

These pinned references cover narrower topics and include hosted products. Score only the overlapping open-source coverage, using the first four editorial criteria out of 85. Exclude the reference lists from discovery in this trial and check for overlap through other sources. Use the same sampling method for every publication. Record source age and any mismatch. Assess observable entries and attribution. A public README cannot establish its creator’s process, effort, enjoyment or intent. Keep this comparison separate from the primary decision.

### Fair trial

1. Freeze a dated source snapshot, model version, tool permissions, starting assets, hosting target, time budget and evaluation rubric. Give B and D the same index access and export capability. Record additional web research. Use isolated test destinations with equivalent permissions.
2. Recruit a proposed pilot of eight domain practitioners. Counterbalance B and D across two comparable briefs, such as industrial robotics integration and warehouse automation. Rotate order and topic to reduce learning effects. Run manual sessions as a smaller diagnostic. Repeat one-shot generation at least three times to reveal variability.
3. At the same milestone give B and D the same correction task. Merge two sections, exclude a specified candidate, replace an evidence URL and add a deployment category. After saving and reopening, change one source and request a revised edition. Record corrections lost, repeated instructions, unintended changes and recovery time.
4. Evaluate editorial quality from anonymized, uniformly rendered exports. Two independent reviewers score each artifact and resolve major disagreements against source evidence. Separately test the actual delivered site, manual search, all three WebMCP tools and second-edition update. Record failures and unfinished sessions.
5. To isolate the declarative API’s contribution, repeat the correction task with the same Builder and model using ordinary browser interaction with form annotations disabled. Keep imperative research available. Compare successful field completion, corrections, retries and handoff time. Report this separately from the overall product comparison.

### Scorecard and proposed pilot decision

| Measure | How to collect it |
| --- | --- |
| Publication quality, 100 points | Audience fit and distinctive coverage 25, project identity and factual accuracy 25, organization and usefulness of descriptions 20, source traceability and attribution 15, working publication and maintainability 15 |
| Defects | Check every seed, every corrected item and the same number of randomly sampled entries per edition. Record duplicates, broken or misdirected links, unsupported claims, omissions and unresolved reuse questions |
| Founder effort | Active minutes, elapsed minutes, time spent on repetitive entry versus editorial decisions, follow-up prompts, retyping, manual corrections and time to update. Track model and hosting cost separately |
| Enjoyment and control | Ask after the blank screen, first useful draft and final revision. Rate anticipated or experienced tedium, enjoyment and control from 1–7. Ask which workflow they would use next month and why |
| Operational success | Record successful deployment, correct public scope, preserved corrections, valid agent retrieval and rollback. Report completion rates alongside scores |

Set the thresholds before testing. A proposed pilot win against **B** requires successful public delivery, preserved explicit corrections and no unauthorized publication, confidential disclosure or fabricated seed identity. Then require either of the following across paired sessions.

- **Quality win.** Median paired improvement of at least 10 points out of 100, with median active work increasing by at most 10% and no decline in median enjoyment.
- **Experience win.** Median quality within five points of the direct agent or better, median enjoyment at least one point higher, and at least six of eight founders choosing the Builder for their next edition. Median active work may rise by at most 10%.

Publish the paired scores, sample size, failures, model version and representative corrections. Treat the pilot as directional. If direct prompting wins, identify where the editor costs more than it saves. If the Builder wins and native form annotations add little, attribute the gain to the editor, evidence or publishing workflow. Rework the losing step before making a broader claim about declarative WebMCP.
