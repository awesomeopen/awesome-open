# Awesome List Builder

**Product requirements · 16 December 2026 · Draft for review**

A founder brings a brief and a few trusted projects. They leave with a **ready-to-deploy, WebMCP-enabled Awesome List** under their own name. Their first decision should be about what they would recommend to a reader. The Builder prepares the research, structure, copy, search and site around that decision.

**WebMCP brings forms back to life.** Businesses already use forms to say what information they need and which values are valid. With declarative WebMCP, the agent can work in the same fields the person can see, correct and reuse. The Builder demonstrates this handoff. The founder can leave the chat, change the work directly and pick up from that change later.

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

## 3. The publication is the interface

> The user should never have to follow the agent through the application. The agent should work wherever the user already is.

**One continuous page.** Open with a single question, “What do you want to create?” Accept the brief once, directly or from the founder’s browser agent. The title, introduction, sections and entries appear on that same page in the reader’s layout. The founder can start editing while research continues.

**Edit where you read.** Select a heading to rename it, an entry to move or remove it, or a source to inspect the evidence. Show related lists beside the relevant section on wide screens and inline on narrow screens. Reveal provenance, alternatives and advanced settings on demand. For long lists, provide search and section links that jump within the draft.

**Keep the founder in place.** The browser agent handles conversation. The Builder shows its work in the publication. Leave out a permanent chat sidebar, wizard, progress bar and required Next buttons. The five activities below can overlap. The founder chooses where to intervene.

**Publish when ready.** Keep a persistent **Publish** button within reach. It opens a compact panel over the draft with the proposed destination, checks and export options. Closing it returns the founder to the same place. With a complete brief and clear checks, the founder can review the edition and download a ready-to-deploy ZIP without opening an editor.

| Activity | Agent work | Founder decision | Interface and result |
| --- | --- | --- | --- |
| Discover | Interpret the brief, find related lists and outline overlap | Choose audience, boundaries and a reason to publish | Imperative discovery and a declarative publication brief |
| Research | Trace candidates to source rows, find duplicates and gather official evidence | Select useful sources, set eligibility and reject irrelevant suggestions | Read tools and a source review form with coverage |
| Compose | Propose sections, organize seeds and draft entries | Rename, merge, reorder, add personal recommendations and approve batches | Declarative structure and entry forms with a live preview |
| Refine | Flag unresolved claims, inconsistent wording, broken destinations and attribution gaps | Resolve exceptions and check what readers and agents will see | Evidence tools, editable corrections and a local rehearsal |
| Publish | Prepare files, propose settings and validate the selected destination | Choose where to publish and approve the exact edition | A declarative settings form followed by a separate human publishing action |

A founder can save a draft, reopen it and finish without an agent. Changing an exclusion rule marks affected entries for review and preserves accepted work elsewhere.

### The first five minutes

1. Give the robotics brief and four seeds in one pass. Show the proposed title, introduction, sections and seed entries in the reader’s layout. Mark inferred values and evidence still being checked. Leave the agency name and domain open until needed.
2. As research arrives, show one finding that could change the guide. Two lists might cover simulation well and offer little deployment guidance. Show the source rows, the suggested emphasis and its effect on the draft. Use the actual finding in a live run.
3. Let the founder make a judgment. In an illustrative draft they move Gazebo into Simulation. Then they decide, “For Deployment, I want instructions for real hardware.” The move changes one entry. Only the founder’s explicit second instruction extends the rule to the section.
4. Group the clear cases by rule. Show how many entries change, a representative example, the evidence and a link to inspect the whole group. Surface borderline cases separately. The founder can correct a link in place, defer a candidate or accept a group. Keep working on independent entries while a question is open.
5. Rerun from the visible values. Let the founder search the draft and see what a visiting agent would retrieve. The corrected section and link should survive even if the founder closes the chat.

### What earns a control

Use one accessible, responsive layout with navigation, credits, search and WebMCPlet ready. The Builder derives these from the collection. Keep page layout, theme selection, component placement and per-section styling out of the pilot. Offer the portable source for custom design.

Before adding a required interaction, name the decision it gives the founder. Ask when their expertise changes a recommendation, evidence conflicts, or an action needs their authority. For routine work, use a reversible default, show its effect and let the founder override it. Count repeated “Continue” prompts and batch confirmations as work too.

On a return visit, open with what changed since the last edition, why it matters and the proposed revision. Carry forward unchanged approvals, exclusions and settings. If the evidence and content are unchanged, the founder can leave immediately.

## 4. The five forms

Open each form from its part of the publication. Provide keyboard access to the brief, sources, sections, entries and Publish panel in any order. Expand only the fields the founder needs for the current edit. Keep ordinary project links available for reading.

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

Opening **Publish** previews the proposed settings and the effect of the action. The founder can export a coherent edition at any point, even while research continues elsewhere. Show which pending items the export omits. Keep private draft export available for unfinished work. If a hosting provider requires external authorization, return to the same draft and panel. Require a separate **Confirm publication** action for the exact edition and destination.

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

