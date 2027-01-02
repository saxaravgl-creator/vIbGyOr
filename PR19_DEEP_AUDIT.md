# Независимый глубокий аудит VIBGYOR PR #19

## 1. Вердикт

**FAIL для PR #19 как полноценного аудита по переданному ТЗ.**

Автоматические проверки, build, tests, dependency audit и artifact attestation прошли. Однако подтверждены дефекты сохранности данных, YAML injection, недостатки CSS allowlist, каталога 280 и rollback. Реальная приёмка в Obsidian Desktop/Android, визуальная приёмка всех рецептов и measurements на реальных устройствах не выполнялись: **NOT RUN**.

Production code, ветки PR #19, merge, release и каталоги рецептов не изменялись.

## 2. Точные refs и scope

| Элемент | Значение |
|---|---|
| PR | `#19`, Open, Draft |
| PR head | `70f22377d19df33c273fffdae11d453ae28b2747` |
| PR base | `9d4b8efaac8647a7f9062a51eb810c79aeaf8569` |
| Merge base | `9d4b8efaac8647a7f9062a51eb810c79aeaf8569` |
| PR updatedAt | `2027-01-02T16:24:38Z` |
| Documentation branch | `feat/palette-browser`, `ce45af82b795553aa656d9afce0c23bcb030331c` |
| Code commit из ТЗ | `508b637bca540f82ca110b81da17784649aca71d` |
| Локальный runtime | Node `v22.24.0`, npm `12.2.3` через `npx` |
| Changed files в PR diff | 17 files, `19781 insertions(+), 21 deletions(-)` |

HEAD PR #19 совпадает с контрольным SHA из ТЗ. Аудитировалось всё дерево head, а не только документационная ветка. Findings помечены как **PR #19 diff** или **pre-existing in base**.

## 3. Команды и результаты

| Проверка | Результат |
|---|---|
| `npx --yes npm@12.2.3 ci --strict-allow-scripts` | PASS, 327 packages, 0 vulnerabilities |
| `npm test` | PASS, 73/73 tests |
| `npm run lint` | PASS with 15 warnings, 0 errors |
| `npm run build` | PASS, `tsc -noEmit -skipLibCheck` + esbuild |
| `npm run audit:dependencies` | PASS, 0 vulnerabilities |
| `npm audit signatures` | PASS, 327 packages verified registry signatures, 92 attestations |
| `npm ls --all` | exit 0 |
| `git diff --check base...head` | PASS |
| GitHub `gh pr checks 19` | CodeQL, dependency security, Node.js build and verify matrices for Node 22/24/26: all listed checks pass |

Локальный install ZIP был собран из проверяемого head: Required files present, manifest ID `vibgyor`, version `1.2.0`. Payload hashes local and CI artifacts совпали; ZIP container hashes различаются из-за timestamps/order entries.

### Artifact verification

- Текущий PR artifact `18475553782`: inner `vibgyor-plugin.zip` SHA-256 `a18d8d313787d0911741ef1dea7534a186bb781c4fdd2a601545b037edd52de0`.
- `gh attestation verify` для этого ZIP: **PASS**. Subject digest совпадает, signer `lint.yml@refs/pull/19/merge`, run `53324301564`, GitHub-hosted runner, SLSA provenance v1.
- Исторический artifact `18475642946` для code commit `508b637...`: inner ZIP SHA-256 `130b6b620abfe943c72a41ac0cfefe5e9812639311fe6c58366a58bc0c659403`, точно совпадает с ТЗ; attestation также **PASS**.
- Оба artifact не истекли на момент проверки.

## 4. Аудит каталогов recipe data

### 4.1. Библиотека 695

