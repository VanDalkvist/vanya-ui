# VersionLabel update action

Owner requested an upward arrow inside the version component when a release is available. Research: Chrome relaunch prompt https://support.google.com/chrome/answer/95414 ; VS Code title bar indicator https://github.com/microsoft/vscode/blob/main/src/vs/platform/update/common/update.config.contribution.ts ; accidental restart reports https://github.com/microsoft/vscode/issues/320925 ; Lucide circle-arrow-up. Decision: optional consumer-owned explicit action, finite appearance cue, no constant animation, no new colors, reduced motion, native title and accessible name. Component remains transport agnostic; no deployment metadata beyond caller version. Tests cover absence, presence, explicit click and blocked state. Visual acceptance pending.

Release 3.4.0: source 2de5a9061a625a9777d20a2181ad7d8a5e3e5663, production build 302cbd72-790b-45d9-89cb-ea3c404759f8 SUCCESS, verify:build passed including component tests, deployment active at 100%. Visual acceptance on actual Factory screen remains pending. Site itself retains its pinned automatic updater until a deliberate consumer migration.

## Right-side update action — 2026-12-01

Owner requested the arrow immediately after the version label. Baseline 3.4.0 / 2de5a9061a625a9777d20a2181ad7d8a5e3e5663. Scope: DOM order only, preserve action, tokens, pending/blocked states and release ownership. Regression assertion: the button is the version label's next element sibling; previous presence and click assertions remain. Candidate 3.4.1. Local component tests and browser geometry NOT_RUN: remote-only checkout, Git transport DNS unavailable. No visual or deployment acceptance claimed.
