# Init module architecture

The CLI delegates to modules/init/composition.mjs. modules/init/index.mjs owns initialization orchestration, with explicit dependencies. Independent modules:

- modules/template — catalog profile files and manifest composition;
- modules/release — release adapter preparation and source validation;
- modules/file-installation — filesystem read/install and Git blob hash operations;
- modules/composition-contract — protected file, pin and verification contract; calls injected release verifier;
- modules/app-shell — public shared chrome;
- modules/catalog-surface — public shared catalog composition.

Only the composition root imports the independent initialization modules. They have no sibling implementation dependencies; no mandatory other repository checkout. Hosted profile receives approved runtime files as explicit inputs; the public UI does not contain the private runtime implementation. Template and release functions return files for the installer. No duplicate templates. Do not add prefixes encoding a particular consumer to reusable module names.

The installed compatible template is the source of truth for protected files. Build invokes check --starter. This protects accidental drift; external acceptance must retain its own gate invocation. The protected App renders CatalogSurface; product useCatalog provides typed query, filters, actions and state. Product identity and content stay product-owned. The canonical two-entry static configuration is protected. Release verifies canonical adapter bytes and the actual runtime against its retained source lock. Native browser tests, actual release endpoint and visual review are separate gates.
