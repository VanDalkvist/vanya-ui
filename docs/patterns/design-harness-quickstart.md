# Design-system harness — consumer quickstart

This is the canonical short path. Read [the skill](../../skills/vanya-ui/SKILL.md) and applicable [DESIGN.md](../../DESIGN.md) for design choices and visual acceptance.

CLI discovery: `vui --help` in a project with a compatible installed package. Use `./node_modules/.bin/vui` to select the pinned local executable. For older pins or a source folder, use the direct Node commands below. `vui <command> --help` describes command options.

## New React project
1. Select a **verified harness-capable immutable SHA** from [versioning](../versioning.md); install and lock `@vanya/ui`. A 0.4.x pin predates the harness. The versioning guide records the 1.0.0 source version, exact consumer-smoke SHA `a7c5a86356980e3319326d1a98e28f9f0b9a1d8b`, historical verification evidence; tag status is independent. It includes productMark and contributor mode. Check the installed API and the local guide revision for the required capability. If no compatible release or approved candidate is available, report BLOCKED; do not silently install a moving main.
2. Set up global CSS with `@import "@vanya/ui/tokens.css";` and Tailwind `@source` relative to the stylesheet. Use actual exported components; set up theme and fonts. Choose the full set of authored UI roots, not just an example folder.
3. From a local guide checkout, run:
~~~sh
node /path/to/vanya-ui/scripts/ui-pipeline.mjs adopt --project /path/to/app --sources src --css-output dist
node /path/to/vanya-ui/scripts/ui-pipeline.mjs plan --project /path/to/app --mode react --scope new --task "Create requested product" --target "/" > ui-receipt.json
~~~
For a monorepo add `--package <relative-package>` consistently. Source directories are comma-separated; generated and test directories are excluded from lint; supported authored React styles are CSS and JS/TS/JSX/TSX. Use the actual compiled CSS output path under dist, build, .next, .output or out (e.g. .next/static). New products remain strict.
4. Implement the requested product. In existing CI, run `node --input-type=module -e "import '@vanya/ui/lint'"` before build and `node --input-type=module -e "import '@vanya/ui/check-built'"` after build, before deploy. Keep existing provider and other gates. Local `npm run lint:design` is convenient; CI uses the installed entrypoint directly to validate the script binding.
5. Run `check` and `verify --json > ui-verification.json`, with the same project/package as the receipt. Verify runs lint, actual build, compiled CSS gate and applicable browser scripts. Review the real browser result, including wide/narrow, supported themes, meaningful actions and states; complete receipt and run `review`.
6. Keep evidence local. Source/policy fingerprint invalidates stale execution receipts for tracked authored files, tests, package metadata, lockfiles and harness rules. It is a local integrity check; actual visual observation remains required.

## Existing React project
Inspect current pin, actual UI roots, component usage, CSS entry and build output. Upgrade only within the approved adoption/migration scope. Run the same adopt command, then strict lint first. If explicit migration approval includes existing debt, run `baseline --project <app>` (same package selection) and review/commit the recorded CSS and JSX debt. Existing unrelated scripts and AGENTS instructions are retained.
When the policy changes, run `baseline --project <app> --migrate` explicitly after inspection; the operation accepts only a subset of exact prior findings. Fix new/changed debt first. Review the diff; automatic debt growth is prohibited. Do not change existing pins or deploy without authorization.

For a representative browser adoption check, follow [consumer workspace specimen](../../browser-qa/README.md#consumer-harness-workspace-specimen-36). This is a scoped example and automated geometry/behavior evidence; inspect screenshots and perform a separate blind-agent exercise before claiming the full agent design loop verified.

## Initialize a new React catalog application

Use the source-tree CLI or installed CLI at a verified compatible immutable SHA containing the same starter and shared AppShell/CatalogSurface.

~~~sh
node /path/to/vanya-ui/scripts/ui-pipeline.mjs init --project /path/to/new-app --name "Product" --ui-sha FULL_40_CHAR_VERIFIED_SHA --release static
cd /path/to/new-app
npm install
npx playwright install chromium
npm run dev
~~~

For npm 12 use the existing scoped consumer-smoke install arguments: `npm install --allow-remote=root --allow-git=all --ignore-scripts`. Commit the actual lockfile. Init accepts a new or empty real directory and writes files without installing dependencies, executing release code, or deploying. The caller selects and verifies the compatible SHA. For hosted applications select manual release mode:

~~~sh
vui init --project DIR --name PRODUCT --ui-sha VERIFIED_SHA --release manual --release-runtime DIR --release-lock FILE
~~~

Supply approved local runtime 0.5.0 and its source lock containing SHA, version and Git blob hashes for package.json, index.mjs, session.mjs, session.d.mts and server.mjs. Init copies the selected verified files and the minimal source-lock.json, generates the session bridge and response adapter. The host must authenticate GET /api/version and supply actual deployed SemVer; no-store is provided by the response adapter. Bind useReleaseGuard to actual unsaved work and verify the stale-tab journey. Static mode displays the actual package version passively.

Edit src/routes.tsx: useCatalog returns typed CatalogSurfaceProps, product data and actions; the protected App renders CatalogSurface. Set product.json, identity.tsx and product.css as required. AppShell owns one header, native navigation disclosure, theme, version, markup and main. Home and About are actual static entries. Adding other static routes requires a deliberate supported template change; do not bypass protected build configuration. Production Markup starts off. Approved mark/favicon and font delivery/CSP remain product acceptance work.

Run `vui plan` for the product scope; the starter already provides strict configuration and canonical build/browser scripts. Build invokes `vui check --starter --project .`. `vui verify --starter --project . --json` runs lint, build, compiled CSS and browser checks. Complete real product-specific tests, visual inspection and receipt review. Check compares protected files including Vite, TS and lint config to the compatible installed template, validates the initialized pin and canonical React verification mode, disallows competing browser scripts, and validates canonical release adapters and runtime hashes against the copied source lock. The guard protects accidental drift. Keep the independent invocation in acceptance. No release or installed-consumer acceptance follows from init alone.
