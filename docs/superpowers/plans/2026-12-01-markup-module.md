# Markup — reusable visual review module

Status: implementation candidate; partial verification complete. Release and adoption pending.

## Purpose and public boundary

Provide stable visual reference labels for DOM-based interfaces, with a single implementation for standalone HTML and framework integrations. The module is a generic, optional library feature. All examples, tests, documentation, screenshots, source maps, bundles, receipts and commit messages must be suitable for unrestricted public disclosure. Use wholly synthetic fixtures. Consumer identities, repository names, URLs, revisions, paths, domain models, private screenshots, feedback, adoption schedules and runtime configuration remain outside the library. No consumer-specific adapters, exceptions, presets or dependencies. Apply [publication safety](../../patterns/publication-safety.md) before any Git write.

## Architecture

One feature module inside the existing package, with explicit optional entrypoints. Framework-independent DOM controller, small pure identity and placement functions, browser measurement/rendering, thin React adapter. Standalone HTML receives a generated offline JS/CSS payload from the same source. Verify the existing package/build contract before choosing final export paths. The ordinary UI entrypoint must not initialize debug observers or eagerly load this feature. No new package, service, database, network, telemetry, global registry or plugin system.

Dependency direction: host composition -> public feature API -> controller -> pure identity/placement + browser adapter. The host supplies the root, a review scope and mode, owns application state and stable semantic addresses; the library owns address validation, measurement, placement, rendering and resource lifecycle. Context is opaque caller-owned metadata; no interpretation of domain values, import of host code, automatic collection of content, or transmission. A public example must be meaningful to a developer who has never seen any existing consumer.

## Proposed contract

```ts
type MarkupMode = "off" | "addresses" | "components";

interface MarkupOptions {
  root: Document | Element;
  scope: string;
  mode?: MarkupMode;
}

interface MarkupController {
  setMode(mode: MarkupMode): void;
  refresh(): void;
  getTargets(): readonly MarkupTarget[];
  destroy(): void;
}
```

Illustrative function: createMarkup(options: MarkupOptions): MarkupController. Mode defaults to off. React integration delegates to the same controller; lifecycle is tied to its mounted host root. Avoid a second enabled flag, shared global state or a parallel algorithm. Use existing visual tokens for the optional control and labels; a standalone build includes the required minimal styles.

```html
<section data-tag="Z01">
  <button data-tag="E01" data-ui-component="ActionButton">
    Apply
  </button>
</section>
```

Explicit Z/E addresses, including dotted nested labels, unique in a caller-owned scope. Addresses survive reorder, filtering and responsive reflow when the host retains identity. Component names may repeat; they describe component provenance only. Duplicate addresses are reported as ambiguous, never silently assigned to a different target. A target record exposes the declared address or component name, geometry and diagnostic status; exclude innerText, innerHTML, form values, screenshots, app state and page URLs. No implicit DOM traversal numbering. Missing targets remain unresolved. Scope and variant identity are supplied by the host; persistence of feedback and source revision association are outside the module.

## Fowler review

