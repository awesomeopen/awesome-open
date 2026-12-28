# Skills and ownership

| Skill | Role | Editing authority | Repository treatment |
| --- | --- | --- | --- |
| `awesome-open-brand` | Read/update the current project contract | This repository | `.agents/skills/awesome-open-brand/`; installed routing mirror for cross-chat use |
| `retro-scraperism` | Reusable interface/graphic language | Owner's reusable Skills workspace | Pinned snapshot with the recorded repository adjustment below |
| `speculative-fossoligy` | Reusable drawing language | Owner's reusable Skills workspace | Exact pinned snapshot including style atlas and UI assets |
| `m-speculative-fossoligy` | Human-centric drawing of tools, projects, ideas and inhabited worlds | This repository, at the owner’s direction | Derived from the pinned Speculative FOSSoligy folder; adapted atlas and UI metadata, inherited icon |
| `curb-your-verbosiasm` | Reader-focused documentation and explanatory copy for Awesome Open* | Owner's Skills workspace; current project rules govern facts and voice | Exact pinned snapshot including editing examples and repository checks |
| [`straightforward`](../.agents/skills/straightforward/SKILL.md) | Optional direct, terse writing across formats | Owner's installed skill; repository adaptation reviewed in [PR #280](https://github.com/awesomeopen/awesome-open/pull/280) | Optional repository-local writing guide, outside the four pinned brand dependencies |
| `gpt-taste` | Optional composition/refinement aid | Upstream/installed skill | Not a project dependency; no automatic theme/font/motion substitution |
| `imagegen-frontend-web` | Optional section reference-image workflow | Owner's installed skill | Not a project dependency; one image per requested section when invoked |
| `redesign-existing-projects` | Optional audit aid | Upstream/installed skill | Installed separately from taste-skill; no automatic project-wide redesign |
| `brandkit` | Optional future visual summary | Upstream if adopted | Evaluated, not installed; no dependency or new identity implied |

[skills.lock.json](skills.lock.json) pins every file in the four brand-skill dependencies by
SHA-256, along with its source name and captured Skills commit. `source_revision`
identifies that upstream capture; `files` records the actual bundled bytes.
Retro-Scraperism also records its repository adjustment below. The originals are
owner-maintained project-authored instructions, not copied third-party images.
Their reference files contain external links; those links grant no rights to
reproduce the referenced artwork. Existing repository licensing applies subject
to the notices in [assets.md](assets.md).

## Recorded Retro-Scraperism adjustment

See [B-PR198-01](decisions/B-PR198-01.md) for this proposed reconciliation.

The bundled style guide retains the standalone-testing removal made in
[0b64e01](https://github.com/awesomeopen/awesome-open/commit/0b64e0187249f8d043bcba8c5de3f35bccf5c3af).
That edit follows the [implemented standalone removal](https://github.com/awesomeopen/awesome-open/blob/9856cc9160ea84067e46a0a3b1885598c329da63/PRD/2026-10-22_Remove-standalone-download.md).
The lock retains the original Skills capture and records this repository commit,
affected path and rationale under `repository_adjustments`. Its refreshed hash
covers the adjusted file. The installed skill remains unchanged.

This reconciles one existing edit; future reusable-skill updates follow the
upstream-first procedure below.

## Update a reusable skill

1. Make general-purpose changes in the owner's Skills workspace; validate and
   persist them using its normal Git-backed save procedure.
2. Read the new version and all referenced resources. Compare it with the pinned
   repository copy. Import the complete skill folder intentionally in a focused PR.
3. Update source revision/date in the lock, then refresh checksums. Explain what
   changed and whether the Awesome Open project overrides still apply.
4. Review and merge using the normal process. Until then the old pin remains the
   project's baseline. A newer installed skill never silently changes the project.

For Awesome Open-specific changes to a portable skill's defaults, edit project
rules rather than creating a portable-skill exception. The Retro-Scraperism
snapshot already delegates to the current project guide. `curb-your-verbosiasm`
is tailored to Awesome Open*: maintain its editing workflow in the owner's
Skills workspace and import a reviewed pin here. Keep factual project policy
in the repository references it reads. The installed version is available for
explicit use while a repository pin is under review; merged repository pins
govern repository work.

## Update the project router

Edit `.agents/skills/awesome-open-brand/` in a PR. After acceptance, copy its exact
files into the installed skill, validate, and commit/push the Skills workspace.
Report the synced repository commit. Do not create two independent copies of the
brand facts inside both skill files and documentation.

The initial installed router is draft-aware: it checks for the consolidation
branch when the reference is absent on main. Installation does not mark the PR
merged. Future syncs follow merged project revisions.

## Agent compatibility

`.agents/skills/` provides repository-local skill files; loading behavior varies
by agent. `AGENTS.md` and explicit file paths supply the fallback. An agent that
cannot load skills can still read the Markdown instructions. Do not invent a CLI
command or claim a skill was invoked merely because its name appears in a prompt.

No scheduled updater, automatic upstream pull, or third-party skill installer is
added. Skill pins change through review.

## Speculative FOSSoligy macro

[Speculative FOSSoligy macro](../.agents/skills/m-speculative-fossoligy/SKILL.md)
starts with human use, history, ideation, or consumption and welcomes people,
cities, landscapes, and inhabited dwellings. The owner requested this separate
repository derivative on 2026-11-02. Its lock entry records the repository source
revision and checksums for all four bundled files. Maintain it through focused
PRs. The original reusable skill retains its own scope and upstream authority.
