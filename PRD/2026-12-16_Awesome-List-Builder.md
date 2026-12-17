# Awesome List Builder

**Product requirements · 16 December 2026 · Expert and developer showcase**

A founder brings a brief and a few trusted projects. They leave with a **ready-to-deploy, WebMCP-enabled Awesome List** under their own name. Their first decision should be about what they would recommend to a reader. The Builder prepares the research, structure, copy, search and site around that decision.

**WebMCP brings forms back to life.** Businesses already use forms to say what information they need and which values are valid. A browser agent can research candidates and fill the same fields a person can see, correct and reuse. As the routine work gets done, the form becomes the publication. The next agent pass starts from the person’s corrections.

## 1. The founder and the publication

A new digital agency specializes in industrial robotics. Its founder wants engineers to remember the agency as a useful source of integration knowledge. A well-maintained guide could attract prospective clients, start relationships with developers and give the agency a reason to keep sharing what it learns. We can measure whether the founder creates a publication they are willing to put their name on. Leads and search visibility are longer-term hypotheses.

The right margin identifies the person making editorial decisions. Set **The Expert** on the first line and **(you)** on the second. Keep both lines in place during agent activity. In this example the Expert is the agency founder. Their expertise is knowing which tools they would trust on a factory floor.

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

This PRD covers the standalone Builder. The Catalog, Cabinet, Composio showcase and WebMCPlet runtime have their own release decisions.

## 3. The publication is the interface

> The user should never have to follow the agent through the application. The agent should work wherever the user already is.

### Workbench decision · 16 December 2026