- 695 записей; 695 уникальных ID, названий и base HEX.
- 2465 composition layers; максимум 5 слоёв в.recipe.
- All entries: category `builtin-695`, `isBackgroundOnly: true`, version 1, nonempty layers.
- All entries passed schema, unknown-field, ID uniqueness, color, numeric range, pattern registry, blend mode and enabled checks.
- Normalizer accepts every recipe without changing valid data; normalization is idempotent.
- Renderer returns nonempty output for every recipe; image/size/position/repeat/blendMode lists are aligned.
- Exact comparison with all four source files in branch `Vlogen`: 695/695 recipes, 0 missing/extra IDs, 0 layer mismatches, 0 composition-description mismatches.
- 7 645 claimed WCAG ratios recalculated: 0 mismatches, 0 ratios below 7:1. Minimum `7.010716224161801` for `ALC-008`, `accents-1`, `#F8F7F7` against `#595718`.
- 0 duplicate visual groups by `pageColor + rendered CSS`.
- Informational: 7 registered pattern IDs are unused by the 695 catalog: `cornell`, `graph-paper-fine`, `margin-lines`, `pinstripe`, `brick`, `plaid`, `aurora`.

### 4.2. Библиотека 280

- 280 записей; prefix counts VEL/SIL/BLO/OPU = 70/70/70/70; unique IDs, names and base colors.
- 1000 composition layers; all normalize and render through the shared engine.
- Exact comparison with `docs/PALETTE_CATALOG.md`: 0 mismatches in ID, name, base HEX, layer count/order, CSS image/size/position/repeat and default fields.
- Both Markdown source and renderer produce **1160 actual CSS images**. The difference from 1000 is caused by multi-image pattern layers; it is not a data mismatch.
- 20 source recipes omit `background-size`; adapter substitutes `100% 100%`: `VEL-015`, `VEL-023`, `VEL-031`, `VEL-054`, `VEL-062`, `SIL-015`, `SIL-023`, `SIL-031`, `SIL-054`, `SIL-062`, `BLO-015`, `BLO-023`, `BLO-031`, `BLO-054`, `BLO-062`, `OPU-005`, `OPU-013`, `OPU-021`, `OPU-044`, `OPU-052`. Visual equivalence requires browser acceptance; marked NOT RUN.
- Cross-catalog: 975 unique IDs.

### 4.3. Pattern ink contrast

For all 975 base colors, the selected black/white pattern ink has contrast at least **4.583548463374565:1** (`VAP-007`, `#CE2FA6` with white ink). 0 below 4.5:1 and 0 below 3:1. This is a static color calculation, not a substitute for visual acceptance over complete compositions.

## 5. Defects

### D-01 — High — damaged/unknown composition can be silently overwritten

- **Origin:** pre-existing in base; present in PR head.
- **Files:** `src/paletteCatalog.ts:260-267`, `src/ThemeModal.ts:347-350`.
- `writeBackgroundToNote` preserves an invalid existing composition only when the new background has no composition. Applying a new valid composition overwrites it. `ThemeModal.handleApply` deletes `vibgyor-background` and `vibgyor-background-only` unconditionally.
- **Reproduction:** existing `{version:99,future:"preserve-me"}` or `{version:1,layers:"damaged"}` followed by a new valid composition completes without error and replaces the old value. The 48-scenario matrix found both cases. Plain/legacy replacement correctly rejects and preserves the damaged value.
- **Impact:** silent loss of unknown/future frontmatter data, contrary to the specification.
- **Fix:** guard every write path, including composition replacement and legacy theme apply; preserve and notify on unknown/damaged data; add regression tests for both paths.

### D-02 — High (potential CSS injection) — legacy CSS validator is bypassable

