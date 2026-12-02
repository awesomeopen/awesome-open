# Visual system

The detailed specification remains [site/RETRO-SCRAPERISM.md](../site/RETRO-SCRAPERISM.md).
The exact token values live in [site/design/tokens.css](../site/design/tokens.css).
Update both in one PR when changing the system. The [HTML reference](../site/design/index.html)
demonstrates the system; the current generated production entry point demonstrates
the full application. Historical demo routes do not establish current behavior.

## Current contract

- High-contrast white/cool mist, Prussian blue and dark ink. Restrained scarlet
  directs attention. Saturated color may belong to specimens and jar lighting.
- Półtawski Nowy regular 400 headings and wordmark; Commit Mono ledger, prose and metadata. Automatic optical sizing, restrained tracking, consistent 16/24/32px spacing. Keep bundled provenance and SIL OFL notices.
- Ruled, searchable records and expandable evidence. Dense comparable information
  stays close; do not replace the ledger with generic cards or forced AIDA.
- Plain labeled controls, visible focus, native disclosures, touch/keyboard
  access, readable narrow layouts and a useful no-JavaScript fallback.
- Motion has a purpose, pause control and reduced-motion fallback. No mandatory
  scroll trapping, GSAP pinning, random font changes or theme lotteries.
- Reject parchment/kraft/sepia page treatments, wax-seal controls, fake risk
  stamps and decorative mechanisms everywhere. The older Library brief is a
  historical input, not the current specification.

## Implemented application and bounded exceptions

The seven-jar photographic hero was promoted to production in PR #26. Preserve
its glass/photo layers, original drawn contents, shallow depth, selection light,
brief vapor, pause and reduced-motion behavior. Photographic glass is a deliberate
container treatment; specimens keep FOSSoligy's drawing rule.
Colored jar lighting is decorative, not a status classification. This specific
approved component takes precedence over generic “no glow” guidance.

The header combines the botanical mark, Awesome Open* wordmark and compact search.
Typing filters; search submit jumps to the first result. Two crack stages lead to
inspection on the third click, which restores the glass. Preserve the calmer first
crack stage. Native navigation remains available.

Expanded records use the specimen plate below. Static record pages reuse the B42
route shell and are the complete printable record. Missing
artwork leaves no placeholder. Reviewed alternatives are the evidence grid's last
row. HN states its two-year window in the popup. GitHub star history shows its actual
month range and a visible stale label when awaiting the current window or after
a failed refresh; its popup retains fetch date and source. Repository departure
links name recognized hosts; homepage and unrecognized destinations use “Explore [name]”. ID tooltips name the identifier type: “Registry ID” and
“Folio number”. These four refinements were initially present only in the private
Sites output; this PR restores them to the generator.

Collapsed ledger numbers show the current visible result position, starting at 001
and updating with sorting and filtering. Expanded Folio and Field notes numbers
retain alphabetical catalog position; Registry IDs and permalinks retain URL-based
identity. See [B-PR104-01](decisions/B-PR104-01.md).

The Catalog has no footer; its content and one transparent valley/abyssal image per
load close the About sheet ([B-PR333-01](decisions/B-PR333-01.md)). The rules below
still describe those images: a static masked upper fade and clear reading space. Panoramas keep their native pixel dimensions, centered horizontally and bottom aligned at every viewport width; clip overflow rather than resize. Excess bottom padding is cropped before lossless WebP conversion, with the original source revision/hash, crop rectangle, output dimensions and checksum recorded in footer provenance. Its data notes default
open; the coffee support link has its own paragraph. Black footer metadata
backings are a specific implemented choice.

The site publishes no single-file download of the ledger or the Observatory
([B-PR176-01](decisions/B-PR176-01.md), [B-PR184-01](decisions/B-PR184-01.md)).
Verify copy and evidence changes in the ledger and the static record pages.