- Martin Fowler, [Presentation Domain Data Layering](https://martinfowler.com/bliki/PresentationDomainDataLayering.html), 26 August 2015: isolate address/geometry rules and alternative presentations; no data-access layer is needed for a local overlay.
- Martin Fowler, [Inversion of Control Containers and the Dependency Injection pattern](https://martinfowler.com/articles/injection.html), 23 January 2004: configuration separated from use; explicit root/options, no service locator or consumer-aware branching.
- Martin Fowler, [Yagni](https://martinfowler.com/bliki/Yagni.html), 26 May 2015: retain a compact local capability; introduce storage, integrations or extension mechanisms only against demonstrated requirements.
- Ian Robinson, [Consumer-Driven Contracts](https://martinfowler.com/articles/consumerDrivenContracts.html), 12 June 2006: adapt the principle to library contract tests. Public conformance tests use synthetic cases; actual adoption tests belong to their consumers. This is an application of the service-pattern principle, not a claim that a library requires a service protocol.

Alternative: a shared snippet has lower initial cost but weak lifecycle and version ownership. A framework-only component restricts standalone usage. An independent package adds release overhead; revisit if separate release cadence or non-UI use is demonstrated. A public module with an isolated entrypoint is the smallest viable shared boundary.

## Risk-ranked design review

- P0 publication boundary: generic source and fixtures only. Inspect entire proposed diff and generated output before publication; keep private adoption evidence outside the repository. No private denylist or provenance identifiers in public tests.
- P1 identity: explicit labels and caller-owned semantic keys, stable across layout and list changes; duplicate diagnostics, no guessed matches.
- P1 lifecycle: one controller per owned root, no observers/listeners/pending frames or overlay DOM while off; idempotent destruction and React StrictMode setup-cleanup-setup. Import is SSR safe. No mutation feedback from owned overlays; batch reads/writes and use bounded invalidation on DOM changes, scroll/resize, with explicit refresh when needed. Overlay is noninteractive and hidden from assistive technologies. Preserve pointer, keyboard, focus, scroll and layout behavior.
- P2 geometry: measured label bounds, deterministic collision avoidance, visibility/clipping and an explicit overflow/diagnostic result when labels cannot fit. SVG support uses DOM geometry; verify native dialog/top-layer behavior and nested scroll independently. Avoid continuous polling; measure dense cases before optimization.
- P2 distribution: one generated offline artifact, reproducible from versioned source; no CDN or framework dependency in standalone payload. Verify installable exports and actual offline file loading, not only source snippets.

## Public references

Reference-only; no third-party code/assets copied. Reviewed 2026-12-01: [MDN data attributes](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes), [Playwright locators](https://playwright.dev/docs/locators#locate-by-test-id), [Floating UI autoUpdate](https://floating-ui.com/docs/autoupdate), [getBoundingClientRect](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect), [ResizeObserver](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver), [top layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer), [pointer-events](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/pointer-events), [React StrictMode](https://react.dev/reference/react/StrictMode), [React portals](https://react.dev/reference/react-dom/createPortal). These guide identity, geometry and resource cleanup. Browser behavior remains to be tested.

## Bounded implementation slices

- [ ] Slice 0: walking skeleton with a synthetic settings/list screen, one interactive control, one address and both DOM and React entrypoints. Same underlying controller. Observe a real interaction while overlay is visible, stable identity, toggle off, cleanup, SSR import and duplicate-address negative control. Verify actual package exports.
- [ ] Slice 1: stable repeated-item addresses, nesting, hidden elements, clipping, scroll, responsive reflow, SVG, native dialog, label collision and diagnostics. Browser acceptance at representative narrow/wide dimensions, light/dark, zoom and keyboard. Inspect no layout/focus/hit-test regressions; test off/mount/destroy and observer feedback. Profile dense synthetic targets; set bounds from evidence.
- [ ] Slice 2: offline bundle generated from the same source and installed React consumer smoke using generic fixtures. No private assets or references. Run existing library build, contribution, native/browser and independent architecture/product verification. Review actual diff, generated source maps, bundles, docs and examples for public safety; no release until applicable existing gates. Additive public API is expected to require a MINOR bump at release checkpoint; verify existing version policy.
- [ ] Slice 3: generic integration guide and reusable conformance criteria. Consumer-specific migration, pinned versions, tests and removal of redundant local code happen in consumer-owned work, outside the library repository. No public adoption inventory.
- [ ] Slice 4: record generic technical evidence in existing ledger; record private adoption results only in separately authorized storage.

## Acceptance and limits

An independent developer can install the feature, mark synthetic DOM elements, toggle both modes and use it offline with no project-specific knowledge. Reordering or hiding an item preserves its declared identity; incorrect/duplicate identifiers are observable; normal interactions continue; turning off and destroying the controller releases resources. No runtime build, native browser test, independent review or deployment has been performed for this design. Actual publication and adoption remain later checkpoints.

## Approved implementation contract
Design accepted. S4/S5: fix-now P0 public-only contribution and P1 identity/lifecycle; P2 geometry and offline distribution included in bounded slice. S6/S7: existing package ESM source exports allow optional ./markup and ./markup/react. Use a single dependency-free TS source module with pure identity/placement helpers and DOM controller, plus a thin controlled React hook. Single mode enum. One overlay per document/root scope, separate layers within native dialogs where needed; owner supplies explicit root. Build standalone classic-script payload from same source using the existing TypeScript dependency, then emit into build dist after Vite; no CDN and no new dependencies. Host owns control text and review scope; no automatic global toggle. No consumer-specific data or private provenance anywhere in new files, comments, tests, commits or generated output.
- Walking skeleton: failing test first against import or missing behavior, then real DOM button interaction through overlay, mode, duplicate IDs, cleanup.
- Geometry: clip rects against scrolling ancestors and viewport; preserve line-like SVG targets with finite expanded bounds, deterministic sorted labels and measured overlap search. Use diagnostics when bounds or room unavailable; no unbounded polling.
- Lifecycle: observe owned subtree, ignore overlay-only mutations, resize targets/root, scroll and resize events batched by rAF; remove all listeners/observers/layers/frames on off or destroy. Document-level dialog/top-layer behavior must be tested; overlapping/nested controllers require explicit bounded support or rejection.
- Distribution: use TypeScript transpilation of single-source module, scoped classic script with explicit global, reproducible generated bytes; no committed generated duplicate source. Add to existing build command after Vite; no release trigger or version bump until applicable release gate.
- Checks: native TypeScript/Chromium where available; existing full library verify:build, installed React and independent review remain distinct. Any partial proof must record limits. Public diff reviewed before push; use generic fixtures only. No consumer migration in this slice.

## Candidate evidence
Core and public DOM entrypoint compile with local TypeScript 5.8.3 strict ES2022/DOM; core blob 14aa5f016aaf5cd0b5a3620cf88919330b6d7f22 and generator blob badcc7b32d4dd42d4a8f91399d1d14132387d426 match the locally executed files. Initial missing module RED, then one native compiler narrowing error repaired and actual pure contract checks GREEN. Chromium 144 with inline exact generated script: button action, reorder, SVG line, scroll clipping, native modal and close, duplicate status, component mode, off/on, mobile label geometry and idempotent cleanup passed. Dark 390px scoped fixture: 301 targets, 132 visible, 48 hidden, 121 overflow, 0 duplicates/invalid; no label overlaps, stable idle scheduling, no frames on off after mutation/resize, 0 requests and 0 page errors. Direct file navigation blocked by environment browser policy; inline content rendering only. The inspected narrow screenshot revealed labels over control text; placement preference revised to adjacent first and browser test rerun. Native React, installed exports, full library build/contribution and independent review NOT_RUN due unavailable dependency checkout/toolchain. No release or migration. Generic docs, unit and browser regression specs added; authored suite status is separate from local isolated checks. One active controller per document deliberately limits scope; no cross-frame, consumer shadow-root traversal, arbitrary transforms, native popovers or strict CSP guarantee. Need full native gate and visual acceptance before release. All new content independently authored and synthetic; public diff inspected before write.

## Candidate recheck
P1 modal starvation reproduced with 100 densely arranged background controls and a single modal at 390px: E999 overflow, zero modal labels. Root cause: collision reservations from underlying document were shared with dialog overlay. Repaired by excluding inert background targets during native modal display and using per-layer collision allocation. Actual Chromium reproduction then returned E999 visible, one modal label, zero visible background labels. Original interaction/geometry and 301-target stress checks rerun PASS; strict core TypeScript and pure contract checks PASS. Added native regression test (full runner NOT_RUN); stacked modal ordering remains unverified. Browser navigation to file:// blocked by environment. No release, integration or full native suite performed. Core exact local Git blob expected 492bf7a931593c164b01032d3605572b747b9c77. Publication boundary inspected on added generic text and source. Last successful site build precedes this feature; release pending.
