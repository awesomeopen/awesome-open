# Repository hardening

Pin the actions currently used by Awesome Open*, verify their checks, then stage
identity and repository-setting changes separately. This guide carries forward
[PR #99](https://github.com/awesomeopen/awesome-open/pull/99) against the current
publisher and review contracts. Settings and migration proposals below require
owner decisions; merging this guide changes none of them.

## What the action pins change

Every direct external `uses:` reference in the three workflows names a full
commit SHA. Release comments identify the resolved version. This fixes the
selected action source against later tag movement; runner images, downloaded
toolchains, services and nested action dependencies retain their own update paths.
See GitHub's [secure-use guidance](https://docs.github.com/en/actions/reference/security/secure-use).

| Workflow / check | Effect | Preserved behavior |
| --- | --- | --- |
| `check-brand.yml` / `brand` | Pin checkout and Python setup; retain the existing artifact pin | PR and main-push triggers, decision checks, read-only contents permission and credential-free checkout |
| `check-updaters.yml` / `test` | Pin checkout, Python/Node setup, uploads and both cache steps | Offline tests, README/site previews, strict production budget, browser-impact classification, Chromium suites, cache keys, artifact names and read-only permissions |
| `update-stats.yml` / `publish-readme` | Pin checkout, setup and recovery/Pages uploads | Main-only publication, daily schedule, opt-in bounded history repair, single-writer concurrency, generated commits and accepted-revision validation |
| `update-stats.yml` / `deploy-pages` | Pin deployment | Dependency on successful publication, same-run-attempt artifact gate, `github-pages` environment, Pages/OIDC permissions, and no checkout or contents-write grant |

The direct pins were resolved from the existing major tags on 2026-12-13 and
matched to official release tags. All inspected refs pointed directly to commits;
no annotated tag object needed dereferencing in this set:

| Action | Existing tag | Resolved release | Commit |
| --- | --- | --- | --- |
| `actions/checkout` | `v4` | [v4.4.0](https://github.com/actions/checkout/releases/tag/v4.4.0) | `11d5960a326750d5838078e36cf38b85af677262` |
| `actions/setup-python` | `v5` | [v5.6.0](https://github.com/actions/setup-python/releases/tag/v5.6.0) | `a26af69be951a213d495a4c3e4e4022e16d87065` |
| `actions/setup-node` | `v4` | [v4.4.0](https://github.com/actions/setup-node/releases/tag/v4.4.0) | `49933ea5288caeca8642d1e84afbd3f7d6820020` |
| `actions/upload-artifact` | `v4` | [v4.6.2](https://github.com/actions/upload-artifact/releases/tag/v4.6.2) | `ea165f8d65b6e75b540449e92b4886f43607fa02` |
| `actions/cache` | `v4` | [v4.3.0](https://github.com/actions/cache/releases/tag/v4.3.0) | `0057852bfaa89a56745cba8c7296529d2fc39830` |
| `actions/upload-pages-artifact` | `v3` | [v3.0.1](https://github.com/actions/upload-pages-artifact/releases/tag/v3.0.1) | `56afc609e74202658d3ffba0e8f6dda462b719fa` |
| `actions/deploy-pages` | `v4` | [v4.0.5](https://github.com/actions/deploy-pages/releases/tag/v4.0.5) | `d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e` |

### Remaining dependency work

The JavaScript actions above declare `runs.using: node20`; the Pages uploader is
composite. GitHub's [Node 20 retirement notice](https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/)
says runners now use Node 24 and recommends action versions supporting it.
Prioritize a separate, reviewed action-major migration, checking release changes,
cache behavior, credential handling and runner compatibility. The existing
`setup-node` input `node-version: '22'` selects the project's toolchain; it is
separate from the runtime that executes the action. Passing CI for these pins
establishes the tested run's compatibility, not continued support for Node 20.
No insecure-runtime opt-out is introduced.

The pinned [Pages uploader's implementation](https://github.com/actions/upload-pages-artifact/blob/56afc609e74202658d3ffba0e8f6dda462b719fa/action.yml)
calls `actions/upload-artifact@v4` internally. Direct pinning leaves that nested
tag mutable. Assess a supported dependency-locking solution or an independently
reviewed uploader migration before claiming transitive immutability or enabling
a setting that could reject nested tags. Test that policy against publication as
well as PR CI; neither a local build nor an ordinary draft exercises Pages upload
and deployment.

## Current publication and review boundaries

[`publish_readme.py`](scripts/publish_readme.py) validates generated outputs,
commits them as `github-actions[bot]`, and attempts an ordinary fast-forward push
to `main`. It regenerates against newer main when necessary. Its checkout retains
the workflow token credentials; PR checkouts explicitly disable persistence.
The publishing job has `contents: write`; the separate deployment job has only
`pages: write` and `id-token: write`. These grants and the existing token remain
unchanged. See [contribution/publication details](CONTRIBUTING.md#source-previews-and-publication).

A `GITHUB_TOKEN` push does not start another push workflow. The publisher therefore
validates its generated commit itself and passes the accepted revision to Pages.
Scheduled runs use the documented data-check modules; push/manual publication
uses the full offline suite. Current GitHub.com documentation also says
`GITHUB_TOKEN`-created or updated PRs can create approval-required PR runs, while
`workflow_dispatch` and `repository_dispatch` can trigger runs. A future publisher
PR design must explicitly handle that approval gate and deployment ordering.
See [token event behavior](https://docs.github.com/en/actions/concepts/security/github_token).

Git author/committer fields record attribution. The authenticated account or app
creates the PR, pushes it, and determines authorization and event behavior.
Changing a Git email or using a fine-grained token belonging to the same person
creates no independent reviewer. For example, [#478](https://github.com/awesomeopen/awesome-open/pull/478) was opened by `snlr308` while
its repair commit attributed authorship to Junge (AI). Confirm the actual API
identity before designing separation of duties. GitHub disallows
[self-approval of a PR](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews).

Catalog, summary, evidence, code, workflow and policy proposals retain owner
review. The existing [new-artwork-only publication authorization](site/SPECIMEN-ART.md#publication-after-validation)
allows the agent to mark ready and merge only technically validated new artwork
with its matching cut-outs, manifests and incremental checksums, at a verified
head after all gates pass. It forbids approval reviews, auto-merge configuration
and bypassing protection. An independent approval requirement would add an owner
handoff to that lane; resolve that workflow effect before activating it. A generic
`data/*.json` auto-merge allowlist would include review-only evidence and is not an
appropriate substitute for the art contract.

## Owner-only settings plan

The 2026-12-13 read-only audit returned empty lists from repository rulesets and
rules applying to `main`. Actions-permissions inspection returned HTTP 403
(`Resource not accessible by integration`), and inspection stopped there. Classic
branch protection, Actions defaults/allowlists, environment restrictions and
organization policies remain unverified. An inaccessible or 404 response alone
is insufficient evidence that a protection is absent.

Before changing settings, the owner should export the current configuration and
verify installed apps, allowed repositories, roles, token permissions, classic
protection and inherited rules. Protect against stolen credentials, compromised
actions and agent overreach with enforceable permissions as well as review.

1. **Default-branch controls:** propose PR-only human/agent changes, blocked force
   pushes/deletion, and successful `brand` and `test` check contexts. Confirm the
   check-producing app and exact names on fresh PRs before requiring them. Decide
   whether up-to-date branches are required; that increases refresh/retest work.
   Required checks are proposed settings, not a claim about current enforcement.
2. **Publisher compatibility:** PR-only rules can block generated pushes. Avoid
   copying #99's hard-coded Actions app bypass ID into settings. Resolve the
   actual installed identity and assess every workflow that can obtain write
   permission. A broad app bypass can allow more than the generated-file writer;
   a PR-only bypass cannot authorize that writer's direct push. Design and test
   the publication path before enforcement. Do not probe by pushing to `main`.
3. **Independent review identity:** choose a separately authenticated account or
   narrowly scoped GitHub App, with repository-limited permissions and no routine
   administrative access. Only then assess one required approval, stale-review
   dismissal and last-push approval. Human and art-lane handoffs must both work.
4. **Actions and Pages settings:** assess read-only workflow-token defaults,
   disabled workflow PR approvals, an action allowlist and full-SHA enforcement.
   Test nested-action compatibility first. Restrict `github-pages` deployment
   branches to `main`; inspect any environment reviewer gate and its effect on
   unattended daily publication. These are owner settings, not edits in this PR.

GitHub documents [ruleset creation and bypass](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository)
and [Actions permissions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository).
An evaluate mode may depend on the account's plan; use a separate test repository
when unavailable. Never disable a live gate to make a proposal pass.

Moving generated commits into PRs or introducing a dedicated publisher credential
is a future migration. Specify its identity, token-trigger behavior, review queue,
race recovery, generated-file scope, Pages revision binding and secret exposure
before implementation. An environment restriction alone does not prove a new
credential safe against code that can reach an approved deployment. Retain the
current single writer until a reviewed replacement is ready.

## Pin upkeep and review

For each update, resolve the official upstream ref, follow annotated tag objects
to their commit, match the release label and inspect the diff/release notes.
Review nested actions and runtime changes as well as the top-level SHA. Preserve
release comments. Compare parsed workflow structure with the base after removing
only `uses` values; also compare text outside those lines. Run the normal checks
and inspect the exact remote head's CI before approval.

Propose [Dependabot `github-actions` updates](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference)
as a separate maintenance change: weekly checks at `/`, a small open-PR limit,
reviewed pin updates, and explicit review for major upgrades. Agree the reviewer,
notification load and policy first. It adds a PR-producing automation; no
Dependabot configuration or automatic merging is enabled here. Until then, the
owner should assign pin review during maintenance and when security notices land.

Continue reviewing privileged scripts, workflows, dependency lockfiles and large
or binary diffs. Use exact check results and source evidence rather than PR prose
as proof. Keep `npm ci --ignore-scripts` where currently used. Owner account
maintenance should include phishing-resistant 2FA, selected-repository app access,
secret scanning/push protection where available, and credential revocation plus
audit-log review after suspected compromise. Availability and enforcement need
owner verification.

## Rollout, acceptance and rollback

1. Review this pin-and-guide PR and its exact-head `brand` and `test` results.
   Local offline tests/builds complement hosted action execution. Preserve #99
   for its history; this new proposal does not close it.
2. After owner merge, observe the normal publisher triggered by the workflow
   changes. Verify successful generated push, accepted source SHA, Pages artifact
   and dependent deployment, and inspect public output. No production dispatch
   is needed to validate the draft. Recovery-only artifact steps may remain
   unexercised on a successful run.
3. If an action pin fails, preserve logs and propose a reviewed revert or corrected
   pin. Reverting restores the previous mutable reference and its exposure; it
   does not establish a secure long-term version. Do not alter checks, permissions
   or protections to conceal a failure, and do not force-push generated history.
4. Review the runtime/transitive-dependency migration and pin-maintenance proposal
   separately. Then stage owner settings with a recorded previous configuration,
   a test PR from the real proposing identity, required-check/approval evidence,
   art-lane handoff evidence and a publication test in an appropriate test setup.
5. Activate settings only after the publisher path is compatible. If a rollout
   blocks legitimate work, the owner can restore the specifically changed setting
   from its recorded prior value, with an audit record. Agents stop dependent
   publication and report the failure. Credential migration rollback also requires
   owner-controlled revocation and a verified previous publication path.