The specimen cabinet opens with its search under a mist heading that states its
purpose, and the Catalog carries the WebMCPlet corner button, "Search" over "WebMCPlet",
in the cabinet button's layout and Prussian ([B-PR304-01](decisions/B-PR304-01.md),
[B-PR335-01](decisions/B-PR335-01.md), proposed). Details are
in the [guide](../site/RETRO-SCRAPERISM.md#experimental-cabinet). The cabinet opens from
a scarlet corner button reading "n of 6", stacked above WebMCPlet's button
([B-PR333-01](decisions/B-PR333-01.md)).

## One-screen Catalog (B-PR333-01)

The Catalog fills one desktop screen in three columns, with no top or bottom bar:
a Prussian rail (botanical mark, All and the categories by short name, filters with
their titles merged into the first option, Reset filters, About); the list under
the wordmark and search, one row per project with a one-line description; and one
pane holding the jars, one plate, or the About sheet. ← → and ↑ ↓ step through the
list; Esc returns to the jars. About's tabs open Observatory, Scoreboard and
Spotlight in the pane, without their own header, section navigation or footer.
The current category and project carry a 2px underline, an accented number and a
notch on the column edge, with no fill. Plate head controls have no outlines.
Category names: [B-PR333-02](decisions/B-PR333-02.md). Implementation:
`scripts/build_site.py` (`render_html`), `site/app.js`, `site/app.css`.

## HN candidate and matched series

Collapsed HN sparklines show possible title/URL matches when that collection is
available. They remain part of the drawer toggle; evidence links live in the
plate. The plate overlays the matched subset as narrower scarlet bars on the
same month positions, zero baseline and shared cube-root scale. Gray background
bars and red foreground bars have visible “possible” and “matched” count links;
each opens its own deduplicated evidence list. Color is reinforced by bar width
and text labels. Scoreboard rankings continue to use matched stories.

Existing caches show matched stories alone until broader collection completes.
A missing broader collection is a pending state, never a zero candidate count.
The method disclosure states the window, shared scale, matching rules and the
meaning of the gap between series. Ordinary HN search remains a browsing link;
recorded evidence is the source for each displayed count.

## Review

Check the affected component, not an invented whole-site redesign. For visible
changes check the relevant desktop/narrow states, keyboard/focus, reduced motion,
real asset paths and output modes. Record unavailable browser checks explicitly.
Do not mark a reference “approved” merely because a build succeeds.

## Icons (B-PR101-01, proposed)

Status, link, control and setup icons follow the [icon map](icons.md). Icons
restate a visible evidence label and add no judgment of their own. No
icon artwork is implemented yet. Icons are hand-written SVG, not
Speculative FOSSoligy drawings ([B-PR102-01](decisions/B-PR102-01.md)).

## Specimen plate for every record (B29)

Reviewed aliases sit directly below the Field notes heading, one name per line,
with “Also known as:” on the first line and official source links on the names.
Omit the block when only the canonical display name or no aliases are present.

The expanded record is one plate for all projects; the bounded three-record study
(B13–B15) and its plain restoration (B24) are superseded. Order: Function statement and reviewed prose, the specimen,
feature notes, the specimen label, then the fixed evidence grid
([B-PR158-01](decisions/B-PR158-01.md)) ending with the centered “Explore”
departure on a Prussian band.

- The illustration stands on a decorative contour “floor”, seeded by Registry ID and
  confined to the lower half. Contours encode no data. The floor is drawn only behind a
  transparent cut-out derivative so it never crosses the drawing.
- Artwork retains its 627px canvas-width cap, shrinking to available width without
  changing proportions (a 2:1 downscale for 1254px sources; some sources are 1024px).
  Stored subject bounds compact the vertical field with 8% source-height safety
  padding above and below; the full image remains rendered without clipping. The
  floor follows the subject baseline and the label stays with the specimen. Missing
  or invalid bounds keep the full canvas. A frameless loupe magnifies the displayed
  drawing 2× under the pointer or a tap. No sway: rotating a
  raster blurs it. Opening draws the floor and settles the art once; reduced motion is static.
- Up to two feature notes carry small/tiny enlarged windows of the drawing joined by
  scarlet leader lines from the ground, echoing the jar captions. Notes are sourced
  software facts; no anchors are placed on the drawing.
- The label sits directly below the illustration and is about as tall as its QR
  code: one line per fact at a tight leading, cut with an ellipsis
  ([B-PR333-03](decisions/B-PR333-03.md)). It uses 65% width (a 320px minimum capped at available width for legibility),
  white background, 1px rule border, 2px radius and 0.8 opacity. Links have no
  underline; the QR code has a 2px white border. Without artwork, the label stays
  in normal flow inside the plate.
- Label contents: a QR code of the permalink, “Awesome Open* · Field
  record” (or “Archived on GitHub” when GitHub reports it), name, Registry ID · Folio,
  “Domain:” with every domain, and the permalink “Specimen: Name”. No paper or object
  treatment (B28). Scoreboard places appear once under the Function statement as
  “N Trophies”.
- Section labels are blocks with mist type and no horizontal rules inside the plate;
  spacing and labels carry the hierarchy. “I / Function” and “Explore” are scarlet
  (5.86:1); grid labels II–VI are muted grey (6.9:1). Chart axes remain.
- The project name in the reviewed prose is highlighted on scarlet with white type.
  A Function statement over 90 characters steps down to 24–30px.
- Evidence grid ([B-PR158-01](decisions/B-PR158-01.md)): eight columns of white
  boxes (1px Prussian border, 2px radius) on a mist panel, four below 1100px, one
  below 720px. Fixed rows and numbers: II / Repository record (stars, license,
  created, push; then the timeline), III / Observations & evidence (GitHub stars and
  HN sparklines on a shared baseline, a reserved box, OpenSSF Scorecard), IV / Release
  record, Repository languages, V / Where it runs, VI / Reviewed alternatives in thirds.
  Every box keeps its place and size without evidence and reads “Unknown”; only
  the alternatives row may be absent. Reasons, provider status, windows and sources
  open from a bare “i” in the box corner (native disclosure, one open at a time).
  Reserved boxes are solid verdigris, decorative and hidden below 720px. Serif values
  are 33px. Where it runs chips fill per line: amber run modes, trace install
  methods, emerald platforms, with ink text.
- Repository timeline: a literal timeline of creation, latest release and last push;
  one line, “Repository timeline: Unknown”, when no dates are known. A reviewed exact
  rename date joins it as a marker and a label such as “Renamed: OpenDevin → OpenHands
  (i)”; the “(i)” opens its sources. Unknown/coarse dates and discovery/review dates
  stay in folded secondary evidence. See [B-PR139-01](decisions/B-PR139-01.md),
  [B-PR150-01](decisions/B-PR150-01.md) and the
  [history contract](../site/PROJECT-HISTORY.md). Study:
  [plate evidence grid](studies/plate-grid/README.md).

## Clearer jar glass

Glass uses feathered transparent centers, neutral lifted midtones and retained
rim/base detail. Specimen color is independent. Selected light stays near the foot;
a faint shared rear gradient and short base shadows give the white scene depth.
See B16 and the detailed guide. Source photographs are unchanged.

The second glass pass extends the clear area through shoulders and side walls,
softens dark reflections and reduces contact-shadow density. Specimen color and
room shading remain independent.

The two worn paper stickers remain opaque as independent photographic overlays.
The rear room gradient is broader and stronger; it does not tint the glass layer
or the page globally.

Natural brown cork likewise bypasses the neutral glass correction.

The latest depth direction (B19) supersedes the broad rear gradient: a shallow arc
in actual jar placement, matched footprint shading and short rear shadows. White
space remains clear around the collection. Labels retain their common baseline.

## Observatory snapshot

The `/observatory/` route (B20, redesigned under user-approved B31) uses the
current typography and white/Prussian instrument language for literal snapshot
distributions, HTML bar lists drawn linearly from zero and accessible underlying
tables. The 96px fruit mark is the centered closing mark without a caption
([B-PR333-01](decisions/B-PR333-01.md); formerly the 128px botanical logo, B27); artwork never modifies chart geometry. Filters update distributions and
records together. Whole-collection findings and coverage retain explicit scope.
Layout: [detailed guide](../site/RETRO-SCRAPERISM.md#observatory-instrument-b31-b34-b35);
data meaning: [observatory contract](../site/OBSERVATORY.md); method and contract
changes: [B31 record](../site/OBSERVATORY-REDESIGN.md).
The Observatory top navigation omits the GitHub link (the footer retains it).
Only the first summary metric (Unique projects) uses the selected category’s small
illustration at 88% 0,
without repetition; All/reset has no image. Inner label and value spans use the
existing paper token to keep text legible where art underlaps on narrow screens.

## Category illustrations

The Catalog rail lists category names without illustrations
([B-PR333-01](decisions/B-PR333-01.md)). The rules below describe the former Table of
contents, which paired each category name with its transparent illustration at 48 CSS px. Keep the entire silhouette, a fixed image box and
readable wrapping labels/counts inside the existing native disclosure. The
adjacent text names the link; the image has empty alternative text. Preserve
keyboard selection, current-category marking, narrow layouts and text-only
fallbacks when a category has no artwork. The All link has no artwork placeholder.
Use four columns on desktop, two at medium widths and one on mobile. On hover
or keyboard focus, enlarge the icon to its native 104px canvas, clipped by its
row without changing layout. Use local responsive derivatives and lazy loading.
The ledger closing mark shows the selected category’s medium (207px) image; All
or a category without artwork restores the 96px fruit. Keep the desktop name
column capped at 240px (200px at medium widths), leaving descriptions the remaining
space. Plate evidence headings read “Hacker News stories” and “GitHub stars”.

## Weekly jar occupants

B38 replaces the hardcoded occupant policy after the first saved draw activates.
The seven existing jars and interactions stay fixed. Their left-to-right order
is now original jars 1, 2, 5, 3, 4, 6, 7; each retains its contents and calibrated
geometry, and the narrower column follows the tall vessel at desktop, medium
and mobile widths ([B-PR134-02](decisions/B-PR134-02.md)). A seeded weekly draw selects
only illustrated catalog projects, independent of stars, with an initial four-week
cooldown; the draw is displayed the following week. Assign the seven illustrations
to windows by reviewed body fit, with complete-subject fallback. Protrusions may
clip at photo-traced inner glass walls while original illustrations remain whole. The static `/spotlight/` archive opens from About's Spotlight tab; the hero has no edition link. The archive uses the Observatory route shell
with a specimen tray per edition (B44). See [calendar, evidence and fallback
rules](../site/WEEKLY-DRAWS.md). The original display remains the commissioning
fallback.

## Crisp jar motion (B40)

Use fixed, whole-pixel jar layout dimensions close to the previous resting
composition; the central jar retains its relative prominence. No whole-vessel
scale, perspective or rotation at rest or on selection. Small spring-driven
position changes create parallax between glass, specimen and reflection. Snap
settled offsets to whole CSS pixels and keep the vessel free of ancestor
transforms. Remove glass displacement of the drawing and its idle rotation;
occasional brief translation remains. Preserve the reviewed glass color/opacity,
labels, cork, shallow arc, lighting, lid opening, vapor, cracks and controls.
Pause and reduced motion retain the same jar sizes. The no-JavaScript layout
keeps its existing 300px vessels and readable record links.

## Sibling routes share the Observatory shell (B42)

Every new top-level page starts from the Observatory's header, column, display
heading, scarlet section labels, scope summary, folded detail, closing fruit
mark and Prussian patterned footer. Inside the Catalog's pane the page hides its
header, section navigation and footer ([B-PR333-01](decisions/B-PR333-01.md)). A page built only from a heading and
paragraphs on the ledger stylesheet is incomplete, whatever its content. See the
[route shell](../site/RETRO-SCRAPERISM.md#route-shell-for-sibling-pages-b42) and
the [visual reference](../site/design/index.html), which is maintained with these
rules and lists retired patterns.

## Launch videos (B-PR343-01)

Videos separate content from the video layer. Content is captured footage in
labelled boxes on one neutral dark stage, plus the catalog value check in the
site's style. Captions, labels, clock and tags are neutral white-on-black chips
outside the site's tokens. Details lift out of their source box and return to it.
See [the record](decisions/B-PR343-01.md) and `launch-video/README.md`.

## Ledger copy cleanup (B43)

The top navigation omits GitHub. Repository vitals place creation before push;
labels read “Repository push” and “GitHub release”. Close creation/push timestamps
keep literal marker positions; creation text sits 8px left of its marker and is
right aligned, while push text sits 8px right and is left aligned.
Chart month ranges use non-breaking spaces around an en dash, without the
“oldest at left” caption. Fetch dates remain in retrieval history; fresh metrics
omit the observation sentence while stale/unavailable notices remain visible.
Scorecard coverage ends at “returned”.


## Catalog and Spotlight naming

Page titles are “Awesome Open* Catalog” and “Awesome Open* Observatory”.
Subpage navigation reads Catalog, Observatory, Scoreboard, Spotlight in that order.
The Catalog's About sheet links Submit a project, GitHub repository and coffee support; its tabs open Observatory, Scoreboard and Spotlight ([B-PR333-01](decisions/B-PR333-01.md)).
The weekly draw archive uses `/spotlight/` and the visible page name Spotlight.
Edition labels, current-edition values and anchors use ISO week years/numbers
(`2026-W43`, linking to `/spotlight/#2026-W43`). Its page hides the section jump
navigation and omits the scope and method blocks. Every edition uses the compact
seven-column tray, with category metadata at 10px and -0.05em letter-spacing. Download draw records · Draw contract
sits in the footer immediately above GitHub. The download lives at
`/spotlight/draws.json`; the draw evidence contract and saved dates are unchanged.
See [B-PR134-01](decisions/B-PR134-01.md). The catalog footer puts GitHub immediately before
Top. Its shortened stars note follows the HN note; source evidence remains linked.

The Catalog's evidence downloads include “Where it runs (data)” between
Comparison evidence and Catalog JSON. It links to the combined approved setup
records at `data/deployment_evidence.json`; see the
[download contract](../site/DEPLOYMENT-EVIDENCE.md#downloads) and
[B-PR331-01](decisions/B-PR331-01.md).

## Compact Catalog rows and centered departure contours

The Catalog omits the snapshot/setup explanation beneath Filters. Folded summaries
have no authored padding or minimum height at desktop or narrow widths; folio
numbers retain 4px left padding ([B-PR128-01](decisions/B-PR128-01.md)).
The “Explore” departure uses plain Prussian blue with decorative contours
centered around its link (y=200 in the 1000 × 400 viewBox). The navy texture
remains in the footer only. Asset pixels, filter semantics, contour styling and
clipping are unchanged. See [B-PR129-01](decisions/B-PR129-01.md). The texture also
fills the Catalog rail ([B-PR333-01](decisions/B-PR333-01.md)).

## Settled typography

Półtawski Nowy is the user-directed default at regular 400 for every serif role.
The font comparison is retired. Old serif query parameters are ignored; there is
no selector or preference runtime. Offline editions embed Półtawski and Commit Mono.
See [PREVIEW.md](../site/PREVIEW.md#serif-selection).

Hosted fonts use separate same-origin WOFF2 files; only Półtawski and
Commit Mono are requested. Font failure leaves readable system fallback text. Complete font outlines, provenance and licenses are retained.

Półtawski supports genuine bold 700 when explicitly requested with `font-weight: bold` or `700`. Its existing variable file exposes 400–700; regular 400 remains the default for headings and wordmarks. No extra font download or synthetic bold is needed. Italic cuts are not included.

## Jar callout colors and Inspect link

Jar function text (`.label-ink`) has a `#ffc800` backing; `.jar-metrics span` uses `#D9EEF8`. These are local callout treatments rather than a page palette change. The link reads “Inspect”, with no visible resting border and a 3px solid border on hover or keyboard focus. Reserve transparent border space to avoid layout shift. The third-activation accessible label also reads Inspect. See [B-PR141-01](decisions/B-PR141-01.md).

Body-led wall clipping is proposed in [B-PR143-01](decisions/B-PR143-01.md).

## Observatory shared-name comparisons

Shared-name plates reuse approved project illustrations at the outer edges of
paired introductions, with centered headings and project names. Images retain
their full proportions; missing art adds no placeholder. Catalog links appear
as linked Registry IDs in the regular facts list. Narrow screens stack records.
See the [Observatory contract](../site/OBSERVATORY.md#shared-name-illustrations).

## Scoreboard proposal

The Scoreboard uses the B42 sibling-route shell for six comparative ranking tables.
Each table states qualifying coverage, units and foldable source evidence. A
small outlined cup and place numeral identify shared ranks 1–3. On a plate, one
“N Trophies” link under the Function statement counts the project's places; its title
names each board, place and the snapshot's update date
([B-PR333-03](decisions/B-PR333-03.md)). Existing category-star bolding remains separate.
See [the measurement and weekly contract](../site/SCOREBOARD.md).


### Scoreboard measurement trends

The current tables remain the primary view. Native **Over time** disclosures
add restrained, labeled charts for up to three current leaders per measurement.
Observed series use a 12-month view with monthly ticks; repository creation,
rename occurrences and HN streaks retain their literal date meanings. A single
observation stays a point; unavailable observations stay gaps. Text values and
sources remain readable without JavaScript. Weekly refresh stays underneath an
**Updated** date, with no list of weekly pages or historical trophy collection.
The measurement/history contract is in [SCOREBOARD.md](../site/SCOREBOARD.md).


## Compact Scoreboard rows

Ranking entries use one line with place, truncated project name and numeric
evidence control. Counts open native disclosures styled as plain underlined
links, with marker-free overlays. Units stay in column headers and cache status
stays in the evidence. Current display headings and the omitted coverage section
are recorded in [B-PR234-01](decisions/B-PR234-01.md).

## Experimental specimen cabinet

The proposed cabinet ([B-PR250-01](decisions/B-PR250-01.md))
described in the [cabinet contract](../site/WEBMCP-CABINET.md) sits within the Catalog as
a folded white/Prussian instrument. Ordered ruled rows share human/native-tool
state; a labeled scroll region contains the evidence comparison. Plain Earlier,
Later and Remove controls retain keyboard/mobile access. Existing tokens, fonts
and artwork remain unchanged.

Repository languages use the former reserved box beside Release record: three
leading names, full sourced byte breakdown in the native disclosure, and explicit
unknown/empty/stale states. See the [language contract](../site/REPOSITORY-LANGUAGES.md).

## Collection activity block

The collection block between HN and Scorecard uses `background-color: var(--muted)`
and `color: #fff`. Its compact dated replay fills the box; the whole box is one
named keyboard-operable trigger with an inset white focus outline. There is no
visible heading, caption or `i`. The modal retains its title and Close control,
shows all retained events newest first with stable ties and undated counts last,
and omits the opening explanation, count and bottom download link.
It stays visible on mobile, pauses for interaction and reduced motion, and makes
no sparse/stale judgments. Only four recent events travel in record HTML; the
full chronology loads on demand. See [collection log](../site/COLLECTION-LOG.md).

### HN scale eligibility

The shared cube-root maximum uses broad monthly peaks only from displayable
projects with at least one matched story. Its minimum is one, including when
no project has matches. Zero-match charts within that range share the scale;
above-range charts use their own broad peak and visibly label “Separate scale”
with the maximum. Both normal and comparison SVGs use the same rule. Collected
evidence and matched metrics remain unchanged.

### HN rollover continuity

Retained HN charts show their actual prior month range and “refresh pending”
beside the chart. Counts, evidence links and the published cube-root maximum
remain attached to that range until a complete replacement is available. The
method disclosure distinguishes retained and current scales; current-window
Scoreboard rankings exclude retained-window counts. See the
[rollover and recovery contract](../site/CHART-OBSERVATIONS.md#hn-charts-during-window-rollover).
