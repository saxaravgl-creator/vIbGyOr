# Final background-engine remediation and audit — 2026-12-27

## Scope

This pass follows the independent review of the stacked background-engine work. It changes only the final hardening branch based on `fix/background-engine-hardening-audit`. It does not modify `main`, merge PRs #2–#6, or change the existing catalog model.

## Remediation completed

1. **Legacy theme transition cleanup**
   - The legacy ThemeModal now deletes both `vibgyor-background-only` and `vibgyor-background` before writing legacy theme properties.
   - This prevents a stale versioned composition from taking precedence after the user switches a note back to the legacy theme editor.

2. **One pattern metadata source**
   - The legacy ThemeModal no longer owns a second hard-coded 12-pattern map.
   - It reads pattern names and IDs from `BACKGROUND_PATTERNS`, with a small family-to-existing-UI-group adapter.
   - All 46 registered patterns can be selected in the legacy editor. The renderer and CSS selectors remain responsible for actual visual output.

3. **Gradient position controls**
   - X/Y position controls are now exposed for linear gradients as well as radial gradients and the `radial-light` pattern.
   - The renderer already consumed X/Y for linear-gradient background positioning; the editor now exposes the existing capability.

4. **Legacy scale compatibility**
   - `normalizeBackgroundLayerScale` now preserves the historical lower bound of 0.1 instead of clamping values from 0.1–0.19 to 0.2.
   - The legacy ThemeModal slider now exposes the same 0.1–5 range.
   - YAML null/boolean and invalid numeric values still use the safe default; numeric strings remain supported.

5. **Compatibility renderer decision**
   - The legacy SVG branches for the five original artistic patterns are intentionally retained as a compatibility adapter. Removing them would silently change the appearance of existing notes.
   - New versioned compositions continue to use `backgroundComposition.ts`. This is an explicit compatibility boundary, not a second registry: IDs and pattern metadata come from the canonical registry.

## Regression coverage added

Four tests cover:
- clearing stale versioned composition metadata when writing a legacy theme;
- use of the canonical pattern registry by the legacy editor;
- preserving legacy scale 0.1 while rejecting null/boolean coercion;
- linear-gradient X/Y UI exposure and renderer output.

Expected suite size: 60 tests (56 existing + 4 new). The exact result must be taken from the final GitHub Actions run for the final PR head.

## Verification status

- GitHub Actions run [#719](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52144789627), head `c1d0f13c6f2f1b455e02c7277319bd91d615bc1d`: SUCCESS. Node.js 20 and 22 build/tests/lint passed; the Node.js 22 test log reports 60 tests, 60 passed, 0 failed. Node.js 22 ZIP packaging and artifact upload passed. Artifact SHA-256 digest: `70766f51ae0f112d36781c491d458aa320c88df0689e01cec1536eba48e4774e`.
- Static code review: changes are limited to the intended compatibility/editor/test paths plus a clarifying comment in the legacy renderer.
- Obsidian Desktop/Android visual acceptance: not performed by CI and remains pending. It must include Reading View, Live Preview, long-note scrolling, callouts, tables, images, Light/Dark switching, and legacy-note appearance.

## Git safety

- Work branch: `fix/background-engine-final-hardening`.
- Draft PR: #7, based on `fix/background-engine-hardening-audit`.
- `main` is untouched. PRs #2–#6 are not merged or modified by this remediation.