- **Origin:** PR #19 diff.
- **Files:** `src/backgroundComposition.ts:48`, `src/backgroundComposition.ts:122-123`, `src/backgroundComposition.ts:248`, `src/backgroundComposition.ts:295-299`.
- The validator rejects literal `url()`/`var()` but accepts CSS-escaped forms and other non-gradient constructs. Deterministic tests accepted `u\72l(https://example.com/x)`, `v\61r(--x)`, `url\28 ... \29`, `javascript:alert(1)`, `expression(alert(1))`, `paint(foo)` and `image-set(...)`; a literal `url(...)` control was rejected.
- CSS escape decoding is defined by CSS Syntax; see the [identifier escapes reference](https://github.com/sass/sass/blob/main/accepted/identifier-escapes.md). The first two are credible external-resource/CSS injection vectors. Actual Obsidian network execution was **NOT RUN**.
- **Impact:** untrusted frontmatter/settings may produce unsafe CSS or external resource loads.
- **Fix:** parse CSS with a strict gradient-only allowlist; reject escapes, comments, `url`, `var`, `image-set`, `paint`, `element`, `javascript`, `data`, `expression` and all non-gradient functions. Add browser network tests.

### D-03 — Medium — legacy CSS “read-only” layers can be converted and lose source fields

- **Origin:** PR #19 diff.
- **Files:** `src/PaletteBrowserModal.ts:200-213`, `src/backgroundComposition.ts:76-84`.
- The type selector for a `css` layer offers pattern/gradient types. Changing it calls `setBackgroundLayerKind`, which deletes `cssImage`, `cssSize`, `cssPosition` and `cssRepeat`.
- **Reproduction:** VEL-001 legacy layer changed to `pattern`; `cssFieldsRetained: []`, normalized composition is valid.
- **Impact:** the advertised read-only protection does not prevent accidental loss of original geometry.
- **Fix:** make the type control disabled/read-only for legacy CSS layers or require an explicit migration confirmation before deleting source fields.

### D-04 — Medium — the 280 catalog does not implement four required categories

- **Origin:** PR #19 diff.
- **Files:** `src/legacy280BackgroundCatalog.ts` entries, `src/settings.ts:50-51`, `test/builtInBackgroundCatalog.test.mjs`.
- All 280 entries have `category: "builtin-280"`; settings defines only one category for them. The specification requires VEL/SIL/BLO/OPU categories with 70 recipes each. ID prefix counts are correct, but the user-facing category structure is not.
- **Impact:** core catalog organization does not match the specification; the existing test asserts the incorrect single-category behavior.
- **Fix:** map VEL/SIL/BLO/OPU to four categories or explicitly change the specification; update the test to assert the intended behavior.

### D-05 — Medium — YAML injection when creating a note

- **Origin:** pre-existing in base.
- **File:** `src/ThemeModal.ts:380-390`.
- New-note frontmatter is built by interpolating `themeName` and other values into quoted YAML strings without escaping.
- **Reproduction:** a custom theme name `Bad"\nmalicious: true` produced a YAML document with an additional `malicious` key when parsed by PyYAML.
- **Impact:** user-controlled palette names can inject arbitrary frontmatter properties into newly created notes.
- **Fix:** use Obsidian `processFrontMatter` or a real YAML serializer with correct escaping; validate names before file creation.

### D-06 — Medium — rollback fails for in-place object mutations

- **Origin:** pre-existing in base.
- **File:** `src/paletteCatalog.ts:77-108`.
- Snapshots are shallow array copies. If a mutation changes an existing object in place and `save()` fails, the snapshot references the same changed object, so rollback cannot restore the old value.
- **Reproduction:** `name: Before` changed to `After` inside `persistCatalogMutation`, followed by a throwing save; state remained `After`.
- **Scope:** current `editPalette` replaces the object, but the exported API and concurrent settings writers remain vulnerable.
- **Fix:** use deep snapshots or immutable updates; add in-place and partial-mutation rollback tests.

### D-07 — Medium — category tombstone can resurrect an individually removed legacy theme

- **Origin:** pre-existing in base.
- **File:** `src/paletteCatalog.ts:166-173`.
- `shouldKeepTheme` uses `!removedThemeIds.includes(id) || removedCategoryIds.includes(category)`. If both tombstones exist, the category tombstone wins and restores the legacy theme.
- **Reproduction:** loaded legacy theme with both `removedThemeIds: ["legacy"]` and `removedCategoryIds: ["shared"]` was present after normalization.
- **Fix:** individual theme removal must take precedence; category tombstones should only preserve legacy themes that were not individually removed.

### D-08 — Medium — settings prototype injection and incomplete settings validation

- **Origin:** pre-existing in base.
- **Files:** `src/main.ts:467-475`, `src/main.ts:211-219`, `src/main.ts:442`.
- `Object.assign({}, DEFAULT_SETTINGS, loadedData)` processes an own `__proto__` key from untrusted loaded data and changes the settings object's prototype. A direct test confirmed settings prototype injection; global `Object.prototype` was not polluted.
- `originalImages` is not normalized and is later used with `.includes`, `.filter` and `.push`, so malformed settings can cause runtime errors.
- **Fix:** reject `__proto__`, `constructor` and `prototype` keys; use a null-prototype object or safe key filtering; validate every settings field, including `originalImages: string[]`.

### D-09 — Medium — unbounded resource inputs

- **Origin:** PR #19 diff.
- **File:** `src/backgroundComposition.ts:48`, `src/backgroundComposition.ts:88-123`.
- Only `cssImage` has an 8000-character limit. `cssSize`, `cssPosition`, `cssRepeat` and the number of layers are unbounded.
- **Reproduction:** 1 MB `cssSize` and `cssPosition`, and a very large `cssRepeat` list were accepted; `cssImage` over 8000 characters was rejected.
- **Impact:** crafted frontmatter/settings can cause memory/CPU pressure.
- **Fix:** add documented persistence-boundary limits and resource controls without silently dropping valid recipes.

### D-10 — Medium — legacy preview and note renderer differ for five patterns

- **Origin:** pre-existing in base.
- **Files:** `src/PaletteBrowserModal.ts:490`, `styles.css:578-582`, `src/main.ts:347-421`, `styles.css:160-194`.
- For `cosmos`, `stars`, `waves`, `maze` and `circuit`, the catalog preview uses different CSS geometry, number of elements and opacity from the note's dynamic SVG renderer. Composition preview/note sharing is correct; legacy single-pattern preview parity is not.
- **Impact:** users see a different background in the card than after applying it. Visual confirmation in Obsidian is **NOT RUN**.
- **Fix:** use the same renderer for legacy preview and note, or label the preview as approximate.

### D-11 — Low — all default background records contain legacy color fields

- **Origin:** PR #19 diff.
- **File:** `src/settings.ts:69-80`.
- The default-settings mapping adds `linkColor`, `accentColor` and `penColor` to every built-in/legacy background entry. Direct audit found all **975/975** default background records have these extra own properties, although they are empty.
- **Impact:** violates the background-only data contract and increases persisted settings size/confusion.
- **Fix:** remove placeholder color fields and adjust the TypeScript model; add a default-settings test.

### D-12 — Low — release notes, documentation and network privacy

- **Origin:** pre-existing documentation/runtime.
- **Files:** `src/release-notes.md:8`, `src/release-notes.md:18`, `src/release-notes.md:22`, `src/ReleaseNotesModal.ts`, `README.md`.
- Release notes load external images from `cdn.buymeacoffee.com` and `raw.githubusercontent.com`, causing third-party requests when rendered. The latest release-notes section is `1.1.0`, while manifest/package version is `1.2.0`. README's background-only section does not document the `vibgyor-background` field.
- **Fix:** bundle required images locally or remove external requests; add 1.2.0 notes and update frontmatter documentation.

### D-13 — Low — lint and accessibility/popout warnings

- **Origin:** current head; several warnings are pre-existing.
- **Files:** `src/PaletteBrowserModal.ts:127`, `src/main.ts:110`, `src/main.ts:238`, `src/settings.ts:84`.
- ESLint reports 15 warnings, including use of `document.activeElement` instead of `activeDocument` for popout-window compatibility, deprecated APIs and missing declarative settings definitions.
- **Impact:** focus restoration can fail in popout windows; settings search and some accessibility behavior are incomplete. Real screen-reader/mobile acceptance is **NOT RUN**.
- **Fix:** use `activeDocument`, replace deprecated APIs, implement settings definitions and verify focus/ARIA behavior in Obsidian.

## 6. UI and editor matrix

Statuses below are **static code-review results**, not claims of real Obsidian clicks. Every runtime UI scenario remains **NOT RUN** without Obsidian.

| ID | Static result | Evidence / limitation |
|---|---|---|
| UI-01 Ribbon «Фоны» | PASS static | `src/main.ts` ribbon opens `PaletteBrowserModal`; runtime NOT RUN |
| UI-02 Command palette | PASS static | `open-backgrounds` command opens the same modal |
| UI-03 Open category | PASS static | category filter and `activeCategoryId` render path present |
| UI-04 Back | PASS static | resets `activeCategoryId` and rerenders |
| UI-05 Card/preview | PARTIAL | composition shares renderer; legacy parity defect D-10 |
| UI-06 Apply | PARTIAL | Markdown check and `processFrontMatter` present; D-01 affects damaged data |
| UI-07 Add background | PASS static | editor, duplicate-name and category checks present |
| UI-08 Edit | PARTIAL | update preserves other fields; D-03 read-only issue |
| UI-09 Delete background | PASS static | confirmation and cancel paths present; rollback caveat D-06 |
| UI-10 Create category | PASS static | empty/duplicate name checks and unique ID generation present |
| UI-11 Open category | PASS static | same category render path as UI-03 |
| UI-12 Delete category | PARTIAL | confirmation present; D-04 and D-07 affect expected behavior |
| UI-13 Empty category | PASS static | empty-state text and add-background action present |
| UI-14 Save error | PARTIAL | Notice and rerender exist; in-place rollback defect D-06 |
| UI-15 Rapid actions | PARTIAL | mutation queue exists; direct settings writes and rollback remain risky |
| ED-01 Add layer | PASS static | new layer gets generated ID; duplicate IDs are rejected on save |
| ED-02 Layer type | FAIL for legacy CSS | D-03; other kind transitions are present |
| ED-03 Pattern select | PASS static | registry-backed options and ID allowlist |
| ED-04 Visibility | PARTIAL | non-CSS layers have checkbox; legacy CSS layers return early |
| ED-05 Layer color | PASS static | native color input and HEX validation on save |
| ED-06 Opacity | PASS static | range 0–100; normalizer clamps out-of-range numbers |
| ED-07 Scale | PASS static | range 0.2–5; normalizer clamps |
| ED-08 Angle | PASS static | linear-gradient range 0–360 |
| ED-09 Position X/Y | PASS static | radial/radial-light controls and 0–100 normalization |
| ED-10 Blend mode | PASS static | five-mode allowlist |
| ED-11 Move up | PASS static | first action disabled; reorder logic present |
| ED-12 Move down | PASS static | last action disabled; reorder logic present |
| ED-13 Duplicate | PASS static | new ID and independent primitive fields |
| ED-14 Delete layer | PASS static | splice only selected layer |
| ED-15 Cancel | PASS static | closes without calling `onSave` |
| ED-16 Add | PASS static | name/color/composition validation and save error handling |
| ED-17 Save edit | PARTIAL | spread preserves other properties; D-01/D-03 remain |
| ED-18 Legacy CSS read-only | FAIL | D-03 |
| ED-19 Live preview | PARTIAL | shared composition renderer; legacy parity D-10 |
| ED-20 Focus/accessibility | PARTIAL | labels/ARIA names exist; D-13 and generic preview label need real acceptance |

## 7. Architecture trace

- **Apply flow:** `main.ts` ribbon/command → `PaletteBrowserModal.applyPalette` → `writeBackgroundToNote` → `processFrontMatter` → metadata `changed` → `applyThemeToLeaf` → `normalizeBackgroundComposition` → `applyBackgroundCompositionStyles` → CSS variables in `styles.css` → cleanup on unload.
- **Catalog mutation flow:** modal action → `persistCatalogMutation` → settings mutation → `saveData` → queue/rollback → normalization on reload.
- **Preview flow:** editor layers → `applyBackgroundCompositionStyles`, shared with note composition rendering. Legacy single-pattern cards instead use `styles.css` preview rules while notes use dynamic SVG for five patterns (D-10).
- **Pattern registry:** `backgroundPatterns.ts` is the ID source, but rendering also exists in `backgroundComposition.ts`, `styles.css` and legacy `main.ts` SVG branches. Current 46 IDs all produce output; future maintenance requires updating multiple paths.

## 8. Security and threat model

Untrusted inputs reviewed: note frontmatter, plugin settings, catalog records and release-note Markdown. Sinks reviewed: CSS `style.setProperty`, `processFrontMatter`, manual YAML file creation, `saveData`, `MarkdownRenderer.render` and artifact workflows.

Positive results:

- No `eval`, `new Function`, `innerHTML` sink or Node/Electron runtime imports were found in runtime source.
- HEX colors, pattern IDs and blend modes are allowlisted in the main composition path.
- Dynamic SVG color values are normalized before interpolation.
- Lockfile has registry URLs and integrity for all 351 package entries; all GitHub Actions uses are pinned to full 40-character SHAs.
- `npm audit` reports 0 vulnerabilities; registry signatures and attestations verified.
- Current and historical install ZIP attestations verified cryptographically.

Negative results are D-02, D-05, D-08 and D-09, plus external release-note images in D-12. Code-scanning alert retrieval was **NOT RUN** because GitHub returned `403 Resource not accessible by integration`.

## 9. Compatibility, accessibility and performance

| Area | Result |
|---|---|
| Obsidian Desktop | **NOT RUN** manually; build/lint/tests pass |
| Obsidian Android | **NOT RUN**; manifest is mobile-compatible, but 95 `color-mix` uses and touch behavior need real WebView testing |
| Reading View / Live Preview / Source mode | Static selectors exist; visual acceptance **NOT RUN** |
| Light/Dark themes | Static pattern-ink contrast passes for all 975 base colors; full visual acceptance **NOT RUN** |
| Legacy themes/custom palettes/image toggle/release notes | Code paths present; D-01, D-05, D-08 and D-12 require regression fixes |
| CSS snippet | Present in source but absent from install ZIP, as specified; ZIP contents verified |
| `minAppVersion` 1.4.4 vs obsidian package 1.14.4 | API compatibility **NOT RUN** on a real old Obsidian version |
| Popout windows | `document.activeElement` warning in D-13 |
| Keyboard/screen reader/touch | **NOT RUN** in real Obsidian |

Pure Node renderer measurements, 100 iterations after warmup:

| Operation | Median |
|---|---:|
| Normalize 975 compositions | 4.239 ms |
| Render 975 compositions | 10.580 ms |
| Render 1 layer | 0.003 ms |
| Render 5 layers | 0.010 ms |
| Render 12 layers | 0.022 ms |
| Render 40 layers | 0.071 ms |
| Render 128 layers | 0.222 ms |
| Render 1000 layers | 1.783 ms |

These are pure-function measurements, not Obsidian DOM, memory, Android WebView or real-device measurements. Those remain **NOT RUN**.

## 10. NOT RUN / blocked

- Real Obsidian Desktop and Android installation and acceptance.
- Visual review of all 975 recipes in Reading View and Live Preview.
- Real touch, keyboard, screen-reader and popout-window acceptance.
- Real-device performance, DOM node counts, memory and Android WebView measurements.
- Browser confirmation of the CSS escaped-URL network request.
- Code-scanning alert API retrieval: HTTP 403 `Resource not accessible by integration`.
- GitHub Release publication and PR #19 merge; neither was performed.

## 11. Recommended fix order

1. Fix D-01 preservation in every frontmatter write path.
2. Fix D-02 with a strict CSS parser/allowlist and browser tests.
3. Fix D-03 legacy CSS read-only behavior and D-05 YAML serialization.
4. Align D-04 catalog categories with the specification or revise the specification explicitly.
5. Fix D-06/D-07/D-08 rollback, tombstone and settings hardening.
6. Add D-09 resource limits and D-10 renderer parity.
7. Clean D-11/D-12/D-13 data, documentation, network and accessibility issues.
8. Run the complete manual Obsidian Desktop/Android acceptance matrix and real-device performance tests.

## 12. Workspace state

The audit used a temporary clean checkout of PR head `70f22377...`; temporary scripts, dependencies and downloaded artifacts were removed afterward. No production source, recipe, branch, PR #19, release or user data was modified. This report is the only intended file change in the delivery branch.
