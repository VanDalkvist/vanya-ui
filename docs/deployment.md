# Vanya UI production deployment

Production public site: **https://ui.vanya-arc.dev**. Source: **https://github.com/VanDalkvist/vanya-ui**, branch **main**. Existing Cloudflare Worker: **vanya-ui**.

## Source of truth and trigger

Cloudflare Workers Builds connects this public GitHub repository directly to the existing Worker. A change to `release/vanya-ui.trigger` on `main` or an explicit exact-SHA build requests the production build and deploy; development/other branches do not deploy to the production domain. Cloudflare's build token remains stored in Cloudflare only. No GitHub Actions deploy secrets are required.

Cloudflare Dashboard: Workers & Pages → **vanya-ui** → Settings → Builds.

Build command:
```sh
bun run verify:build
```

Deploy command:
```sh
npx wrangler@4 deploy
```

Cloudflare performs the frozen Bun installation from the committed `bun.lock` before the build command. The validation trigger includes non-production branches and excludes `main`; the production trigger is limited to `main`. Both use the same fast repository-owned build command. Do not repeat the native install unless a build log proves it is needed.

Repository root: `/`. Wrangler config: `wrangler.jsonc`. It names the existing Worker `vanya-ui` and publishes assets from `dist/`. The already-attached custom domain belongs to the Worker; do not recreate it.

## One longread, Markdown and crawler verification

The canonical document is `/` with anchors `/#identity`, `/#typography`, `/#writing`, `/#principles`, `/#workspace` and `/#browser-navigation`. Legacy `/guidelines/navigation/` and `/showcase.html` use HTTP 301 redirects in `public/_redirects` (the old HTML fallback also has a link). Never configure an SPA fallback that serves home for arbitrary URLs.

`bun run build` runs `bun run sync`, Vite, then `scripts/prerender.tsx`: it produces usable HTML at `dist/index.html` **without client JS** plus `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt` and Markdown at `index.md` and `reference/*.md`. React hydrates the server-rendered tree for live interactions. `public/_headers` sets UTF-8 for Markdown and plain-text agent resources and scoped security headers. Build failures prevent production deployment. The build also checks that compiled CSS contains required brand/type tokens, shared component selectors and a generated utility. The networked `bun run lint:design:pilot` remains available as an explicit QA command. Non-production builds use the same fast gate and end with `echo VALIDATION_ONLY_DO_NOT_DEPLOY`.

## Mixed-license publication

The build also publishes /reference/licensing.md and /reference/brand.md. The favicon is copied from the pinned `@vanya/brand` dependency during `bun run sync`. Do not edit an asset independently in UI. Keep past MIT permissions intact. Verify these live docs in the same build.

## Dependency license preservation

`vite.config.ts` uses `build.license: { fileName: "licenses.txt" }` to publish full bundled-dependency notices with the site at `/licenses.txt`. `scripts/sync.ts` publishes the project's own MIT license at `/LICENSE.txt` and manual source attribution at `/reference/third-party.md`. Never omit these artifacts from a release or mistake their presence for a legal review of every upstream package.

## Public release requirements

This repository, site, and all bundled assets are public. No secrets, private data or internal infrastructure. See [publication safety](patterns/publication-safety.md).

Before announcing a production release:
1. Confirm a successful Cloudflare Workers Build for the current commit on `main`.
2. Check the active Worker deployment/version.
3. Check `/`, `/#browser-navigation`, `/#workspace`, `/guidelines/navigation/` (redirect), `/llms.txt`, `/index.md`, `/reference/identity.md`, `/reference/typography.md`, `/reference/writing.md`, `/sitemap.xml` and `/reference/components.md`, `/reference/third-party.md`, `/LICENSE.txt`, `/licenses.txt` without authentication or JavaScript.
4. Inspect built HTML and JS as public artifacts for accidental secrets or private data; no `.env`, production credentials, private URLs or real user records.
5. If build/deploy fails, inspect Workers Builds logs; do not claim that a Git commit alone is a website release.

## Versioned package vs live documentation

Every successful Workers Build deploys the documentation from `main`, **not** a new consumer package release or Git tag. Follow the separate [SemVer and SHA-pin procedure](versioning.md); do not add push/PR/schedule GitHub Actions for release automation.

## Recovery

Cloudflare retains Worker versions and deployments. If a release breaks the live site, restore a known-good Worker version via Cloudflare deployments. Fix the source on `main` to keep it aligned with production; avoid long-lived manual divergences.


## Intentional site release checkpoint (2026-11-26)

Commit and push coherent work freely. Production Cloudflare Builds on `main` watches `release/vanya-ui.trigger`. Create or update it with a short release description at an intentional release checkpoint after relevant verification and required approval, or explicitly start the existing trigger for the approved exact main SHA. First marker creation requests a build. Confirm terminal build outcome and active version separately. Native path filters may be bypassed for empty pushes, 20+ commits or 3000+ changed files. The site checkpoint preserves the package version/tag policy; non-main validation and public artifact/licensing checks remain active; consumer smoke is manual.

## Routine build and manual QA (owner decision, 2026-11-30)

`bun run verify:build` runs `test:fast`, production typecheck and actual static build, including SemVer, publication and compiled CSS checks. No browser setup, APT, installed consumer smoke or networked design-harness installations run in this command. Both existing Cloudflare triggers use it; preserve their branch/path filters and deploy commands. Separate explicit QA commands:

- `bun run test` (full tests, including installed-tool harness E2E), or `bun run test:harness` alone.
- `bun run lint:design:pilot` (installed-tool source lint).
- `npm run test:consumer -- FULL_40_CHAR_SHA --harness` (installed consumer matrix).
- `npm run test:browser -- build-in-public.spec.ts` (focused browser QA after pinned local browser setup); full suite via `npm run test:browser`.

Site publication may proceed under this owner-approved scope with separate QA still open. A successful site build does not certify manual QA or approve a package tag. Retain previous failed/blocked receipts and report exact SHA and current evidence. Do not automatically restore expensive checks to Cloudflare triggers. Verify `/build-in-public/` anonymously after deployment.
