# WebMCPlet standalone release, Catalog integration and Composio showcase

Current work is tracked in [issue #570](https://github.com/awesomeopen/awesome-open/issues/570); retain this document for acceptance and historical evidence, not as a separate backlog.
The destination for WebMCPlet is [JumperMCP/webmcplet](https://github.com/JumperMCP/webmcplet). Publish the reusable tool there. Awesome Open* will install its first standalone release using the public instructions and supply its own list data. A second installation will demonstrate the Markdown path on a pinned revision of Composio’s Awesome Claude Skills.

**Status, November 29, 2026.** The repository choice is settled. The release, Catalog switch and public showcase are planned. [Original proposal](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-04_WebMCP-for-Awesome-lists.md) · [Research](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-06_WebMCPlet-research.md) · [Listings handover](2026-11-10_WebMCPlet-listings-handover.md)

## 1. Release WebMCPlet from JumperMCP

1. Confirm write access to the destination and inspect its default branch. Extract the history of `webmcplet/` from a full Catalog clone with `git subtree split` or `git filter-repo`. Import it at the new repository root, retaining attribution, the MIT license and copyright, examples, tests and changelog. Integrate with any existing destination history through review.
2. Bring over the generic adoption check and importer scoring script from the Catalog’s `scripts/` directory. Adjust their paths, fixture setup and README references. Keep the Catalog-specific integration tests with the Catalog.
3. Package the runtime, CLI, importer, preview server, optional `github.js` helper and license together. Update the README download and checksum examples to use the standalone release. In a clean directory, follow those instructions, import the example README, validate its JSON and open the local preview. Run `node --test test/*.test.js` and `node build.cjs version`.
4. For the unchanged runtime, publish `v0.3.0` with a downloadable bundle, SHA-256 checksums and the originating Catalog revision. At [Catalog revision 625bf59](https://github.com/awesomeopen/awesome-open/tree/625bf596c90e6c8fe36d4bc5e5d978af27d4f6a9/webmcplet), the runtime identifies itself as 0.3.0 and matches its [changelog checksum](https://github.com/awesomeopen/awesome-open/blob/625bf596c90e6c8fe36d4bc5e5d978af27d4f6a9/webmcplet/CHANGELOG.md). If the runtime changes before publication, assign a new version and checksum. Preserve the original [webmcplet-v0.1.0 release](https://github.com/awesomeopen/awesome-open/releases/tag/webmcplet-v0.1.0) at its published URL. Intermediate versions remain documented in the changelog.

**Release check.** Repeat the clean-directory install from the published asset. Its runtime checksum, CLI version and changelog must agree. This tag becomes the Catalog’s first pin.

## 2. Install the release in Awesome Open*

The Catalog already produces schema-1 data from its curated records. Keep [the Python adapter](../scripts/build_webmcplet_list.py). Two lines in [the site generator](../scripts/build_site.py) need the runtime’s source path, one to hash the script URL and one to copy the bytes. The generator also writes the public JSON.

| Responsibility | Change in the Catalog PR |
| --- | --- |
| Install | Copy the released runtime and MIT license into a vendor directory using the adopter instructions. Record the release URL, tag, source commit and SHA-256. Verify the digest in CI. Review upgrades as pin changes. A checkout can then build offline. |
| Publish | Use the vendored file for both hashing and copying. Keep the public paths `webmcplet/webmcplet.js` and `webmcplet/list.json`, the existing script attributes, and the four `cabinet_*` tools wired into the optional assistant. |
| Test | Point the Catalog adapter, site and browser checks at the installed runtime. Validate the generated JSON, normalized IDs and project links. Update the path trigger in `.github/workflows/update-stats.yml`. Move remaining product-only test callers to JumperMCP before removing their local dependencies. |
| Redirect readers | Once the release and consumer build pass, replace the old product source with a short README linking to the standalone repository and install instructions. Keep historical release URLs usable. |

**Acceptance.** Build from a clean Catalog checkout. Compare the served JS bytes with the released checksum. From the built site, use the panel and exercise `list_sections`, `list_find` and `list_get` on a real Catalog entry. Check the Catalog’s own tools and specimen links as well. A rollback restores the preceding runtime and its matching pin in one reviewable change.

## 3. Showcase Composio’s Awesome Claude Skills

Host an independently maintained static preview under JumperMCP’s control. A maintainer should be able to open the link, search for a skill and inspect its source before deciding whether to adopt it. GitHub renders the upstream README. The interactive panel and agent tools run on the preview’s HTTPS page.

### What the current importer sees

At [Composio revision be2a406](https://github.com/ComposioHQ/awesome-claude-skills/tree/be2a406907dbc61b73e6827ded415c96139d13a2), WebMCPlet 0.3.0 imports **76 items in 16 sections** and reports **118 skipped links** from the full README. The output passes `build.cjs check` and includes resource and community sections. Three details determine what a useful demo can show.

- Within the README’s Skills section, 23 of 101 relative bullet links have targets in that checkout. The other 78 point to absent paths. `./webapp-testing/` and `./mcp-builder/` resolve. `./gmail-automation/` does not, even with `composio-skills/` prepended. The artifacts-builder entry already links to an absolute external URL. [Source README](https://github.com/ComposioHQ/awesome-claude-skills/blob/be2a406907dbc61b73e6827ded415c96139d13a2/README.md)
- The checkout separately contains 832 files matching `composio-skills/*/SKILL.md`. A README import reads Markdown entries. Indexing those on-disk skills takes a directory scan and an explicit decision to include them. [Skills directory](https://github.com/ComposioHQ/awesome-claude-skills/tree/be2a406907dbc61b73e6827ded415c96139d13a2/composio-skills)
- The automation groups use standalone bold labels such as **CRM & Sales**. The importer currently recognizes Markdown headings for hierarchy.

### Importer and panel work

| Priority | Work | Acceptance example |
| --- | --- | --- |
| First preview | Add repository-relative links to the Markdown importer and preview CLI. Accept an explicit base URL. For a GitHub checkout, resolve relative to the README directory, inspect the pinned tree and emit the correct file or directory URL. Keep fragment-only navigation out of results. Report unresolved entries with their source line and reason. | Webapp Testing opens its real directory at the pinned revision. The missing Gmail path appears in the import report. An external skill keeps its original URL. |
| First preview | Add heading-subtree selection, including `--exclude-sections`. The demo can select the Skills subtree or exclude Resources and other non-skill sections. Preserve nested skill categories. | MCP Builder appears in Development & Code Tools. Official Documentation and Join the Community produce no skill results. |
| First preview | Offer a verified direct link to `SKILL.md` when the file exists. Use optional declared fields for skill-specific data. Add a copy button only for a project-documented installation command with a known target environment. | A visitor can open Webapp Testing’s instructions. Any install snippet is displayed and copied as text. |
| Expanded catalog | Build an optional checkout adapter for `composio-skills/*/SKILL.md`. Record origin and use the verified target to deduplicate entries also named in the README. Declare a filterable field for a documented distinction such as README skills versus directory automations. | A directory-only skill can be found by name. The build reports README entries, directory additions, overlaps and unresolved paths separately. |
| Panel filters | Expose declared `filter: true` fields in the panel as keyboard-accessible pills or a selector. Use the existing `list_find.filters` semantics. | Selecting and clearing an automation filter updates the results. The same query and filter return the same items through the tool and panel. |
| Optional hierarchy | Recognize standalone bold or italic group labels inside explicitly configured sections. Keep prose emphasis and fenced examples out of the section tree. | **CRM & Sales** becomes a child of App Automation via Composio when the option is enabled. |

### Publish and share

1. Build a project Pages site from the pinned upstream checkout and tagged WebMCPlet files. Start with the README-focused preview. Record the upstream commit, runtime release, coverage and unresolved-link report. Credit Composio and link to the original list and each skill. The README identifies the repository license as Apache 2.0 and directs readers to individual skill licenses. Preserve relevant notices for material the demo redistributes.
2. On the live URL, find Webapp Testing, open its instructions, then record a short clip of a WebMCP-capable agent listing sections, finding the skill and retrieving its details. Verify ordinary panel search separately. Label the page and clip as a JumperMCP demo and name the client tested.
3. Share the preview and clip in the [Composio community Discord](https://discord.com/invite/composio). Open one [GitHub issue](https://github.com/ComposioHQ/awesome-claude-skills/issues) with the demo, source revision and a concrete question about interest in a Pages integration. Link the discussion and issue. Offer a small upstream PR for Actions or Pages after maintainer interest.
4. For wider distribution, share the working example on LinkedIn or from the JumperMCP account on X. Use [Composio’s contact page](https://composio.dev/contact) if a broader partnership discussion develops. Coordinate external posts through the project owner. Record upstream adoption when a maintainer deploys the integration.

## Distribution and later extensions

- After the standalone release, update the [listings tracker #316](https://github.com/awesomeopen/awesome-open/issues/316). Recheck the existing list submissions, including [Webfuse #46](https://github.com/webfuse-com/awesome-webmcp/pull/46), [webmachinelearning #79](https://github.com/webmachinelearning/awesome-webmcp/pull/79) and [yigitkonur #27](https://github.com/yigitkonur/awesome-webmcp/pull/27) and [#28](https://github.com/yigitkonur/awesome-webmcp/pull/28). Follow the handover’s approval process for external edits. The separate repository URL also enables a WebMCPlet submission to WhatWeMade. Domain-based Catalog listings continue to use the Catalog site.
- Document the accepted Markdown forms and publish a lint report with skipped entries and validation errors. Use the Composio revision above and the existing open-source-mac-os-apps importer fixture for regression checks.
- Package the demonstrated build as a reusable GitHub Action. Produce a validated JSON file and static assets for sites with their own deployment pipeline. Offer a separate Pages deployment example, tested under a project subpath.
- Keep schema 1 and the three read-only tools as the public contract. JSON and CSV adapters can follow once a second input format has an adopter or a representative fixture.

Original proposal by WebMCPlet Brücke (AI).