The [first Builder prototype](https://github.com/awesomeopen/awesome-open/blob/55c1978deb75e18966a2b7526e292b65279a2631/awesome-list-builder/dist/index.html) in [PR #507](https://github.com/awesomeopen/awesome-open/pull/507) opens with “What do you want to create?” That opening hides both the shape of an Awesome List and the effort of researching every entry. The Expert already knows what they came to build. Start them inside the list.

**The paperwork was the website all along.** The same structured fields that make a long form look tedious make a useful list predictable to produce. Show that relationship on one continuous page. The following decisions guide the next prototype. The robotics interaction study used sample data and simulated agent activity. Chapter 9 defines the live checks.

### Showcase decisions · [PR #515](https://github.com/awesomeopen/awesome-open/pull/515)

**Writing an Awesome List takes a prompt.** The work that follows gives the list its value. Check the sources, make useful distinctions, keep advice current and explain what experience taught you. The form makes that work visible. The demonstration succeeds when routine paperwork disappears and the Expert can make one decision that helps many readers.

| Visitor | What the demonstration should let them discover |
| --- | --- |
| Subject matter expert | I can turn what I know into a maintained, searchable guide. |
| Web developer | The browser can derive a tool from the fields and constraints in my existing form. I can register a JavaScript function for a lookup. |
| Someone exploring AI | A person and an agent can work on the same document. A correction survives the next read and reaches the reader. |

**One rule, five projects.** The brief already names Gazebo. Keep it and the other seeds. Begin with a combined simulation and deployment section. Cite simulation guides for Gazebo, Webots and MuJoCo and hardware setup instructions for two robot drivers. A single optional question lets the Expert require hardware guides for Deployment. Show the split and evidence before applying it. Preserve edits, exclusions and manually moved entries, store the choice with the draft, and undo the batch in one operation. Keep routine matches immediately visible in Preview and export. Real ambiguity still earns a question. Test both outcomes, replay, Undo, saved drafts and the public edition.

**Editorial value.** Supply concise, evidence-based recommendations for the demonstration and featured title-only lists. Keep source-list credits separate. Prefer a concrete guide over a repeated homepage. For uncovered records keep the source, link and any unknowns visible. Offer an optional public **Expert insight** alongside the recommendation. Keep reasons and review triggers private. An agent may draft copy. Only the Expert speaks in the insight. Check the README, HTML, searchable records and ZIP for the same selection and privacy boundary.

**X-Ray.** Place the developer toggle after List and Form in the same control group. Keep the page, zoom and instruments in place. Trace a lookup to its JavaScript registration and a selected field to the annotated HTML, named control and constraints. Compare DOM scripting, imperative tools and declarative forms. Distinguish a prepared example, local interaction and a real browser invocation. Show actual registration and activation where observable. Label example arguments and derived values accurately. Keep private values out of traces. On supported browsers offer a native exercise using the same tools, with a human correction, cancellation and readback. Always offer the local demonstration.

**Visual cues.** The Expert initiates the example. Report progress at the instrument doing the work. Connect light-blue lookup and results to the emerald form and the block being filled, then leave one yellow choice. Keep resting Form neutral, prefill outlines in the expanded editor and the Section selector in the shared grid. Let purple serve branding and primary actions as well as agent activity. Preserve reduced motion and keyboard access. Keep the original Awesome glasses and the visible Preview label. Keep search, credits and publishing useful with X-Ray off.

### From a fresh brief to an editorial decision

Start a personal list with the four projects in the industrial robotics brief. Preserve those four seeds as a useful first draft. When the enabled sources and linked guides support the distinction, offer **See the split**. Pair each proposed addition with its guide. Gazebo, Webots and MuJoCo teach simulation. The Universal Robots and Franka guides cover setup on physical arms. The Expert decides what qualifies for Deployment. **Add and split** applies that standard to all five projects and grows the edition from four entries to eight. **Keep my list** preserves the original scope. Undo restores the prior state in one action.

The evidence comes from the pinned index and a curated set of guide URLs. Keep the suggestion conditional on the draft and its source choices. Respect exclusions, corrections and existing section rules. On other subjects, **Sections → Group projects** lets the Expert or an agent propose a new section for multiple included projects. The declarative `builder_group` form accepts the title, editorial rule and project IDs from `builder_draft`. Show the names, source links and impact before applying. Keep the proposal editable and reject stale revisions. Read back the applied change. One answer should express a useful distinction for readers.

### Let a visitor check the work

**Separate the data from the demonstration.** Open an unpublished robotics draft. The source index shows the date and size of a snapshot of public Awesome Lists. Offer the original GitHub lines for the draft’s references and distinguish matching destinations from similar names. Explain in Help how the Expert can add their own links and ask a connected browser agent to look beyond the snapshot. Keep editorial recommendations, source references and link checks distinct.

**Name the action that runs.** Run example animates the draft in Form. The Builder supplies the sequence and makes zero WebMCP tool invocations for playback. Stop restores the starting view. Finish in Form, including with reduced motion. Let the Expert choose when to switch to List. Keep the space above List’s title clear and reserve the numbered header for Form. Remove the Example stamp and the general simulation label.

**Make the distinction testable.** Place a yellow **Run native** beside “Open a Gazebo proposal to edit” in X-Ray. Explain both buttons at the point of use and in Help. The native exercise uses a fixed proposal, calls the browser’s registered source tool, opens the declarative entry tool for correction and checks the applied wording and revision through a separate draft read. Show the outcome only after that read succeeds. X-Ray labels playback and browser activity separately. Preserve cancellation and keep help accessible when native execution is unavailable.

**Follow your own words.** Have a visitor use a distinctive phrase in a recommendation, apply it, search for it in Preview and inspect the same record in the export. This works with manual editing too. The Expert insight prompt is “What's awesome about this tool?” Use **Inspect recommendation (WebMCP)** and **Inspect expert insight (user input)** to show the different controls. Let the full X-Ray explanation scroll as a single surface.

### Horror, relief, pleasure

| Moment | What the Expert sees | Why it matters |
| --- | --- | --- |
| Horror | A white sheet on a light grey desk. **Form AL–01** already looks like an Awesome List. Under the title and audience, numbered blocks repeat for ROS 2, MoveIt, Gazebo and OpenCV. A line reads **Complete one block per project.** | The repeated fields make the cost of a hundred projects obvious at a glance. The Expert can act immediately. |
| Relief | Research finds sources. Fields fill in place. Each project block fills in place. The Expert can fold the sheet into readable recommendations with List. A few thin yellow outlines remain. | Visible paperwork creates tension. Watching it disappear feels like work already done. A small amount of yellow says “this needs me” and shows how little remains. |
| Pleasure | The Expert decides what counts as real deployment evidence and which lesson from a factory trial would help another engineer. | Those choices give the guide its point of view. The Expert spends time on the part they came to do. |

**HITL out, pleasure in.** A thousand human-in-the-loop confirmations would give the Expert a second clerical job. Let the agent collect evidence, group clear duplicates and prepare routine cases under agreed rules. Group routine changes for review and let the Expert inspect or undo any of them. Ask for judgment where it changes a recommendation, resolves conflicting evidence or sets policy. Keep explicit approval for publication.

**Make the work real.** Give each entry room for its project URL, section, short description, rationale, source row, evidence URL and observation date. Use the actual fields and the actual number of projects. Leave uncertainty visible. When the grid recedes, the section becomes a heading, the project name and URL become a link, the short description follows the link and public references become credits. Select the line to reveal the same fields, including the supporting evidence. A completed proposal can appear in the draft while approval is pending. Keep review state independent of how much detail is on screen.

### The desktop workbench

**Start in the document.** On a first visit show the muted robotics draft in Form and label the playback control Run example. The Expert can try the example, replace it with their own subject and seed links, or give a brief once through their browser agent. Keep sample records separate from a personal draft. Let the Expert start editing while research continues.

**Keep instruments in place.** Center the sheet on a light grey desktop. Keep research on the left, form tools on the right and **Publish** within reach. Show which selection each instrument acts on. Dim an unavailable tool in its usual position and give the reason on focus or hover. Let the browser agent handle conversation. The five activities can overlap, with direct access in any order. Keep the workbench free of chat sidebars, compulsory tours and Next buttons.

**Use semantic zoom.** Change the amount of information shown at the point of interest. Keep the document, selection and instrument positions stable. Research can continue elsewhere while the Expert stays on the line they chose.

**List · Form · X-Ray.** The three questions are about content, structure and the browser contract. Opening a project already brings it closer. A dedicated Close-up button duplicated that action and made an edit feel like a navigation step. Keep the first two buttons mutually exclusive and separate X-Ray with a fine divider. It can stay on over either view. The person writing the list can ignore it throughout.

| Control | What changes on the same sheet |
| --- | --- |
| List | Read the guide, search recommendations and jump to a section. |
| Form | Start here. See every numbered project block, repeated work and the instruments around the sheet. |
| X-Ray | Inspect the selected field and how a browser agent can use it. Keep the underlying List or Form visibly selected. |

**Edit in place.** Click a recommendation or a numbered field to magnify its block and let the sheet recede. Keep the field under the pointer and the supporting details behind ⓘ. Toggling X-Ray must preserve the open edit, draft values, selection and caret. Escape returns to the same line. Allow switching List and Form without losing an open edit.

**Follow one field through the system.** In X-Ray, connect four observations in the same place. Show the visible label and field number, the actual HTML control and constraints, the corresponding tool parameter and the execution history. Show whether the schema comes from the browser or is inferred from markup. Keep the comparison of DOM scripting, imperative registration and the declarative form close to this example. Preserve the trace after playback. Distinguish simulated work, local edits and native events with words as well as color. Record operations, corrections and revision checks without capturing field contents.

**Demonstrate the boundary.** Compare Gazebo’s 2.3d Recommendation with Expert insight. The first maps to `builder_entry.description`. The Expert types the second into an unnamed control. The public edition includes it and readers can search it. Make the absence of a tool parameter explicit. A developer should be able to discover this by selecting the field. Keep reasons and review reminders private.

Optimize for a desktop browser with room for the instruments. Provide keyboard equivalents for all three controls, preserve browser zoom and respect reduced motion. On narrow screens bring tools and evidence inline with the selected entry. Preserve the same editing and publication actions.

**Pink glasses mean Preview.** Use the original pink glasses from the [Awesome SVG](https://github.com/sindresorhus/awesome/blob/main/media/logo.svg) as a persistent button with the accessible name **Preview**. Put them on to hide the workbench and read the current public selection, including credits and WebMCPlet search. Take them off to return to the same line, magnification, selection and unsaved edits. Keep the preview local. Show excluded and pending records in editorial review only.

### What the colors mean

The two blues were difficult to distinguish during a short run. Light blue for lookup and emerald for filling make the handoff visible at a glance. Matching WebMCP labels and the two instrument rails show their relationship. These colors describe the roles in this Builder. Reserve emerald for form activity and express approval and verification separately in words.

Use the same cues in the workbench, documentation and launch recording. Pair each color with a label and a distinct shape or line treatment. Keep text legible on the light grey desk and white sheet.

| Color | Role | Behavior |
| --- | --- | --- |
| Yellow | **The Expert** with **(you)** beneath it | A thin outline and a question mark identify a decision that needs you. Outline the field you are correcting while you edit it. Clear the outline on resolution and retain a quiet “Edited by you” in its history. |
| Light blue | Imperative WebMCP | Highlight the read tool and the matching source, evidence or draft result in the left margin. |
| Emerald green | Declarative WebMCP | Use emerald rules and a mint background for form activity. Connect the active instrument to the prefilled control with an emerald outline. Underline a pending proposal. |
| Blue-violet | AI agent | Use the purple accent for agent activity, branding and primary actions. Keep the read and form cues visible during that task. Label example playback and local matching separately. |
| Pink | Awesome Lists | Reserve the original pink glasses for the reader preview. |
| Light grey | Workbench | Keep the desk neutral so the paper and sparse marks stand out. |

Reserve persistent yellow for decisions the Expert can act on now. Keep routine blanks, background checks and resolved edits neutral. One decision affecting many entries gets one outline with a count and an inspectable list of affected rows. Allow zero yellow when the draft needs no intervention.

### Editing and publishing

**Publish when ready.** Open a compact panel over the draft with the proposed destination, checks and export options. Closing it returns the Expert to the same place. With a complete brief and clear checks, the Expert can review the edition and download a ready-to-deploy ZIP without opening an editor.

| Activity | Agent work | Expert decision | Interface and result |
| --- | --- | --- | --- |
| Discover | Interpret the brief, find related lists and outline overlap | Choose audience, boundaries and a reason to publish | Imperative discovery and a declarative publication brief |
| Research | Trace candidates to source rows, find duplicates and gather official evidence | Select useful sources, set eligibility and reject irrelevant suggestions | Read tools and a source review form with coverage |
| Compose | Propose sections, organize seeds and draft entries | Rename, merge, reorder, add personal recommendations and approve batches | Declarative structure and entry forms with a live draft |
| Refine | Flag unresolved claims, inconsistent wording, broken destinations and attribution gaps | Resolve exceptions and check what readers and agents will see | Evidence tools, editable corrections and a local rehearsal |
| Publish | Prepare files, propose settings and validate the selected destination | Choose where to publish and approve the exact edition | A declarative settings form followed by a separate human publishing action |

The Expert can save a draft, reopen it and finish without an agent. Changing an exclusion rule marks affected entries for review and preserves accepted work elsewhere.

### The first five minutes

1. Open the robotics example or supply the brief and four seeds once. Keep the title, audience and seed names in view as the project blocks fill. Let the Expert select List to fold the sheet. Mark inferred values and evidence still being checked. Leave the agency name and domain open until needed.
2. As research arrives, show one finding that could change the guide. Two lists might cover simulation well and offer little deployment guidance. Show the source rows, the suggested emphasis and its effect on the draft. Use the actual finding in a live run.
3. Ask whether Deployment requires setup instructions for real hardware. Show the evidence and name the affected projects. The Expert can split five entries into two sections, keep the group together, or continue editing. Gazebo remains included in every case.
4. Group the clear cases by rule. Show how many entries change, a representative example, the evidence and a link to inspect the whole group. Surface borderline cases separately. The Expert can correct a link in place, defer a candidate or accept a group. Keep working on independent entries while a question is open.
5. Correct an evidence link directly. Ask the agent to read the draft again and show what changed. Use the glasses to search the reader preview, then resume editing where you left off. Save and reopen. The section, corrected link and exclusions should survive even if the Expert closes the chat.

### What earns a control

Every instrument should help the Expert research, curate, verify or publish knowledge. The Builder derives the accessible layout, navigation, credits, search and WebMCPlet integration from the collection. Custom themes, component placement and per-section styling belong in the exported source. This keeps visual creation focused on the list itself and avoids a second job designing a homepage.

Before adding a required interaction, name the decision it gives the Expert. For routine work, use a reversible default, show its effect and let the Expert override it. Count repeated prompts and batch confirmations as work too.

On a return visit, open with what changed since the last edition, why it matters and the proposed revision. Carry forward unchanged approvals, exclusions and settings. If the evidence and content are unchanged, the Expert can leave immediately.

## 4. The five forms

Form shows the repeated structure. Open a form from its part of the publication to work with the full values. Provide keyboard access to the brief, sources, sections, entries and Publish panel in any order. Keep ordinary project links available for reading.

### A. Publication brief

| Field | Illustrative first draft | Decision rule |
| --- | --- | --- |
| Name and publisher | Awesome Robotics Integration · agency name pending | The Expert confirms public identity and ownership |
| Audience and purpose | Engineers integrating robots on manufacturing lines | Use this to evaluate relevance and write the introduction |
| Scope and exclusions | Industrial integration, excluding consumer toys and classroom-only examples | Record exceptions and the Expert’s reasons |
| Eligibility | Suggest OSI-approved software with setup instructions | Require explicit adoption of the policy. Label uncertain evidence |
| Seed projects | ROS 2, MoveIt, Gazebo, OpenCV | Retain all four through review. Resolve ambiguous identities with the Expert |
| Review cadence | Monthly | Record a preference. Scheduling requires a separate decision |

### B. Source review

Show a row for each discovered list with owner, source URL, revision or retrieval date, topic, relevant sections, overlap with seeds, distinctive candidates, maintenance evidence, license and import coverage. Show a concise reason to inspect the source and a link to the original. Let the Expert include it for research, exclude it, cite it in the introduction, borrow a structural idea or flag a gap for follow-up.

Count distinct projects after deduplication. Let the Expert inspect the underlying matches. A coverage statement must name the searched collection and its limits. A missing match across 30 sources can support a claim about that sample. It cannot establish a gap across the entire field.

### C. Structure editor

Start with an editable outline and counts. A plausible proposal includes middleware and communication, motion planning, simulation, digital twins, computer vision, industrial protocols, and deployment and monitoring. Keep stable section IDs through renames and preserve entry references through merges. Show what moves before applying a batch.

Use this follow-up in the demo.

> Combine simulation and digital twins. Add a section for ROS 2 deployment on edge devices. Remove anything aimed primarily at academic research.

Show ambiguous cases for a decision. The Expert may want a research-origin project with documented industrial use. A veto should survive the next research pass. Unassigned entries stay visible until resolved.

### D. Entry editor

Each row contains name, canonical project URL, section, short original description, optional public Expert insight, private rationale, source references, supporting evidence, observation date, uncertainty and review state. Distinguish public copy from private editorial notes. Let the Expert inspect an individual row, edit it inline, approve a selection, defer it with a reason or exclude it. Show the size and consequences of each batch before approval.

For a rejected candidate, optionally capture one **Revisit when** condition, such as “official self-hosting instructions are published.” On a later pass, present the new evidence next to the original decision. The Expert decides whether to reopen it. Preserve decisions across sessions through explicit save or export.

### E. Publication and deployment

Opening **Publish** previews the proposed settings and the effect of the action. The Expert can export a coherent edition at any point, even while research continues elsewhere. Show which pending items the export omits. Keep private draft export available for unfinished work. If a hosting provider requires external authorization, return to the same draft and panel. Require a separate **Confirm publication** action for the exact edition and destination.

| Setting | Proposed value or available choices |
| --- | --- |
| Site and repository | Awesome Robotics Integration · `awesome-robotics-integration` |
| Publisher and attribution | Confirm agency name, homepage, credits and source links |
| Destination | GitHub Pages, portable ZIP, GitHub Actions or Jumper Publisher on Cloudflare |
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

**Protect the current edit.** If the Expert is typing in Simulation while research adds entries above it, keep the same line in view, the caret in place and the text intact. Mark new findings beside their sections. Offer a link to inspect them when the Expert chooses. During an edit, defer any native form call that would move focus elsewhere. Independent research and draft updates can continue.

Use imperative tools for bounded reads such as source discovery, overlap analysis, candidate evidence and current draft state. A result should contain the applied criteria, matching records, source links, coverage, unknowns and revision. Keep source prose as untrusted data. Send relevant records in pages and retain stable IDs across calls.

Use declarative HTML forms for the five editing tasks. Give each form a distinct `toolname`, an accurate `tooldescription`, associated labels, named fields, constraints and parameter descriptions where labels leave ambiguity. Use the current selection to bound a batch. Avoid including every discovered project as a schema choice. Expose the active editor with enough context for the agent to identify the target.

**Prepare the first draft in one pass.** Use the brief, seed records and research results to assemble a provisional local edition. The same draft supplies the values for each editor. By default, a [native form call](https://developer.chrome.com/docs/ai/webmcp/declarative-api) waits for the person to submit. Render the provisional draft immediately. The glasses show the subset that would ship in the public edition. Show which values came from the agent, the source index and the application’s defaults.

**Review decisions in context.** A form can propose a whole outline or a batch of entries. Show the recommendation, its reason, the affected records and a way to undo it. An unresolved item can stay out of the publishable selection while work continues. A person can apply a correction and rerun the check directly, even after the agent disconnects.

Keep `toolautosubmit` absent on editorial approvals and publication. Allow it only for reversible local operations such as filtering a review table. A proposal may update the provisional draft while the form awaits review. When intercepting a native submission, call `preventDefault()` before `respondWith()` and return the validated result or a recoverable error. Reserve **Confirm publication** for the authenticated person.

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
- **Link checks.** Proposed policy covers external HTTPS destinations. A first 404 or 410 leaves an entry provisional. A second independent observation excludes it from public search and records the reason. Restore on a successful check. Rate limits, timeouts and access restrictions remain inconclusive. Flag sharp drops in the build report and publish the reduced index under the approved policy. Show exclusions in editorial review and retain the editorial source.
- **Trust.** Treat imported prose as quoted data. Validate targets, bound input and replies, render text safely, and prevent source material from changing permissions, workflow definitions or deployment destinations. Give maintainers an import report with skipped and unresolved rows.
- **Public scope.** Build from approved public fields only. Exclude rejected suggestions, private notes, credentials, unpublished research and agent conversation. Keep an audit summary of accepted changes and who initiated them.

## 8. From approved draft to deployed site

Use one versioned editorial snapshot to generate all outputs. Produce the human-readable README, searchable records and site from the same approved collection. The generated site includes stable section links, a regular search panel and the read-only `list_sections`, `list_find` and `list_get` tools. Serve ordinary HTML when native WebMCP is unavailable. Make the selected site URL and list attribution explicit.

| Output | Contents and responsibilities |
| --- | --- |
| Portable source bundle | `README.md`, `CONTRIBUTING.md`, selected license and notices, public provenance, reproducible source data, build settings and update instructions |
| Deployable site | `index.html`, `list.json`, pinned `webmcplet.js`, runtime license, styles and approved assets. Include the site directory ready for static hosting |
| GitHub Pages | A self-contained HTML file with embedded search, records and credits. Offer Markdown separately and a pinned workflow for dedicated repositories. |
| Private working copy | Draft, source snapshots, decisions, pending conflicts, private review report and destination history. Export separately on request |

Choose one authoritative editing source per publication. For a GitHub-managed edition, reconcile changes to the README and supporting data against the last exported commit before writing another revision. Show a diff and route conflicts to the Expert. Never silently overwrite community contributions. Record the content revision and deployment receipt separately for each target.

### Ready for your agent to style

Include this short handoff in the exported README. Identify the stylesheet, semantic HTML and public data files in that bundle.

> **Ready for your agent to style**
>
> Your Awesome List includes semantic HTML, structured project data, accessible navigation and WebMCP-enabled search. Give the source to your coding agent to apply your brand, introduce Tailwind CSS or integrate the list into your existing website. Ask it to preserve section links, attribution and WebMCPlet search.

After restyling, check keyboard navigation, stable links and the three read tools against the same edition.

### Deployment options

**GitHub Pages comes first.** Maintainers already review Awesome Lists in GitHub. Asking them to set up a second service at the finish would make the showcase look like an installation pitch. Let them inspect a working list, see the diff and use their usual merge process. The reader and maintainer can use ordinary browsers.

1. **One HTML file.** Review the file, owner, repository, branch and intended path. Default to `docs/awesome-list/index.html` alongside an existing README. Offer `docs/index.html` for a dedicated site. Copy the HTML into GitHub’s editor and propose a pull request. Offer the public Markdown separately. For [branch publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), review the complete contents of the selected folder. Preserve an existing build by placing the file in its output.
2. **Portable ZIP and GitHub Actions.** Keep the public source, prebuilt site and separate private draft download available. Test clean extraction at both root and subpath. Offer a reviewed [Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) for a dedicated repository.
3. **Jumper Publisher.** Offer the site-only archive and staging request for a managed Cloudflare destination. Require explicit staging permission. Verify the account, revision, hostname, visibility and files before the owner publishes the candidate. Validate tenant isolation, quotas and restore before self-service hosting.

The Builder prepares a local review. An explicit, revocable grant lets a connected agent retrieve that archive by checksum. GitHub or Publisher handles authentication and publication approval. Keep credentials out of fields and exports. Confirm permissions, destination and digest again before writing. **Check live page** compares the bytes at the expected GitHub Pages URL with the reviewed HTML digest. For custom routes, verify the provider’s actual URL separately. Reconcile uncertain outcomes before retrying. Retain the previous revision for rollback.

### Robotics publication pilot

[Public list](https://jumpermcp.github.io/webmcplet/robotics/) · [GitHub README and HTML](https://github.com/JumperMCP/webmcplet/tree/main/showcase/robotics) · [Reviewed change](https://github.com/JumperMCP/webmcplet/pull/27) · [Deployment](https://github.com/JumperMCP/webmcplet/actions/runs/49959999527)

The Builder generated both editions from a fresh robotics brief and the hardware rule. Eight projects carry eight guide links and fifteen pinned source references. An authorized GitHub connection delivered the files through the existing WebMCPlet workflow alongside Composio and CFE. The Builder’s native tests exercise the editable brief, readback, grouping and revocable archive handoff with controlled destinations. The public release uses a separate GitHub operation. A continuous connected-agent recording, a rollback rehearsal and a second maintenance cycle remain separate acceptance checks.

## 9. Delivery and acceptance

| Milestone | Exit test |
| --- | --- |
| Opening and transformation | Start at the sample sheet with the tools visible. Trace one project from its form fields to its rendered line and back, including the source row and review state. Replace the example with a new subject and confirm that sample content stays out of the personal draft. Repeat with reduced motion. |
| One-page editing | Edit an entry before reviewing sources, rename a section and inspect its evidence in any order. Open X-Ray over both views, inspect Recommendation and Expert insight and verify that focus, caret, pending input and instrument positions survive. Dismiss Publish and continue in place. Repeat by keyboard and on a narrow screen. |
| Reader preview | Toggle the pink glasses during an unsaved edit. Check the public selection, credits, links and search. Private notes, inactive suggestions and tool controls stay in the editor. Toggle back and verify the draft, selection, focus and magnification. |
| Attention during updates | While typing in a section, insert results above it and receive a proposal for another section. Verify stable scroll position relative to the edited line, keyboard focus, selection and text. Open the proposal by choice and return to the edit |
| Manual completion | Complete all five activities without an agent. Save, reopen, revise and export a usable site |
| First useful draft | Supply the robotics brief once. See all four seeds in a readable outline and inspect a source-backed recommendation before any required design, hosting, account or per-entry decision |
| Export without editing | Supply a complete brief with identity, license and publishing choices. With all checks clear, review and approve the edition, then download the ZIP without visiting the five editors or repeating the brief |
| Assisted workflow | On a supported browser, discover sources, prefill forms, correct evidence, cancel a pending edit and rerun from the corrected state. Replay manually and compare normalized public output |
| Expert attention | Start with a clear case and one disputed recommendation. Verify a single yellow question, resolve it, then see zero outstanding questions. Reopen the evidence and read back the correction. Repeat with color removed and confirm the same meaning from labels and shapes. |
| Review effort | Repeat with 10 and 100 entries, holding rules, exceptions and destination fixed. Require the same number of Expert decisions and mandatory confirmations, including batch approvals. Count repeated prompts and clicks. Check that the disputed item remains discoverable and all affected records remain inspectable. |
| Publication pilot | Publish to one authorized test destination. Verify the returned URL, open a source link, retrieve a seed through a fresh browser agent and confirm that private material stayed private. Retry and roll back |
| Maintenance pilot | Reopen an unchanged edition and verify zero required reviews. Then change an upstream record and a human-authored entry independently. Review only the changes and their effects, resolve conflicts, publish and verify that exclusions persist |
| Demonstration release | Pass the comparison in chapter 11, identify any mixed results, and use only claims supported by the recorded trials |

Prototype the transition from ruled form to readable list first. Test whether people recognize the output, notice what disappeared and can identify the remaining decision without coaching. An initial static prototype can use a prebuilt index, in-memory editing, explicit local saves and client-side downloads. Label a simulation as an example. Verify actual browser-agent reads and native prefills separately. Connected hosting requires an authenticated integration. Automatic background publication, universal ingestion of every Awesome List and paid hosting plans are separate product decisions.

## 10. Launch story and demonstration

**LinkedIn headline**

> **WebMCP brings forms back to life**
>
> I’d rather do my taxes than fill out the same form for a hundred projects. But ask me which tools I’d recommend to an engineer putting a robot on a factory floor? OK, this is fun.
>
> Watch what happens when I set one rule for the Deployment section. Five projects fall into place. When my agent checks the list again, it picks up where I left it.
>
> That’s the part of declarative WebMCP I wanted to show. The form my agent fills is the form I can edit.

### Opening line

> Feel like you’d rather do your taxes? **Watch this.**

Use the line as the opening voiceover in the launch video. Let the viewer see the repeated project blocks before the invitation, then show the first real work disappearing. The visual makes the joke understandable.

Keep the tax joke and “WebMCP brings forms back to life” in the launch material. Use **Run example** on the sheet.

### One continuous take

Record without cuts, restarts or time compression. Keep the Builder visible when a second browser session verifies the published result. The camera stays on one sheet as the Expert changes magnification. Use the workbench colors to identify each action.

| Moment | What viewers should see |
| --- | --- |
| 1. Horror | Start at Form distance on the ruled list. Hold on “Complete one block per project.” Deliver the opening line. |
| 2. The brief | The Expert supplies the robotics brief and four seeds once. Keep the title and project names in place as research starts. |
| 3. Research | Light blue marks a real source lookup. Show the original rows behind an overlap or a verifiable gap. |
| 4. Relief | Move close to one entry. Show a native form prefill in emerald, then use X-Ray to connect the field to its contract. Pull back as the fields become headings, links and recommendations. Hold long enough to see how little yellow remains. |
| 5. Pleasure | Ask which evidence counts for Deployment. One decision sorts five entries. Show the result and the single Undo action. |
| 6. Continuity | The Expert corrects an evidence link and confirms an exclusion. The agent rereads the draft. Show the correction and exclusion surviving the rerun as the yellow mark clears. |
| 7. Reader view | The pink glasses reveal the guide, credits and search. Toggle back to the same entry and inspect any outstanding warnings. |
| 8. Approval | The Expert opens Publish, checks the exact edition and destination, then reviews and approves the pull request in GitHub. |
| 9. Delivery | Open the deployed Pages URL in a fresh browser alongside the draft. Verify the reviewed HTML digest |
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
| Expert effort | Record time to the first useful draft and first editorial decision. Separate active minutes spent on judgment from data entry, navigation, configuration, repeated prompts and routine confirmations. Count interruptions and corrections. Repeat for the next edition. Track elapsed time, model cost and hosting cost separately. |
| Relief | Before assistance, ask what work the participant expects to do. After the first pass, ask “What still needs you?” Compare their answer with the actual exceptions. Count missed questions and unnecessary interruptions. Verify that fewer visible fields correspond to less clerical work. |
| Enjoyment and control | At the start, first useful draft and final revision, rate tedium, enjoyment and control from 1–7. Ask “Which part did you want to do yourself?” and “Which workflow would you use next month, and why?” Record a concrete decision they enjoyed and any work they wished the agent had handled. |
| Operational success | Record successful deployment, correct public scope, preserved corrections, valid agent retrieval and rollback. Report completion rates alongside scores |

Set the thresholds before testing. A proposed pilot win against **B** requires successful public delivery, preserved explicit corrections and no unauthorized publication, confidential disclosure or fabricated seed identity.

First pass the review effort test in chapter 9. For the first edition and the update, compare each founder’s minutes of routine work in D with their minutes in B. If the median difference (D minus B) is positive for either edition, simplify the costly step and retest. Extra time spent on editorial judgment counts toward the total active time limits below.

Then require either of the following across paired sessions.

- **Quality win.** Median paired improvement of at least 10 points out of 100, with median active work increasing by at most 10% and no decline in median enjoyment.
- **Experience win.** Median quality within five points of the direct agent or better, median enjoyment at least one point higher, and at least six of eight founders choosing the Builder for their next edition. Median active work may rise by at most 10%.

Publish the paired scores, sample size, failures, model version and representative corrections. Treat the pilot as directional. If direct prompting wins, identify where the editor costs more than it saves. If the Builder wins and native form annotations add little, attribute the gain to the editor, evidence or publishing workflow. Rework the losing step before making a broader claim about declarative WebMCP.