[A 667-project Catalog and Field Notes](2026-12-05_Catalog-ceiling-and-field-notes.md#optional-revisit-form-and-declarative-webmcp) proposes a Revisit form, [inspectable agent-assisted exploration](2026-12-05_Catalog-ceiling-and-field-notes.md#future-work-inspectable-agent-assisted-exploration) and [limits on recurring work](2026-12-05_Catalog-ceiling-and-field-notes.md#required-effort-bounds). The Catalog ceiling, admission policy and review queues belong to Awesome Open*.

| Earlier design | Builder requirement |
| --- | --- |
| One editorial pass | Reuse the source, evidence and decision for the entry, credits and next review. Reopen a deferred question when relevant new evidence appears during research or a person supplies it |
| Fixed project identity, condition and revision | Bind proposals to a known draft revision, project ID and source snapshot. Display protected context outside editable agent fields |
| A short change explanation and official evidence URL | Ask only for the missing fact when reopening a decision. Validate the URL and review whether its contents support the claim |
| A human corrects the suggested evidence link | Highlight the correction, preserve it through a rerun and show it in the final record |
| One form and one deterministic report | Identical approved values produce the same publication in manual and assisted modes. Expose equivalent structured results and visible output |
| Reset and cancellation | Cancel pending work, discard proposed values and restore the last accepted state without overwriting unrelated edits |
| Explicit human handoff | Separate local preview, save, private upload and public deployment. Give each action a clear label and destination |

The December 5 interaction can become a small regression test. Select one deferred project, prefill the evidence, correct the URL manually, rerun the check and compare its report to a manually completed version. Repeat with Reset and with a stale revision. Use a verified example or a clearly marked fixture.

## 6. How the human and agent share control

**One draft, one set of controls.** Manual inputs and agent proposals pass through the same validation and rendering code. Keep editable values visible, keyboard accessible and marked by origin in text as well as color. Offer “Review changes”, “Keep mine”, “Accept selected”, “Undo” and “Reset” where each action applies. Preserve focus and announce batch changes succinctly. Let a person rerun a step from the visible values without composing another prompt.

**Protect the current edit.** If the founder is typing in Simulation while research adds entries above it, keep the same line in view, the caret in place and the text intact. Mark new findings beside their sections. Offer a link to inspect them when the founder chooses. During an edit, defer any native form call that would move focus elsewhere. Independent research and draft updates can continue.

Use imperative tools for bounded reads such as source discovery, overlap analysis, candidate evidence and current draft state. A result should contain the applied criteria, matching records, source links, coverage, unknowns and revision. Keep source prose as untrusted data. Send relevant records in pages and retain stable IDs across calls.

Use declarative HTML forms for the five editing tasks. Give each form a distinct `toolname`, an accurate `tooldescription`, associated labels, named fields, constraints and parameter descriptions where labels leave ambiguity. Use the current selection to bound a batch. Avoid including every discovered project as a schema choice. Expose the active editor with enough context for the agent to identify the target.

**Prepare the first preview in one pass.** Use the brief, seed records and research results to assemble a provisional local edition. The same draft supplies the values for each editor. By default, a [native form call](https://developer.chrome.com/docs/ai/webmcp/declarative-api) waits for the person to submit. Generate the preview independently so the founder can see it before making those decisions. Show which values came from the agent, the source index and the application’s defaults.

**Review decisions in context.** A form can propose a whole outline or a batch of entries. Show the recommendation, its reason, the affected records and a way to undo it. An unresolved item can stay out of the publishable selection while work continues. A person can apply a correction and rerun the check directly, even after the agent disconnects.

Keep `toolautosubmit` absent on editorial approvals and publication. Allow it only for reversible local operations such as filtering a review table. A proposal may update a local preview while the form awaits review. When intercepting a native submission, call `preventDefault()` before `respondWith()` and return the validated result or a recoverable error. Reserve **Confirm publication** for the authenticated person.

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
| One-page editing | Start from the single prompt. Edit an entry before reviewing sources, rename a section and inspect its evidence in any order. Open and dismiss Publish, then continue in place. Repeat by keyboard and on a narrow screen without a page transition or required sequence |
| Attention during updates | While typing in a section, insert results above it and receive a proposal for another section. Verify stable scroll position relative to the edited line, keyboard focus, selection and text. Open the proposal by choice and return to the edit |
| Manual completion | Complete all five activities without an agent. Save, reopen, revise and export a usable site |
| First useful preview | Supply the robotics brief once. See all four seeds in a readable outline and inspect a source-backed recommendation before any required design, hosting, account or per-entry decision |
| Export without editing | Supply a complete brief with identity, license and publishing choices. With all checks clear, review and approve the edition, then download the ZIP without visiting the five editors or repeating the brief |
| Assisted workflow | On a supported browser, discover sources, prefill forms, correct evidence, cancel a pending edit and rerun from the corrected state. Replay manually and compare normalized public output |
| Review effort | Repeat with 10 and 100 entries, holding the editorial rules, exceptions and destination fixed. Require the same number of founder decisions and mandatory confirmations. Verify that each affected record remains inspectable |
| Publication pilot | Publish to one authorized test destination. Verify the returned URL, open a source link, retrieve a seed through a fresh browser agent and confirm that private material stayed private. Retry and roll back |
| Maintenance pilot | Reopen an unchanged edition and verify zero required reviews. Then change an upstream record and a human-authored entry independently. Review only the changes and their effects, resolve conflicts, publish and verify that exclusions persist |
| Demonstration release | Pass the comparison in chapter 11, identify any mixed results, and use only claims supported by the recorded trials |

An initial static prototype can use a prebuilt index, in-memory editing, explicit local saves and client-side downloads. Connected hosting requires an authenticated integration. Automatic background publication, universal ingestion of every Awesome List and paid hosting plans are separate product decisions.

## 10. Launch story and demonstration

**LinkedIn headline**

> **WebMCP brings forms back to life**
>
> I’d rather do my taxes than fill out the same form for a hundred projects. But ask me which tools I’d recommend to an engineer putting a robot on a factory floor? OK, this is fun.
>
> Watch what happens when I move one project. I can do it faster than I can explain it to my agent. The next time the agent checks the list, it picks up where I left it.
>
> That’s the part of declarative WebMCP I wanted to show. The form my agent fills is the form I can edit.

Record one continuous screen take without cuts, restarts or time compression. Follow the same page from the opening question to a researched, corrected, deployable publication. Show the repetitive work through one real entry form as the list grows around it. Keep the Builder visible when a second browser session verifies the published result.

| Moment | What viewers should see |
| --- | --- |
| 1. The brief | The founder gives the browser agent the robotics brief and four seeds on an almost empty page |
| 2. The draft | The title, sections and seed entries appear. The founder opens one entry to show the fields each project needs |
| 3. Research | Related lists appear alongside the draft. The founder inspects an overlap or a verifiable gap |
| 4. The handoff | The founder selects an entry. The browser agent fills its visible declarative form while the surrounding guide stays in place |
| 5. The correction | The founder changes the section directly, then gives a rule for Deployment. Show one candidate the rule would exclude |
| 6. Continuity | The agent checks the affected entries from the edited form. The founder confirms the exclusion. Show both decisions surviving a rerun |
| 7. Review | The founder inspects the finished guide, credits and remaining warnings |
| 8. Approval | The founder opens the compact Publish panel, checks the target and selects Confirm publication |
| 9. Delivery | The panel shows the public address. Open it in a fresh browser session alongside the draft |
| 10. Reuse | A second agent retrieves the moved project from the published list. Show the corrected section and follow the project link |

Hold the correction long enough for a viewer to read it and recognize it in the published result. Label imperative research, application-generated previews and native form filling accurately. Use recorded behavior for the post and reserve performance claims for measured trials.

Close with a business question. “If an agent prepared a supplier quote and you changed the quantity, could it recalculate from your edit and leave the order for you to approve?” Ask viewers which decision they would keep in their own onboarding, quotation or grant forms.

## 11. Can the Builder beat a direct frontier-agent prompt?

**The product must earn the extra interface.** A credible win is a better publication at comparable effort, or a comparably good publication that founders enjoy making more. Test whether the Builder removes clerical work or shifts it into prompting, configuration and approvals.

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
| Founder effort | Record time to the first useful draft and first editorial decision. Separate active minutes spent on judgment from data entry, navigation, configuration, repeated prompts and routine confirmations. Count interruptions and corrections. Repeat for the next edition. Track elapsed time, model cost and hosting cost separately |
| Enjoyment and control | Ask at the start, first useful draft and final revision. Rate anticipated or experienced tedium, enjoyment and control from 1–7. Ask “Which part did you want to do yourself?” and “Which workflow would you use next month, and why?” |
| Operational success | Record successful deployment, correct public scope, preserved corrections, valid agent retrieval and rollback. Report completion rates alongside scores |

Set the thresholds before testing. A proposed pilot win against **B** requires successful public delivery, preserved explicit corrections and no unauthorized publication, confidential disclosure or fabricated seed identity.

First pass the review effort test in chapter 9. For the first edition and the update, compare each founder’s minutes of routine work in D with their minutes in B. If the median difference (D minus B) is positive for either edition, simplify the costly step and retest. Extra time spent on editorial judgment counts toward the total active time limits below.

Then require either of the following across paired sessions.

- **Quality win.** Median paired improvement of at least 10 points out of 100, with median active work increasing by at most 10% and no decline in median enjoyment.
- **Experience win.** Median quality within five points of the direct agent or better, median enjoyment at least one point higher, and at least six of eight founders choosing the Builder for their next edition. Median active work may rise by at most 10%.

Publish the paired scores, sample size, failures, model version and representative corrections. Treat the pilot as directional. If direct prompting wins, identify where the editor costs more than it saves. If the Builder wins and native form annotations add little, attribute the gain to the editor, evidence or publishing workflow. Rework the losing step before making a broader claim about declarative WebMCP.
