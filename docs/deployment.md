# Vanya UI publication boundary

The canonical public site is https://ui.vanya-arc.dev. This repository owns the library, visual showcase, public documentation and generated static artifacts. Site hosting, release lifecycle and production composition belong to a separate application. The public repository has validation-only builds.

## Library build and handoff

```sh
bun run verify:build
```

The command runs the existing fast tests, typecheck, SemVer/publication checks and build. Supply the exact verified source SHA to the site owner. The standalone build provides passive version metadata; the host may inject a controlled visual status descriptor at the showcase composition slot. No application network or reload logic is required.

## Public artifacts

Preserve all existing public routes, redirects, prerendered HTML, robots.txt, sitemap.xml, llms.txt, llms-full.txt, reference Markdown, native UI JSON and licenses. The build uses the canonical publication mapping, asset headers and pinned brand package. See [publication safety](patterns/publication-safety.md) and [versioning](versioning.md).

Before announcing a site release, independently confirm the hosting application's exact source pins, actual active deployment, anonymous public route access and generated asset safety. Package tags, consumer QA and browser review remain separate. Keep the manual QA commands in AGENTS.md. No production credentials, private dependencies or deployment scripts in the public library.
