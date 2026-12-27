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

- [ ] Verify branch diff against the exact parent commit.
- [ ] Confirm one canonical registry is used by editor, renderer, note writer and cleanup.
- [ ] Verify all 46 pattern IDs have renderer coverage and CSS surface coverage.
- [ ] Verify legacy notes preserve page pattern, pattern color and pattern scale.
- [ ] Verify malformed versioned composition is not overwritten or silently downgraded.
- [ ] Verify frontmatter writes preserve unrelated properties.
- [ ] Verify Reading View and Live Preview selectors and stacking.
- [ ] Verify radial gradient hotspot and scale are independent.
- [ ] Verify CSS cleanup when switching notes/views.
- [ ] Run build, tests and lint on Node.js 20 and 22; package ZIP on Node.js 22.
- [ ] Inspect workflow logs and artifact result.
- [ ] Record manual Desktop and Android acceptance separately.

## Acceptance boundary

A green CI proves code-level checks only. It does not prove pixel-level rendering or interaction in Obsidian. Do not mark the plugin visually accepted until Desktop and Android are actually tested.
