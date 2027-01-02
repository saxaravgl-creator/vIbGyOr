# PR #26 independent re-audit — technical specification

Status: internal audit specification; not a readiness declaration.
Audit baseline: PR #26 head `e3258e814fa339afb0c080f946f8879bd7e56bea`, code commit `0b8c4ef87d77de6a2e461d963e6b8a2a04e5cb75`, base `364dbf0eb6a18a5435da94f6cf795d92d7558f9a`.
Repository: `saxaravgl-creator/vIbGyOr`.

## 1. Objective and non-goals

Perform an independent, end-to-end re-audit of the actual latest PR #26 code and data after remediation of P26-01–P26-07. Verify causes, fixes, regression coverage, compatibility and artifact provenance. Do not trust handoff text, commit messages, a green CI or a ZIP hash as proof of correctness.

Non-goals: no production code edits, no engine/layer-architecture rewrite, no merging or rewriting catalogs 280/695, no recipe/ID changes, no merge/release, no changes to PR #22/#24/#26/#27, no final ZIP build. The already-published ZIP is audited as an artifact, not declared final or accepted.

## 2. Baseline and scope control

- Re-read PR #26 head immediately before reporting; record any head change and restart affected checks if it moves.
- Verify commit graph: code commit `0b8c4ef…`, documentation head `e3258e8…`; determine exact code differences.
- Enumerate the complete base-to-head diff and inspect every changed file, including tests and handoff.
- Check that the diff does not rewrite the background engine, layer architecture, recipe catalogs or recipe IDs.
- Keep one controlled baseline. New findings must be tied to a reproduced defect and regression test; do not stack unverified patches.

## 3. Audit dimensions

### A. Static and automated quality

- Install with the repository-prescribed npm version and `npm ci --strict-allow-scripts` where feasible.
- Run tests, TypeScript/build, ESLint, dependency audit/signatures and `npm ls`.
- Inspect GitHub Actions runs for the exact head; distinguish code and documentation runs and cancelled/superseded runs.
- Run `git diff --check`, full-SHA Action pin audit, lockfile registry/integrity audit and secret-like pattern scan without printing secrets.
- Treat CodeQL/API limitations explicitly; do not retry a known forbidden endpoint.

### B. User-data preservation and migration

For every previous finding P26-01–P26-03 and every related path, reproduce before/after behavior:

- category-only tombstones must not hide legacy full themes;
- individual background deletion must remove only background records, including shared-ID scenarios;
- active/archived/background ID collisions must not break note `theme-id` or `theme-name` resolution;
- malformed records and unknown compositions must be quarantined or preserved according to the contract, never silently overwritten;
- settings load → normalize → save → reload must be idempotent and preserve independent records/order where required;
- rollback must handle mutation throws, cyclic/BigInt/undefined values and concurrent edits/deletions without clobbering independent changes;
- prototype-sensitive keys and malformed arrays/settings must be safely handled.

Use executable regression scenarios with exact input, expected state and actual state. Distinguish supported legacy states from impossible states.

### C. Frontmatter and old-note compatibility

- Inspect the new preflight/YAML parsing path for unknown, empty, BOM-prefixed and malformed frontmatter.
- Verify that unknown `vibgyor-background` prevents the write rather than merely suppressing callback mutations.
- Test delimiter parsing, YAML type narrowing, thrown callback errors and preservation of unrelated properties.
- Check old notes by both `theme-id` and `theme-name`, including archived records and background-only collisions.
- Real Obsidian `processFrontMatter` write/comment/format preservation is a separate runtime gate; if unavailable, mark NOT RUN rather than infer PASS.

### D. CSS security, grammar and Android

