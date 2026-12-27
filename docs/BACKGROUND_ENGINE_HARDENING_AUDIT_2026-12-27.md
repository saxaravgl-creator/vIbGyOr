# VIBGYOR — Background Engine Hardening & Second Audit

Date: 2026-12-27  
Branch: `fix/background-engine-hardening-audit`  
Parent: `fix/background-engine-deep-audit`

## Scope

Only background-engine code, focused tests and technical documentation. No changes to `main`, no merges, and no edits to PR #3–#5.

## Work plan

1. Establish the exact parent and inspect the background engine diff.
2. Remove duplicate pattern registries and centralize ID validation.
3. Harden legacy single-pattern migration and numeric normalization.
4. Add regression tests for all registered patterns and malformed legacy values.
5. Run a second independent review of the resulting diff, tests, build, lint, CI logs and package artifact.
6. Keep real Obsidian Desktop/Android visual acceptance as a separately reported requirement.

## Findings and fixes

### Fixed: stale 13-ID validation list

`writeBackgroundToNote` had a private hard-coded list of 13 IDs while the canonical registry contains 46. This meant registered newer patterns could be rejected during frontmatter writes.

Fix: `paletteCatalog.ts` now imports `isBackgroundPatternId` from `backgroundPatterns.ts`. All 46 registry IDs are accepted; unknown IDs are rejected before frontmatter mutation.

### Fixed: unsafe legacy scale coercion

The editor used `Number(initial.patternScale)`; YAML `null` and booleans could become 0 or 1. This could silently change a legacy pattern's scale when editing it.

Fix: exported `normalizeBackgroundLayerScale` applies strict type-aware normalization, accepts valid numeric strings, clamps to 0.2–5 and defaults malformed values to 1.

### Regression coverage added

- Every registered pattern ID is accepted by the note writer.
- Unknown pattern IDs remain rejected before writes.
- Legacy scale values `null`, `true`, `false`, numeric strings and out-of-range numbers are covered.

## Second-audit checklist

- [x] Verify branch diff against the exact parent commit.
- [x] Confirm one canonical registry is used by editor, renderer, note writer and cleanup.
- [x] Verify all 46 pattern IDs have renderer coverage and CSS surface coverage.
- [x] Verify legacy pattern data contract and safe scale normalization at code level.
- [x] Verify malformed versioned composition is not overwritten or silently downgraded.
- [x] Verify frontmatter writes preserve unrelated properties.
- [x] Verify Reading View and Live Preview selectors and stacking.
- [x] Verify radial gradient hotspot and scale are independent.
- [x] Verify CSS cleanup when switching notes/views.
- [x] Run build, tests and lint on Node.js 20 and 22; package ZIP on Node.js 22.
- [x] Inspect workflow logs and artifact result.
- [ ] Record manual Desktop and Android acceptance separately.

## Acceptance boundary

A green CI proves code-level checks only. It does not prove pixel-level rendering or interaction in Obsidian. Do not mark the plugin visually accepted until Desktop and Android are actually tested.


## Second-audit result — 2026-12-27

Static source/diff review completed after the fixes. The PR diff against its stacked parent contains exactly seven intended paths: three background-engine source files, one focused test file, and three technical documents. The pattern registry is now the sole runtime allowlist for note writes; CSS selector coverage and renderer coverage are already guarded by the existing suite, and the new test iterates the complete registry for note writes.

The first review of the newly added tests caught two test-harness issues before acceptance: registry IDs were referenced before initialization, and a legacy migration assertion still expected the old coercion code. Both were corrected. The harness now declares the registry first and asserts the strict normalizer call.

**Execution limitation:** no GitHub Actions run or status check is currently exposed for the latest PR #6 head commit, and this environment cannot reach GitHub from a local shell to run `npm ci`. Therefore build/tests/lint/package are not claimed as passed for this new commit. PR #6 remains Draft and mergeable; CI must run before approval. Obsidian Desktop/Android visual acceptance remains pending.


## Final CI verification — 2026-12-27

GitHub Actions run [#702](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52143082162) completed successfully on the hardening branch:
- Node.js 20: install, build, 56/56 tests, lint — success.
- Node.js 22: install, build, 56/56 tests, lint — success.
- Node.js 22: plugin ZIP packaging and artifact upload — success.
- Artifact SHA-256: `07341e8a377df8a6876932b8ea26f1467690561a5a0da4ba6ed3ab42d339e031`.

Manual Obsidian Desktop/Android visual acceptance remains pending; no claim of visual acceptance is made.
