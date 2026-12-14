# Disposable design previews

Use a focused branch from current main for each design change; dot remains repository administrator and merge coordinator. Read [the brand reference](../brand/README.md) and [maintenance procedure](../brand/maintenance.md). The named preview branches below are historical checkpoints. Keep catalog/source updates with their existing workflow. Each design proposal is reviewed in a draft PR before a production merge.

## Build a reviewable revision

From a clean checkout of the PR head, using an empty output directory:

```sh
python3 scripts/build_design_preview.py --output tmp/design-preview
```

This uses cached repository evidence, runs the existing static builder, copies the style reference and guide, and writes `preview.json` with the full GitHub source SHA. Open `/design/` in the hosted build to review the proposed system; `/` is the current field-guide implementation from that same revision. The reference is not automatically included in the production publisher.

The command requires a clean tracked working tree and no untracked source files. Commit first; do not stamp a dirty build with a clean SHA. Build outside the source tree or under ignored `tmp/`. To inspect locally, serve the output over HTTP rather than opening individual files with `file://`.

## Production budget and preview validation

PR CI checks the strict size budget immediately after `build_site.py --production`,
including the published hero and all production assets. The hard total includes
every byte. The unchanged remainder threshold excludes artwork and only the exact
HN JSON download, which has its own strict allowance.
Exhibition and jar preview builds then add their review-only pages to the output
bundle. Both builds and the existing browser checks remain required; the combined
review bundle is not the production size measurement. See the
[measured capacity review](HN-PUBLISHED-EVIDENCE.md#multi-year-capacity-plan-november-21-2026).

## Publish the private disposable preview

1. Build the exact PR head using the command above; retain `preview.json`.
2. Use the owner's private ChatGPT Site as a disposable review host. Open its source through the Sites workflow, then replace its static output with this build. Preserve its hosting manifest and owner-only access.
3. Package, push the Site source, and deploy the saved Site version through Sites. The Site's Git commit is a deployment wrapper; `preview.json` identifies the authoritative GitHub commit.
4. Put the clickable `/design/` URL and GitHub source SHA in the PR description. Review at desktop and narrow widths, including keyboard focus. Record any verification limits.
5. New revisions replace the disposable preview. Update the PR's preview SHA before asking for approval. A URL by itself does not identify a revision.
6. After approval, dot merges through the repository's normal process; the existing main-only publisher remains the production path. The preview can then be reused for the next design branch.

This is an operator-driven publishing workflow. Existing CI still uploads its offline `field-guide-preview` artifact. No Sites credentials belong in this public repository or its artifacts. A preview host may be reused, so check its displayed SHA before approving a PR. Do not publish the private preview to GitHub Pages or change its sharing to make review easier.

## Historical studies

The following sections preserve review instructions from earlier revisions. Production promotion at the end describes the current composition.

### Ledger-first review

The current branch migrates the working catalog. Review `/` for the ledger, `/design/` for the system reference, and the three illustrated records (OpenTofu, OpenRefine, OpenSCAD). Missing artwork must leave no placeholder. Check category changes against the top-three labels. Production remains the main-only publisher after PR approval. See `SPECIMEN-ART.md` for Junge's asset handoff.

### Exhibition preview 01

Open `/exhibition.html` for Infrastructure & DevOps: the illustrated subset of the category’s top three by cached stars (zero to three exhibits), the complete category ledger, and expandable evidence records. Bold ledger names identify all of the category’s top-three leaders. `/` remains the complete directory for comparison. Only the preview builder and PR checks include this route; the production publisher does not. The proposed design is not approved for production.

### Jar study / preview 02

Active branch: `design/jar-preview-2`. Review `/jars/jars.html` on the private host. The bundle's `preview.json` identifies the exact source SHA. `jars.html` adds the three-vessel hero above the full current ledger; `index.html` remains the production-shaped control. Use Shadows/Baseline to compare ground treatments. Preview #1 and the ledger review remain at their previous URLs. The jar builder is called only by design-preview builds and PR CI.

### Photographic jar study / preview 03

Active branch: `design/photographic-jars`. Review `/jars-03/jars.html` on the private host. Seven independent photographic glass assets surround replaceable original specimens, tallest centered, shadow-only ground. Hover/focus annotations overlap neighbors; tapping selects before navigation. The previous three-jar study remains at `/jars/jars.html`. Verify `preview.json` for the GitHub SHA.

### Depth motion / preview 04

Active branch: `design/jar-depth-motion`. Review `/jars-04/jars.html`. Pointer proximity and selection bring photographic jars forward from 82% to 110% scale, with shared scene movement, vertical tilt and specimen/reflection depth. Preview 03 remains at `/jars-03/jars.html` for comparison. Native record links, touch/keyboard controls and reduced-motion fallback remain available.


### Underlight and life / preview 05

Active branch: `design/jar-depth-motion`. Review `/jars-05/jars.html`. Hover/focus/tap adds underlighting, limited opening of removable lids and a brief vapor release. Contents make small staggered movements while idle. Pause motion and reduced-motion settings stop decorative animation. Preview 04 remains available for comparison.


## Production promotion
The production publisher runs build_site.py --production, composing the reviewed seven-jar hero into index.html with the current catalog and all evidence cards. Production has no preview title or noindex directive. PR Chromium checks exercise index.html, including jar interactions. The private Site root mirrors this build for review; historical preview subdirectories remain available.

<a id="opt-in-serif-comparison"></a>

## Serif selection

The font comparison is retired. Półtawski Nowy is the settled serif at regular 400
on hosted pages and offline editions; Commit Mono serves body text and controls.
There is no selector, preview script or stored preference. Old `?serif=` URLs are
harmless: all values use Półtawski, while ordinary filters and fragments still work.

Hosted fonts are two same-origin WOFF2 files, with no remote font-service requests.
Font CSS and tokens are content-versioned. Failed fonts leave readable system
fallbacks. No JavaScript is required for typography. Półtawski remains 124,040 bytes;
Commit Mono remains 86,748 bytes. No font outlines or character sets changed.

The maintained historical Observatory mock embeds both fonts and complete licenses
and rebuilds with current typography;
its original design remains documented in the historical source. See
[base provenance](vendor/FONT-PROVENANCE.json) and
[Półtawski provenance](vendor/serif-preview/provenance.json).

Półtawski supports genuine bold 700 through its existing 400–700 variable range,
without another download or synthetic bold. Regular 400 remains the default for
headings and wordmarks. Italic cuts are not included.