- Inspect native `CSS.supports` integration and any fallback grammar. Test valid CSS forms from MDN: additional length units, percentages, calc/math values, CSS-wide keywords where supported, multiple layers and one-to-four-value positions.
- Test invalid keyword combinations and malformed lists both with native supports available and with a mocked/absent native parser. Do not confuse a mock with a real browser.
- Test CSS injection vectors: URL/protocols, escaped function names, comments, quotes, braces, semicolons, control characters, empty comma elements and list alignment.
- Parse both CSS files with an independent CSS parser; inspect every new `@supports` block and selector, not only regex markers.
- Check Android `color-mix()` fallback coverage and cascade behavior against WebView support documentation. Real Android WebView rendering remains NOT RUN without a device.
- Recalculate catalog WCAG ratios, but separately state that gradients/transparency require lowest-contrast-area/pixel review per WebAIM.

### E. Vault paths

- Test control characters (including C0/C1 as appropriate), NUL, newline, tab, Unicode normalization/NBSP, encoded and double-encoded traversal, encoded separators, absolute/drive/URL forms, hidden segments, Windows device names, trailing dots/spaces and length limits.
- Verify validation occurs before Vault API use and that normalized output remains vault-relative.
- Check percent-decoding semantics: safe rejection versus unintended filename/folder conversion.
- Real Obsidian Vault path behavior is NOT RUN without the application; use mocks only for unit-level evidence.

### F. Catalog, renderer and performance

- Re-run full catalog structural audit for 695 built-in and 280 legacy records: unique IDs/names/colors, categories, layers, schema, normalization idempotence, renderer/list alignment and exact source comparisons where source refs are available.
- Recalculate WCAG values and pattern ink; inspect CSS image counts and known adapter substitutions.
- Differential-test composition UTF-8 size preflight against actual `JSON.stringify` bytes, including Unicode, optional undefined fields, key order and 4 MB boundaries; ensure no fixed layer-count ceiling was introduced.
- Record Node microbenchmark medians separately from device performance.

### G. CI, ZIP and supply chain

- Verify claimed code/head SHAs, CI runs, test count and check conclusions against GitHub API/`gh`.
- Locate artifacts by exact run/head; download through the Actions artifact API, test ZIP integrity, compute container and inner ZIP SHA-256, inspect manifest and compare all payload files with the local build.
- Verify attestations with `gh attestation verify`; record subject digest, predicate and signer/ref. Do not claim SLSA Level 3 from attestation alone.
- Check artifact expiry and distinguish code-commit artifacts from documentation-head artifacts.
- Do not create a final ZIP during this audit.

## 4. External methodology sources to consult

- MDN `background-size`, `background-position`, `CSS.supports` and TextEncoder.
- Obsidian plugin guidelines, `normalizePath`, `processFrontMatter`, Vault/path guidance.
- OWASP WSTG CSS Injection.
- WebAIM contrast and gradient limitations.
- Can I WebView `color-mix()` support data.
- GitHub artifact attestations and SLSA provenance guidance.
- npm CI/signature documentation where relevant.

Search results are leads; primary documentation must be opened and quoted/paraphrased accurately. Third-party discussions are not proof of Obsidian runtime behavior.

## 5. Required evidence and reporting format

For each finding record: ID, severity, exact file:line, root cause, minimal reproduction, expected/actual result, user impact, compatibility precondition, recommended minimal fix and regression test. Separate confirmed executable defects from static/API-contract findings and NOT RUN items.

The final report must include: baseline/head, complete scope, verdict, findings registry, passed checks with commands/results, catalog metrics, artifact hashes/attestation results, external sources, NOT RUN limitations and prioritized next actions. Do not declare readiness from CI alone.

## 6. Exit criteria

A ready verdict requires: all release-blocking findings closed with regression evidence; full independent re-audit completed; user-data and old-note compatibility scenarios pass; CSS/Android static checks pass; real Android/Desktop/Vault/CSSOM items either pass in a real environment or remain explicitly NOT RUN; artifact provenance verified for the exact head. Otherwise the verdict is CHANGES REQUIRED or INCOMPLETE, never implicit PASS.

## 7. Delivery

Write the specification and final report as separate documentation files on a new `vibe/` branch from `origin/main`, then open a draft report-only PR. Do not alter existing PRs or production code. The chat response should link the deliverables rather than paste the specification.
