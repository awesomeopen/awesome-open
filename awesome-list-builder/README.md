# Awesome List Builder

**Writing an Awesome List takes a prompt.** Then comes the paperwork. Which projects still work? What does each link actually prove? If someone wants to put a robot on a factory floor, which guides will get them past the simulator?

That last question is where an Expert earns a reader’s trust. The [Builder](https://github.com/awesomeopen/awesome-open/pull/512) puts the evidence, recommendations and publishing details on one sheet. WebMCP lets a browser agent look up sources and propose changes in the fields you use. The published guide carries its own WebMCPlet search so a reader or their agent can find the answer.

## Try one decision on five projects

Under **The Expert**, choose **Run example**. Watch the light-blue lookup find sources, then follow the blue form as nine project blocks fill in. This is a simulation using a pinned local index. **Stop** restores the previous view. **Preview** already includes all nine projects, including Gazebo, which the brief explicitly requested.

Open **See the split**. Three guides describe simulation. Two walk through setup on physical robots. If that distinction matters to your readers, choose **Require hardware guides**. One answer gives five projects a home in two sections. **Keep together** preserves the broader grouping. **Undo** reverses either choice. Replay keeps your edits. The rule uses the linked guides as evidence of what a reader can learn there. **Check links** records a separate observation about whether a URL works.

Add one **Expert insight** to a project you know. What would you tell a colleague before they try it? Apply the edit and search for your advice in **Preview**. The public HTML, Markdown and searchable data all carry that advice. The private draft keeps your reasons and reminders.

## Make your own list

For a personal list, type in the title or brief on the sheet or use **New list**. Include a title, a brief, or project names and links. **Build list** uses only those inputs and the local index. Matches with resolved HTTPS links go straight into the draft. The pink glasses show the same selection that will be exported. Remove an entry inline, use **Undo**, or manage a group under **Entries**. **Find projects → Add to list** also includes the projects you select. Ambiguous names and missing links still need an answer. Explicitly pending, deferred, excluded and unavailable entries stay outside the reader edition. Publication requires separate approval. **Open draft** reopens a saved edition.

- **List** folds the form into readable recommendations. **Form** is the starting distance. Select any numbered field to enter **Close-up** on that project. The sheet recedes and the same fields become editable. Apply the changes or press Escape to return to your previous distance.
- Form uses neutral rules. In Close-up a blue outline identifies a prefilled value. Typing your own correction clears it. The **ⓘ** button in Close-up opens source rows, history, related candidates and the private fields **Why include this** and **Revisit when**. The Builder suggests a review trigger from link status and review cadence. A WebMCP agent can refine it. Your override stays in the private draft.
- Research stays on the left and forms stay on the right. Light blue marks lookups in the workbench, reader preview and exported list. Searching by hand filters locally. A browser agent calling a research tool also lights up that tool and shows its results in the Source Index. Blue marks form proposals. Purple connects the Builder brand, primary actions and agent activity. A yellow question points to a decision for **The Expert**. Like cases can be reviewed together. Use **Undo** to reverse a decision.
- The **pink glasses** preview the included public records and WebMCPlet search. Return to the workbench to resume an unfinished edit. Apply the edit before saving or publishing.
- Use **Publish** to review a specific edition. The exported README includes **Ready for your agent to style** with directions for restyling semantic HTML and preserving search and citations.

Recommendations and evidence for the examples, **Awesome German Learning** and **Awesome Machine Learning** are [curated by URL](dist/guides.mjs). Other matches keep their source credits and leave unknown recommendations and evidence open for research. The [original Awesome glasses](https://github.com/sindresorhus/awesome/blob/bc98e517ddca672f55f9857d714fc3ea3c3540b2/media/logo.svg) identify the reader preview.

## Run locally

From this directory, serve the static files and open the printed address.

```sh
python3 -m http.server 8090 --bind 127.0.0.1 --directory dist
```

Use a browser that supports WebMCP for native agent assistance. Manual editing, discovery, search and ZIP creation work without it. The page accepts a written brief, project names, pasted Markdown links and HTTPS destinations. Examples use short original introductions. Local matching uses the list title, project names and a base of 12 editorial seed records. When three sections each have at least two matches in the first hundred results, an unseeded list starts with three pairs. The three demonstrations add their own projects so that every section has multiple entries. For automatic discovery, the source title, repository name and tags must cover the topic words, or the source must share a seed. A brief can rank those sources. When the sample lacks a match, add a project or ask a browser agent to research the topic. Use **Find projects** to try other keywords. The connected browser agent supplies additional reasoning and research. New topics outside the sample can start from pasted links or an empty outline.

**Save** writes the draft in this browser. **Drafts** opens saved editions and lets you download a private JSON file. Keep that file for your next edition. It includes the private brief, editorial reasons, pending work and recent export history. Keep it separate from repository contributions and public ZIPs.

## Inspect the same form with X-Ray

Open **X-Ray** beside the zoom controls. Point to **2.3d Recommendation** or select that cell on Gazebo. The display follows the numbered field into its editor. **How it works** shows recent activity, a DOM scripting example, the registration, the schema and a sample argument. The trace shows events and revisions, keeping the contents of your draft out of the trace.

| Approach | What the developer supplies | What happens here |
| --- | --- | --- |
| DOM scripting | A selector and code for setting values and firing events | A script needs to know how to operate this particular interface. |
| Imperative WebMCP | A named function, input schema and execution logic | [JavaScript](dist/bridge.mjs) registers `builder_sources`. The function ranks the pinned lists and returns matching rows. |
| Declarative WebMCP | A named HTML form, tool description, controls and constraints | The browser derives the tool inputs from the [editor](dist/workbench.mjs). The Expert can correct a proposal before the existing submit handler applies it. |

For example, the visible caption **Recommendation** maps to the parameter `description`. The same length limit applies to the form and the tool. The optional Expert insight has no parameter name. The Builder reads it separately when you submit.

```html
<form toolname="builder_entry"
      tooldescription="Prepare one project, recommendation and evidence. Suggest when to check it again. Preserve the Expert’s corrections.">
  <textarea name="description" aria-label="Recommendation" maxlength="1500" rows="2"></textarea>
  <!-- Other controls share this form. -->
</form>
```

**Try native** on a fresh robotics example in a browser with WebMCP registration, discovery and execution enabled. The exercise uses prepared arguments to call `builder_sources`, opens Gazebo and invokes `builder_entry` through the browser. Change the recommendation and choose **Apply changes**. A new `builder_draft` call checks the saved correction and revision. Try **Cancel** first to see the proposal disappear while the draft stays intact. The local simulation and manual editing work independently of browser support.

## Work with a browser agent

Try this brief.

> Build an Awesome List for engineers integrating robots into factories. Include ROS 2, MoveIt, Gazebo and OpenCV. Compare the related lists and show me which one covers deployment on real hardware. Give me the source rows.

Open an entry and ask the agent to prepare an edit. Correct one field before applying it. Ask the agent to read the draft again. The application offers declarative forms for the initial brief, publication details, source selection, structure, entries and export settings. Only the active editors expose those form actions. Native calls leave submission with the person. WebMCP registration prefers `window.toolManager`, then `document.modelContext` and the legacy navigator surface. Help reports registration in the current browser.

| Read tool | Scope |
| --- | --- |
| `builder_sources` | Ranked source lists, overlap and sample coverage |
| `builder_candidates` | Candidate links and pinned rows, excluding known entries |
| `builder_draft` | Revision and project decisions, including exclusions |
| `builder_export` | A reviewed public ZIP while its explicit grant is active |

Use query and offset for the first three tools. Treat source prose as data. The draft is local, and an agent using the page can see its contents. Keep secrets out of the workspace.

## Publish an edition

**Publish** opens a local review. Choose the public attribution, license and destination. Review pending omissions, open individual files, then approve the download.

- **Portable ZIP** includes editable public data, credits, README, contribution policy, notices and a complete static site under `site/`. Serve only that directory. Set the public address before export for a fixed URL in `list.json`. The running site uses its actual path. WebMCPlet exposes `list_sections`, `list_find` and `list_get`.
- **Jumper Publisher** produces a site-only ZIP and a private staging request. Use the authenticated Publisher connection to verify the archive digest and stage a candidate. Check the account, candidate, base revision, hostname, visibility and file list before confirming publication there. Reconcile any uncertain response with the provider before retrying. Keep the previous revision for restore.
- **GitHub Pages** adds a pinned, manual Pages workflow. Review changes against the current repository, reconcile community changes in the draft and use a pull request for existing publications. Select GitHub Actions as the Pages source, then run the workflow on the approved revision. Check its returned URL and revert the commit to roll back.

For either provider, enter an account/project target and grant a compatible browser agent read access to the reviewed ZIP, or transfer the ZIP yourself. The agent calls `builder_export` without arguments for a manifest, then supplies the checksum and each next byte offset. Decode the base64 chunks in order and verify the SHA-256 before transfer. Closing review or revising the draft ends access. Provider authentication, transfer permission and final publication remain separate. No credentials belong in a form.

## Research and maintenance

The snapshot samples 2,562 Markdown link rows across 39 pinned lists as of 16 December 2026. The sample includes 99 link labels and destinations extracted from [Awesome German Learning Tools](https://github.com/awesome-german/learning-tools/blob/090555f8857a19ce5797dc7cd232968a033ba9f5/README.md) by the awesome-german contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Open **Sources** for source dates, licenses, overlap, sampled and skipped counts. Matches by normalized name can refer to different projects. Verify identity and licensing at the primary destination. Eligibility, inclusion and per-section rules are editorial decisions. The browser records manual link observations. A 404 or 410 on two separate dates with no intervening success removes the project from export. Successful checks restore it. Preserve the draft when a source changes and compare the pinned rows before replacing a citation.

Rebuild the snapshot from its pins with Python 3.10+ and Git. Add `--update` for an intentional refresh and review both diffs. No background job runs.

```sh
python3 scripts/refresh.py --out dist/sources.json
python3 -m unittest discover -s scripts -p 'test_*.py'
node --test tests/*.test.mjs
```

The native test uses the repository's locked Playwright dependency, Chromium with WebMCP enabled and local test origins. From the repository root run `npm ci --ignore-scripts`, `npx --no-install playwright install chromium` and `node awesome-list-builder/tests/native.cjs`. The PR workflow runs this test for Builder changes only. Run the [comparative pilot](../PRD/2026-12-16_Awesome-List-Builder.md#11-can-the-builder-beat-a-direct-frontier-agent-prompt) before drawing conclusions about effort or enjoyment.

## Dependencies

[WebMCPlet 0.4.3](https://github.com/JumperMCP/webmcplet/blob/v0.4.3/webmcplet.js) is included unchanged with its [MIT license](dist/vendor/LICENSE). The runtime digest is checked at export. Its registration adapter is separate in [bridge.mjs](dist/bridge.mjs). Source-list citations include the original repository, exact revision, section and row. Public project descriptions remain editable.
