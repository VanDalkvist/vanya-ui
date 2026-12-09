# Agent entrypoint — Vanya Arc / UI

## Workspace policy
Read [Projects Home AGENTS.md](https://github.com/VanDalkvist/projects-home/blob/main/AGENTS.md) (MAIN-001, Development-first, MOD-001). Preserve the product-specific verification and publication boundaries below.

## Routine build / manual QA policy

**Owner decision 2026-11-30:** Routine site builds use `bun run verify:build`: dependency-local Vitest/Node tests, typechecks, SemVer/publication/compiled-artifact checks and actual build. Playwright (including Chromium/APT setup), installed consumer smoke, installed-tool design lint and harness E2E are explicitly invoked QA. Keep all tests and their negative controls. Full `bun run test` retains harness E2E. Browser/consumer/visual acceptance remains independently recorded. Git-backed package tag publication follows the workspace DEP-001 and AUTO-001 rules; independent manual QA is recorded separately. Routine site publication may proceed with these manual gates open by owner decision; report their true status. No automatic GitHub Actions or duplicate builds.

## Active development policy

For approved library refactoring, remove obsolete public names, duplicate implementations and compatibility-only branches as part of the same change. Migrate in-repository callsites and current docs/tests. Prefer a coherent current architecture; preserve actual user outcomes and verification. SemVer applies at every substantive change set per the workspace rule. When a shipped contract changes, trace actual active consumer repositories and pins and update affected consumers in the same coordinated slice under Development-first. Unaffected consumers are outside the slice.

**For any UI/visual feature in this or another project:** read [the canonical portable skill](skills/vanya-ui/SKILL.md) first, then inspect actual exports in `src/index.ts` and patterns in `DESIGN.md`.

CLI: `vui` when installed. Run `vui --help`, `vui <command> --help` or `vui --version`. With a source folder or an older package pin, use the direct Node entrypoint below (Node.js 20+, no Git or GitHub):

```sh
node scripts/ui-pipeline.mjs inspect --project .
node scripts/ui-pipeline.mjs check --project . --mode visual
node scripts/ui-pipeline.mjs verify --project /path/to/consumer --package app
```

For changes to Vanya UI component behavior/scroll/keyboard, run the **manual real-browser gate** in [browser-qa](browser-qa/README.md) plus tests and build; never equate unit tests with visual verification. The [repair loop](docs/research/ux-13-16-repair-loop-2026-11-23.md) records #13–16 decisions. No automatic GitHub workflows or unsolicited consumer updates.

For consumer project setup use `node scripts/bootstrap-ui-pipeline.mjs --project /path/to/consumer`. This installs local agent pointers. After installing the verified harness-capable package and creating authored source roots, run `node scripts/ui-pipeline.mjs adopt --project /path/to/consumer --sources src` (select all authored directories, use --package for a monorepo). The strict consumer contract requires canonical lint:design and configuration; follow [consumer quickstart](docs/patterns/design-harness-quickstart.md) for direct installed-package CI gates before and after build. All visual changes require browser observation beyond automated tests; report NOT VERIFIED if unable to inspect.

GitHub Actions, if present, are optional **manual-only** adapters. Never add push/PR/schedule triggers to UI contract workflows, and never require CI to execute the agent workflow.

For a new official Vanya Arc service or an identity change, read [identity integration](docs/identity/brand.md) and the canonical brand procedure. Propose an individual wave-derived mark and matching favicon, obtain owner approval, and use the installed `productMark` slot when supported; older pins retain existing behavior and use explicit text-only or existing approved assets; parent/UI retain V→A. Record UI-12 evidence and pending approval. Preserve existing approved product marks.

For explicit contributions to the library, follow [the contributor workflow](docs/patterns/contributing.md). Run the existing library verification via `node scripts/ui-pipeline.mjs contribute --project .`; inspect applicable rendered states and review the actual contribution. Preserve existing components and generic presets; keep unapproved consumer identities and private provenance out of public artifacts; retain explicitly approved technical references when relevant.

Respect `DESIGN.md`, all license/source/publication policies and actual component source; never leak private project data into this public repo.

## Primary design references (mandatory routing)

For visual design and UI composition consult Linear and Apple Human Interface Guidelines first; for design-system engineering, component anatomy, accessible primitives, registry, CLI and documentation consult shadcn/ui. The [reference canon](docs/research/design-reference-canon-2026-11-27.md) contains primary URLs, roles, local interpretations and acceptance checks. For each substantive design decision record the relevant source and its application to Vanya UI; preserve local brand, tokens and accessibility. Use the live reference if available; disclose offline or visual-evidence limits. No upstream asset or code copying is implied.

## Mandatory SemVer at every substantive change set

For each substantive change set that changes shipped UI, behavior, public API, tokens, CLI or published documentation, bump package.json.version according to the workspace SemVer rule and update CHANGELOG.md. PATCH = compatible fixes; MINOR = compatible features; MAJOR = incompatible public contracts. No separate dev or RC version, staging branch or deployment is required by the version bump. For Git-backed package distribution, publish immutable SemVer tags through the shared DEP-001/AUTO-001 mechanism.

Update `CHANGELOG.md` in the same batch with the dated version and all substantive changes since the last deployed version. The existing header VersionLabel must read the actual package version at build time. Run the routine `bun run verify:build` gate (including `node scripts/check-release.mjs`); verify the terminal Cloudflare outcome and active deployment, then report version and SHA. If deployment is unconfirmed, report candidate status explicitly. Follow [release policy](docs/versioning.md). Follow [DEP-001 and AUTO-001](https://github.com/VanDalkvist/projects-home/blob/main/.agents/policy/development/AGENTS.md) for owned development consumer declarations and deterministic Git SemVer tag publication. Preserve exact resolved SHA and lockfile evidence, and verify tag availability before consumer cutover. Site deployment and independent QA remain separate receipts.


## Intentional site release checkpoint (2026-11-26)

The public repository owns visual components, tokens, documentation and standalone showcase builds. Production site composition and deploy commands belong to the separate hosting application. Validate exact public source SHA with bun run verify:build; hand off the immutable pin to the site owner. Production deployment, package tags and manual consumer/browser QA are independently recorded. Do not add private runtime dependencies, hosting configuration or release lifecycle logic to this repository.

## Editorial consistency gate

For user-facing Russian copy, read `.agents/redpolitika.md` and the relevant original Sarycheva/Arkhipov editorial skill when required. Keep navigation labels and destination H2s derived from the same private section vocabulary; first-screen overview H1 names the product purpose. Verify rendered DOM label/heading parity and actual action/result semantics. When removing functionality, audit related copy and documentation. Avoid arbitrary decorative numbers and machine-generated abstract slogans; preserve verified facts and attribution.

## Canonical action and link API (owner decision, 2026-11-27)

For the Quiet visual action/link contract, backward compatibility with redundant styling variants is not required. Delete obsolete variants, duplicate feedback selectors and manual link markers when the canonical primitive covers their purpose. Migrate all in-repository specimens, tests, registry and current normative documentation in the same batch. ActionButton: text/accent/prominent. ActionLink: text/prose/accent. LinkChip composes ActionLink; no duplicate link feedback. Record incompatible API changes under a MAJOR SemVer. This scope does not authorize changes to consumer repositories or unrelated compatibility contracts.

## Regression Gate — mandatory for visual/behavioral refactors

For Composition and future substantive UI changes, read [Regression Gate](docs/patterns/regression-gate.md). Pin the last successful production or approved built baseline; capture actual affected and protected neighboring journeys before edits where possible. Compare the exact candidate using the existing Playwright suite and explicit baseline/compare snapshots; verify links (including real popup, hover and focus), layout and functional outcomes. No silent baseline refresh. Intentional changes require recorded diff review. Missing baseline or browser access is BLOCKED/NOT_VERIFIED, never a visual PASS. The routine build gate and separate manual browser workflow remain. Do not close the Arch Loop until actual independent evidence or an explicitly recorded exception; do not deploy a broad cleanup while its regression gate is blocked without owner approval.


## S9 verification discipline

For public API removals and refactors, inventory affected consumers across actual source, tests, scripts (including generated consumer fixtures), browser QA, registry, canonical docs and examples before editing. Migrate them in the same slice. Compile actual reusable TS/TSX fixtures through the canonical test typecheck; generate consumer fixtures from those checked source files. Before an owner-host run, inspect the exact command, required arguments, installed/pinned runtime versions, environment/path assumptions and downstream stages. Use the cheapest discriminating native check first; preserve prior evidence for unchanged stages, then run the complete gate once for the final candidate. Distinguish source inspection, synthetic repro, actual runtime execution and manual visual acceptance in every receipt. Do not treat an unread/untested stage as GREEN. Browser test/fixture types require an explicit compiler preflight before broad browser regression (Playwright itself transpiles). See [S9 retrospective](docs/arch-improvement/memory.md).

## Build in Public — public experiment contract

Every new library experiment must start with its public, reviewed `experiments/<id>/experiment.json` record, regardless of status. Follow [experiments/README.md](experiments/README.md) and the public safety boundary. Preserve negative results and update the record when status or preview changes. The catalog is discovered at build time; do not maintain a duplicate list or publish private consumer content. Verify the static public route and actual previews using the existing browser/release gate.

## Internal work records

Keep Arch Loop ledgers, memory, execution plans, provider diagnostics, private consumer references and unpublished QA receipts in the maintainer's restricted work archive. The public library retains reusable design contracts, synthetic fixtures, reviewed public research and reproducible checks. Do not recreate archived internal plan/ledger directories here. Review publication allowlists and links before each contribution.

## Public composition boundary

Keep generic visual components and layout contracts here. Application generators, host configuration, private runtime adapters and infrastructure composition belong to their application owner. The public UI library has no dependency on those tools. Navigation is native, left-aligned before utilities, and uses accessible destination icons on narrow AppShell layouts.
