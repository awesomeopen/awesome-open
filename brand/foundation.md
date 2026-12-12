# Foundation

## Purpose and scope

Awesome Open* catalogs software whose names begin with Open, including documented
expanded names. The prefix establishes eligibility. `CONTRIBUTING.md` governs current inclusion.
Older descriptions claiming an exclusively vetted, maintained open-source list
must not override that policy.

The field guide helps readers inspect a project's function, official sources and
available evidence. Working audience definition: people comparing software and
following those sources, especially developers and self-hosters, and curious
browsers exploring the catalog and its specimen world without a specific tool in
mind. This framing was confirmed by the owner.

The owner-approved [667-project ceiling and Field Notes direction](../PRD/2026-12-05_Catalog-ceiling-and-field-notes.md)
adds editorial selection after eligibility. Implementation, membership moves and
hosted-task handoff await the staged rollout; current operating rules remain in
force until then. See the [editorial decision](decisions/B-PR450-01.md).

## Name and metaphor

- Brand spelling: **Awesome Open***, with the attached asterisk. In Markdown,
  escape the asterisk when necessary to preserve it as a literal character.
- **Genus Open*** is the field-guide framing, not a replacement project name.
- **Retro-Scraperism** names the interface/graphic language.
- **Speculative FOSSoligy** names the drawing language; retain that spelling.
- The specimen concept is fixed. Software records can be inspected like
  specimens. The artwork may suggest a function; it must not invent scientific
  classifications, motives, ancestry or diagnostic certainty.

## Voice

Use neutral, terse, matter-of-fact language. Put the result or action first. Use
ordinary labels for controls and evidence. Keep the visual strangeness in artwork
and organization; do not turn it into elaborate prose, personal interpretation,
fake archival secrecy or closing taglines. The detailed writing contract is in
[Retro-Scraperism](../site/RETRO-SCRAPERISM.md#writing-style-and-voice).

Examples: “Detected license”, “Last repository push”, “Reviewed alternatives”,
“Official source (GitHub)”. Avoid “license sincerity”, “active metabolism”, and
“forks of war” as unsupported classifications. Show a missing value as “Unknown”.

## Evidence contract

Copy uses the meaning column. The last column is a review checklist: reject a
change that implies one of those readings, and keep the list itself out of copy.

| Observation | Meaning that must be preserved | Readings it does not support (review only) |
| --- | --- | --- |
| GitHub license detection | GitHub license metadata | Independent legal review |
| Stars / category top three | Count/ranking within that category | Endorsement or quality |
| HN submissions / 2y | Broad title/URL candidates with a separately labeled matched subset | Verified attribution of every candidate, sentiment or adoption |
| Monthly stars retained at fetch | Retained stars in the cached history, with its qualifications | |
| Last push / repository creation | Repository timestamps | Project health or birth |
| Alternatives | Reviewed use-case comparison | Descent or feature parity |
| Registry ID | Stable canonical-URL identity | Display position |
| Folio number | Alphabetical position in the generated edition | Identity |
| Archived on GitHub | The owner's GitHub archive flag | Quality, safety or abandonment verdict |
| Detected license “Unknown” | No SPDX license detected (including NOASSERTION/OTHER) | “No license” |

Release, Scorecard, function-summary and deployment evidence retain their own
source and review contracts. A design change must not erase uncertainty or
retrieval provenance to make a card cleaner.
