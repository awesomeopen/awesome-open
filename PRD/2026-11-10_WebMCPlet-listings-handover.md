# Handover: WebMCPlet and Awesome Open\* listings

- **Date:** 2026-11-10
- **Owner:** Project owner, GitHub [@snlr308](https://github.com/snlr308)
- **Agent:** a personal-assistant agent, such as Muse, working on the owner's behalf
- **Related:** [WebMCPlet PRD](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-04_WebMCP-for-Awesome-lists.md),
  [research notes](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-06_WebMCPlet-research.md), [WebMCPlet README](https://github.com/JumperMCP/webmcplet#readme),
  [CHANGELOG](https://github.com/JumperMCP/webmcplet/blob/main/CHANGELOG.md), [standalone releases](https://github.com/JumperMCP/webmcplet/releases)

Your job is to get WebMCPlet and the Awesome Open\* Catalog listed in the directories
and curated lists where people look for WebMCP tools, to keep those listings accurate,
and to find new places to list them. The owner delegates this work to you: within the
limits below, you submit, update and follow up without asking. Record everything in one
tracking issue so the owner can read the state at any time.

## What you list

| Subject | What it is | Link | Where it fits |
| --- | --- | --- | --- |
| WebMCPlet | An MIT-licensed, dependency-free script that gives a curated list read-only WebMCP tools and a search panel on the list's own page, from one generated JSON file | [JumperMCP/webmcplet](https://github.com/JumperMCP/webmcplet) | Curated lists of WebMCP libraries and tools |
| Awesome Open\* Catalog | A catalog of software named Open; its page exposes WebMCP tools for searching, inspecting and comparing projects | [awesomeopen.github.io/awesome-open](https://awesomeopen.github.io/awesome-open/) | Directories of sites with live WebMCP tools; curated lists' demo sections |

Take every claim from these sources, in this order: the [WebMCPlet README](https://github.com/JumperMCP/webmcplet#readme),
the [CHANGELOG](https://github.com/JumperMCP/webmcplet/blob/main/CHANGELOG.md), the [Cabinet contract](../site/WEBMCP-CABINET.md)
and the [research notes](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-06_WebMCPlet-research.md). Re-read them before each
submission or update, because they change.

For WebMCPlet, verify version-specific claims against the published standalone
release and its tagged README and CHANGELOG. For the Catalog, use the
[vendored-package record](../webmcplet/README.md), the Cabinet contract and the
live page to verify its runtime, tools, assistant and origin-trial state.

The [research notes](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-06_WebMCPlet-research.md) retain the Catalog's
ChatGPT web UI tool checks from 2026-11-06 and 2026-11-10. Keep those dates with
any claim based on that testing; verify other clients separately.

## How to write a listing

- Follow the venue's own format, category names and length limits exactly.
- Say what the thing is and does, in the venue's register. Use the one-line description
  in the table above, shortened if needed. No superlatives, rankings or comparisons with
  other projects.
- Keep labels literal: "read-only tools", "tested with ChatGPT's web UI", "opt-in
  assistant". Describe untested clients as untested, or leave them out.
- Name the license (MIT for WebMCPlet; the catalog content is CC0-1.0, see
  [LICENSE.md](../LICENSE.md)).
- [open-source-mac-os-apps](https://github.com/serhii-londar/open-source-mac-os-apps)
  was a local test fixture only. Never present it as an adopter, user or endorser.
- Where a venue asks who submits, say an AI agent submits on the owner's behalf. Follow
  any venue rule on AI-generated contributions; if a venue forbids them, skip it and
  record why.

## Venues found so far

Checked 2026-11-06; verify each before acting. Details are in the
[research notes](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-11-06_WebMCPlet-research.md#alternatives-and-adjacent-resources).

| Venue | Subject | Route | Starting state |
| --- | --- | --- | --- |
| [WebMCP Directory](https://webmcp.com) | Catalog | URL and email form; it scans live tools and reviews sites | To submit |
| [Browser Use directory](https://browser-use.com/webmcp) | Catalog | None stated; built from scans | Check whether the Catalog is listed; find a route if one exists |
| WebMCP Registry (`webmcp-registry.dev`) | Catalog | DNS TXT verification, then a sync CLI | Blocked: a `github.io` project site has no DNS control. Record and skip |
| [webfuse-com/awesome-webmcp](https://github.com/webfuse-com/awesome-webmcp) | Both | Pull request | To submit |
| [webmachinelearning/awesome-webmcp](https://github.com/webmachinelearning/awesome-webmcp) | Both | Pull request | To submit |
| [yigitkonur/awesome-webmcp](https://github.com/yigitkonur/awesome-webmcp) | Both | Pull request | To submit |
| [Leanmcp/awesome-webmcp](https://github.com/Leanmcp/awesome-webmcp) | Both | Pull request | To submit |
| [ilkerulusoy/awesome-webmcp](https://github.com/ilkerulusoy/awesome-webmcp) | Both | Pull request | Low priority: 2 stars on 2026-11-06 |

For a curated list on GitHub: read its README and CONTRIBUTING, pick the section that
matches the subject, add one entry per subject in the list's format, and open one pull
request. Check that the list is active (a push or merged pull request in the last six
months) before spending effort on it.

## The tracking issue

Use [issue #316, "WebMCPlet listings"](https://github.com/awesomeopen/awesome-open/issues/316),
and keep its top post as the current table:

| Venue | Subject | State | Link | Last checked | Next action |
| --- | --- | --- | --- | --- | --- |

States: `to submit`, `submitted`, `changes requested`, `listed`, `declined`, `skipped`,
`blocked`. Add a dated comment for each action: what you submitted, the reply you got,
what you changed. Write in the same literal style as the listings. The issue is your
memory between runs; read it first every time.

## Schedule

- **Weekly:** check every `submitted` and `changes requested` entry. Answer reviewer
  questions and make requested edits within these rules.
- **Release follow-up:** during the existing routine, check for new published
  [standalone releases](https://github.com/JumperMCP/webmcplet/releases) (`v*` tags),
  update listings that name a version, and recheck facts against that release's CHANGELOG.
- **Monthly:** confirm each `listed` entry is still present, links resolve and the text
  still matches the sources; fix drift. Then search for new venues.
- **Repository links:** use [JumperMCP/webmcplet](https://github.com/JumperMCP/webmcplet)
  for WebMCPlet and correct old in-catalog links under the existing venue and
  approval rules. Issue #316 tracks outstanding updates.

## Finding new venues

Look for curated lists, directories and registries of WebMCP tools, libraries, demos or
sites with live tools, and for awesome lists on browser agents or MCP with a WebMCP
section. Add a venue to the issue when it is active, accepts submissions, and a
WebMCPlet or Catalog entry fits its stated scope. Record rejected candidates with the
reason, so they are not reconsidered every month.

## Ask the owner first

Comment in the tracking issue and mention @snlr308, then wait, when a venue or reply:

- asks for payment, a paid tier, a contract or terms that bind the owner;
- needs an account in the owner's name, identity verification, DNS changes or a domain;
- asks for changes to WebMCPlet's code, the Catalog or this repository;
- disputes a claim, reports a bug or security problem, or raises a rights question;
- offers a partnership, interview, feature or other contact beyond the listing.

## Never

- Change files, settings, secrets or pull requests in this repository; your only write
  here is the tracking issue.
- Ask other list maintainers to adopt WebMCPlet, or deploy it to anyone's site; the PRD
  keeps that with the owner.
- Resubmit to a venue that declined, open duplicate submissions, or chase reviewers more
  than once a week.
- Post on social media, forums or chat, or send email beyond a venue's own submission
  form, unless the owner adds that to this document.
- Share the owner's personal details beyond what a venue's form requires.

## Getting started

1. Read this document, the WebMCPlet README and the research notes' alternatives section.
2. Read issue #316 for current venue state and outstanding approvals.
3. Verify each venue: active, open to submissions, AI policy, and whether the subject is
   already listed.
4. Submit to the active venues, one pull request or form per venue, and record each.
5. Continue on the schedule above.

Contribution by Claude Code (AI)
