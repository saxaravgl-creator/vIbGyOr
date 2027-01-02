# Независимый глубокий аудит VIBGYOR PR #22

## 1. Вердикт

**FAIL для PR #22 как законченного исправления аудита и кандидата на merge.**

Автоматические проверки, сборка, dependency audit, полный structural audit обоих каталогов и artifact attestation прошли. Однако на изменённом head подтверждены новые дефекты сохранности состояния и renderer: deadlock mutation queue при cyclic/BigInt-данных, неполный rollback порядка массивов, crash на повреждённых settings, рассинхронизация CSS-списков и обход rollback прямыми settings-writers. Кроме того, часть требований ТЗ остаётся частично реализованной.

Это не приговор всей библиотеке рецептов: данные 695 и 280 рецептов совпали с источниками, все 7 645 заявленных WCAG-пар пересчитаны без расхождений, install ZIP и его provenance проверены. Но CI и статические проверки не заменяют ручную приёмку в Obsidian Desktop/Android. Эти среды в sandbox недоступны: **NOT RUN**.

Production code, рецепты, ветки PR #19–#22, merge и release во время аудита не изменялись. Единственный предназначенный файл deliveries — этот отчёт.

## 2. Точные refs и scope

| Элемент | Значение |
|---|---|
| Repository | `saxaravgl-creator/vIbGyOr` |
| PR | `#22`, Open, Draft, `MERGEABLE` |
| PR URL | https://github.com/saxaravgl-creator/vIbGyOr/pull/22 |
| Head branch | `fix/pr19-deep-audit-findings-2027-01-02` |
| PR head | `82e270166ae290f45b45b131ed5b15508f296f6a` |
| Base branch | `fix/integration-parity-2027-01-02` |
| Base / merge base | `70f22377d19df33c273fffdae11d453ae28b2747` |
| PR updatedAt | `2027-01-02T17:22:36Z` |
| PR diff | 11 files, 692 insertions, 388 deletions |
| Vlogen source branch | `Vlogen`, `8920bf0802045116f8c591ecad53fad4800b95dc` |
| Documentation branch | `feat/palette-browser`, `ce45af82b795553aa656d9afce0c23bcb030331c` |
| Audit runtime | Node `v22.24.0`; npm `12.2.3` через `npx` |
| Audit time | `2027-01-02T17:36:07.929Z` |

Аудитировался фактический head PR #22, а не старый code SHA `508b637...` из ТЗ и не документационная ветка. Четыре локальные Vlogen-файла побайтово совпали с файлами из commit `8920bf...`; `docs/PALETTE_CATALOG.md` побайтово совпал с blob PR #22 head.

## 3. Команды и автоматические результаты

| Проверка | Результат |
|---|---|
| `gh pr view 22` / `gh pr checks 22` | Head зафиксирован; все listed checks pass, включая CodeQL, build и verify для Node 22/24/26 |
| `npx --yes npm@12.2.3 ci --strict-allow-scripts` | PASS, 327 packages, 0 vulnerabilities |
| `npm test` (финальный чистый checkout) | PASS, **90/90**, 0 failed |
| `npm run lint` (чистый checkout без временных audit-скриптов) | PASS, 0 errors и 0 warnings |
| `npm run build` | PASS, `tsc -noEmit -skipLibCheck` + esbuild |
| `npm run audit:dependencies` | PASS, `found 0 vulnerabilities` |
| `npm audit signatures` | PASS, 327 registry signatures, 92 attestations |
| `npm ls --all` | exit 0 |
| `git diff --check 70f22377...82e27016...` | PASS |
| Static runtime sink scan | 0 `eval`, `new Function`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `fetch`, `XMLHttpRequest`, Node child_process в runtime source |
| GitHub Actions pin audit | 12/12 `uses` references pinned to full 40-character SHAs |
| Lockfile audit | 351/351 package entries have registry URLs and integrity; 0 non-registry entries |

Временные audit-скрипты и checkout были удалены после сбора доказательств. Они не коммитились.

### Artifact и provenance

- Artifact `18479471680`, run `53331098179`, head `82e270166ae290f45b45b131ed5b15508f296f6a`: run `success`.
- Artifact не истёк на момент проверки; `expires_at` — `2027-02-01T17:21:16Z`.
- Inner `vibgyor-plugin.zip` SHA-256: `2af7d3e7cc6713cf60003cc62a1f91b349696708e9a873e9e8c256dd38606aa5` — точно совпадает с заявленным значением.
- Artifact container SHA-256: `56edc4111ce1519385461c964a113f7872e612f636ce419d40c473836d3e88f9`.
- `main.js`, `styles.css`, `manifest.json` и `README.md` из artifact побайтово совпали с локальной production build PR #22.
- `gh attestation verify`: **PASS**. Subject digest совпадает с inner ZIP; signer — `.github/workflows/lint.yml@refs/heads/fix/pr19-deep-audit-findings-2027-01-02`; commit `82e270...`; GitHub-hosted runner; SLSA provenance v1; run `53331098179/attempts/1`.
- Attestation подтверждает происхождение и целостность, но не безопасность кода. Default verified identity в выданном bundle ограничена репозиторием; для release policy следует дополнительно pinned expected workflow/ref и commit.

## 4. Полный audit данных и renderer

### 4.1. Библиотека 695

- 695 записей; 695 уникальных ID, названий и base HEX.
- 2 465 composition layers; максимум 5 слоёв в recipe.
- Все entries: category `builtin-695`, `isBackgroundOnly: true`, version 1, nonempty layers.
- 0 schema errors, 0 unknown fields, 0 duplicate layer IDs, 0 invalid colors/numeric ranges/pattern IDs/blend modes.
- Normalizer Accepts all 695 без изменения valid data; idempotence errors — 0.
- Renderer errors — 0; image/size/position/repeat/blendMode list alignment errors — 0 для встроенных recipes.
- Exact comparison с четырьмя файлами Vlogen: 695/695 recipes, 0 missing/extra IDs, 0 name/base-color mismatches, 0 layer mismatches, 0 composition-description mismatches, 0 layer parse errors.
- 0 duplicate visual groups по `pageColor + rendered CSS`.
- Информационно: 7 registered pattern IDs не использованы каталогом 695: `cornell`, `graph-paper-fine`, `margin-lines`, `pinstripe`, `brick`, `plaid`, `aurora`.

### 4.2. Библиотека 280

- 280 записей; prefix counts VEL/SIL/BLO/OPU = 70/70/70/70.
- Categories exactly: `builtin-280-vel: 70`, `builtin-280-sil: 70`, `builtin-280-blo: 70`, `builtin-280-opu: 70`.
- 280 unique IDs, names и base colors; 1 000 composition layers.
- Exact comparison с `docs/PALETTE_CATALOG.md`: 0 missing/extra IDs, 0 name/base-color mismatches, 0 layer mismatches, 0 parse errors в ID, name, base HEX, layer count/order, CSS image/size/position/repeat и default fields.
- Source Markdown и renderer дают **1160 actual CSS images**; multi-image pattern layers объясняют разницу с 1000 composition layers.
- 20 source recipes omit `background-size`; adapter substitutes `100% 100%`: `VEL-015`, `VEL-023`, `VEL-031`, `VEL-054`, `VEL-062`, `SIL-015`, `SIL-023`, `SIL-031`, `SIL-054`, `SIL-062`, `BLO-015`, `BLO-023`, `BLO-031`, `BLO-054`, `BLO-062`, `OPU-005`, `OPU-013`, `OPU-021`, `OPU-044`, `OPU-052`. Visual equivalence требует browser acceptance: **NOT RUN**.
- Cross-catalog: 975 unique IDs.
- Во всех 975 каталогных records own `linkColor`, `accentColor`, `penColor` отсутствуют: 0/975 для каждого поля.

### 4.3. WCAG и pattern ink

- Пересчитаны **7 645** claimed ratios: 0 mismatches, 0 parse errors.
- 0 ratios below 4.5:1 и 0 below 7:1; minimum `7.010716224161801` для `ALC-008`, `accent-primary`, `#595718` против `#F8F7F7`.
- Для всех 975 base colors выбран black/white pattern ink с максимальным contrast: minimum **4.583548463374565:1** для `VAP-007`, `#CE2FA6` с white ink; 0 below 4.5:1 и 0 below 3:1.
- Это статические расчёты для указанных opaque sRGB-пар, не доказательство читаемости текста поверх реальных градиентов, blend modes и узоров. [W3C WCAG 2.2 SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) требует проверять фактический text/background; полный gradient Worst Pixel audit — **NOT RUN**.

### 4.4. Pure-function performance

100 iterations после warmup, Node-only measurements:

| Operation | Median |
|---|---:|
| Normalize 975 compositions | 10.386 ms |
| Render 975 compositions | 15.938 ms |
| Render 1 layer | 0.003 ms |
| Render 5 layers | 0.013 ms |
| Render 12 layers | 0.029 ms |
| Render 40 layers | 0.091 ms |
| Render 128 layers | 0.288 ms |
| Render 1000 layers | 2.419 ms |

Это не Obsidian DOM, memory, Android WebView или real-device measurements. Реальная производительность — **NOT RUN**.

## 5. Статус исходных findings D-01–D-13

| ID | Статус PR #22 | Доказательство и остаток |
|---|---|---|
| D-01 | **PARTIAL** | `writeBackgroundToNote` защищает unknown/damaged/own-undefined composition (`src/paletteCatalog.ts:319-323`); dynamic scenarios rejected and preserved. `ThemeModal` uses `existingComposition !== undefined` (`src/ThemeModal.ts:349-353`), поэтому own `undefined` и error path требуют отдельного исправления; см. N-05. |
| D-02 | **PASS для тестированных injection vectors** | Escaped URL/var, comments, nested URL/var/image-set/paint/expression and controls rejected (`src/backgroundComposition.ts:55-91`). Residual grammar gap — N-08; browser execution **NOT RUN**. |
| D-03 | **PARTIAL** | CSS type conversion control removed (`src/PaletteBrowserModal.ts:200-203`), но исходные `cssImage/cssSize/cssPosition/cssRepeat` не отображаются вообще; см. N-10. |
| D-04 | **PASS для active catalog** | Four categories and active migration verified; archived background migration остаток — N-07. |
| D-05 | **PASS static** | `stringifyYaml` используется вместо manual YAML interpolation (`src/ThemeModal.ts:1,403`); actual Obsidian serializer runtime **NOT RUN**. |
| D-06 | **FAIL** | Ordinary in-place rollback and ordinary concurrency pass, но confirmed queue deadlock, order-loss, undefined-loss и direct writers: N-01, N-03, N-05, N-06. |
| D-07 | **PASS** | Matrix: legacy none/theme/category/both = kept/removed/kept/removed; background category removal works. Individual tombstone intentionally wins; base/current difference is expected fix, not a new regression. |
| D-08 | **FAIL** | Top-level prototype keys filtered, но malformed color types crash `isBackgroundCatalogEntry`; nested unsafe keys retained: N-02. |
| D-09 | **PARTIAL** | CSS metadata and composition bounds work for tested ASCII cases; 4 MB limit counts UTF-16 code units, not bytes: N-09. |
| D-10 | **PASS static disclosure** | Five dynamic legacy patterns marked approximate (`src/PaletteBrowserModal.ts:490-497`); real visual parity **NOT RUN**. |
| D-11 | **PASS** | 0/975 default catalog records contain legacy color placeholders. |
| D-12 | **PASS static** | Release notes contain 1.2.0 and 0 external image requests; README documents `vibgyor-background`. |
| D-13 | **PASS static** | Clean lint; `ownerDocument.activeElement` used, declarative `showReleaseNotes` definition present. Real screen-reader/popout/touch acceptance **NOT RUN**. |

## 6. Подтверждённые новые findings

### N-01 — High — cyclic/BigInt snapshot error deadlocks the mutation queue

- **Files:** `src/paletteCatalog.ts:86-101`, `src/paletteCatalog.ts:103-117`, `src/paletteCatalog.ts:158-163`.
- `snapshot` clone is performed after `await previous` but before entering the `try/finally` that calls `release()`. `JSON.stringify` throws for cyclic objects and BigInt; the gate remains pending forever.
- **Reproduction:** state with `state.themes[0].self = state.themes[0]`: first call rejected `Converting circular structure to JSON`; second call returned `status: "timeout"` after 150 ms. BigInt produced `Do not know how to serialize a BigInt`, then the same timeout.
- **Impact:** all later mutations for the same settings object can hang; catalog save UI becomes unavailable.
- **Fix:** put snapshot creation inside protected cleanup, use a serialization strategy that handles unsupported values, and always release the queue gate. Add cyclic and BigInt tests followed by a valid mutation.

### N-02 — Medium — malformed settings can crash plugin/catalog initialization

- **Files:** `src/paletteCatalog.ts:25-33`, `src/paletteCatalog.ts:205-221`, `src/paletteCatalog.ts:262-269`; `src/main.ts:17,467-478`.
- `isValidTheme` checks only id/name/category. `isBackgroundCatalogEntry` calls `.toLowerCase()` on unvalidated color fields.
- **Reproduction:** an active theme with `id: "paper-abc123"` and `linkColor: 123` throws `TypeError: theme.linkColor?.toLowerCase is not a function` during normalization; an archived legacy theme with the same malformed color shape also throws when passed to `findThemeForNote`. Equivalent accent/pen cases also throw. An object `pageColor` is accepted without validation.
- `sanitizeLoadedSettingsData` removes top-level `__proto__`, but nested theme `__proto__` remains an own property. Global `Object.prototype` pollution was **not** observed.
- **Impact:** damaged settings can abort `onload` or catalog operations.
- **Fix:** recursively validate and sanitize settings, type-check colors before method calls, filter invalid archived/active records, and add malformed-settings load tests.

### N-03 — Medium — rollback does not restore array order

- **File:** `src/paletteCatalog.ts:125-151`.
- `mergeRollback` restores removed items with `Map.set`, appending them, and does not restore a pure reorder when item contents are unchanged.
- **Reproduction:** before categories `[A,B,C]`; failed save after `reverse()` leaves `[C,B,A]`. Failed save after removing middle `B` leaves `[A,C,B]` instead of `[A,B,C]`.
- **Impact:** failed mutations do not restore exact state; order-sensitive catalogs/layers/tombstones can be changed despite reported rollback.
- **Fix:** use order-preserving snapshots/merge logic and regression tests for reverse, middle deletion and concurrent edits.

### N-04 — Medium — CSS metadata commas desynchronize renderer lists

- **Files:** `src/backgroundComposition.ts:84-91`, `src/backgroundComposition.ts:307-323`.
- `cssSize`, `cssPosition` and `cssRepeat` allow commas, but the renderer splits only `cssImage` and pushes the entire metadata string once per image.
- **Reproduction:** a CSS layer with two images and `cssSize: "16px 16px, 32px 32px"`, `cssPosition: "0% 0%, 50% 50%"`, `cssRepeat: "repeat, no-repeat"` is accepted. Rendered list lengths are `image: 2`, `size: 4`, `position: 4`, `repeat: 4`, `blendMode: 2`.
- **Impact:** crafted or legacy frontmatter can produce incorrectly aligned CSS background lists and wrong geometry.
- **Fix:** parse and align metadata lists per image, or reject ambiguous comma metadata unless counts match; add single-image and multi-image tests.

### N-05 — Medium — direct settings writers and edit-mode errors bypass rollback/error handling

- **Files:** `src/settings.ts:224-267`, `src/main.ts:200-223,480-481`, `src/ThemeModal.ts:348-375`, `src/PaletteBrowserModal.ts:397-414`.
- Settings name/color/remove handlers mutate state and call `saveSettings()` directly instead of `persistCatalogMutation`; image toggle does the same. A failed save therefore has no rollback and can produce an unhandled rejection.
- `ThemeModal.handleApply` edit mode awaits `processFrontMatter` without `try/catch`. A mocked read-only vault rejection propagated out of `handleApply` instead of producing a Notice.
- **Impact:** failed saves can leave in-memory changes and break the UI error path.
- **Fix:** route every mutation through the queue/rollback API and catch/report frontmatter/save errors at the UI boundary.

### N-06 — Low — JSON rollback loses own `undefined` properties

- **File:** `src/paletteCatalog.ts:93-95,125-136`.
- **Reproduction:** an own `pagePattern: undefined` property existed before a failed in-place save. After rollback the name was restored to `Before`, but `Object.hasOwn(theme, "pagePattern")` was `false`.
- **Impact:** rollback is not property-faithful even for JSON-like in-memory states.
- **Fix:** use a deep clone/snapshot that preserves own properties and `undefined`, or immutable structural snapshots; add a regression test.

### N-07 — Low — archived background records bypass migration

- **File:** `src/paletteCatalog.ts:210-221,262-271`.
- `normalizeLoadedTheme` is applied only to `loaded.themes`; `archivedThemes` is copied without the same category/color normalization.
- **Reproduction:** archived `VEL-001` with category `builtin-280` and empty legacy color fields remained unchanged after normalization. It is not resolved by `findThemeForNote` because archived background entries are intentionally excluded; an archived legacy full theme was resolved.
- **Impact:** stale persisted background data and inconsistent migration; immediate note-resolution impact is limited for archived background records.
- **Fix:** apply the same background normalization to archived entries and test old archived recipes.

### N-08 — Low — CSS validator is not a complete grammar check

- **File:** `src/backgroundComposition.ts:55-76`.
- Accepted payloads include `linear-gradient(javascript:foo)` and `linear-gradient(https://example.com/x)`. These are invalid gradient color-stop syntax, so this is a validation/background-suppression issue, not confirmed JavaScript execution or a confirmed network request.
- Escaped URL/var and the other tested dangerous constructs were rejected. Actual browser behavior is **NOT RUN**.
- **Fix:** use a real CSS parser/strict gradient grammar and browser network tests; see [OWASP WSTG — CSS Injection](https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/11-Client_Side_Testing/05-Testing_for_CSS_Injection).

### N-09 — Low — the documented 4 MB bound is UTF-16 length, not bytes

- **File:** `src/backgroundComposition.ts:42,140-144`; `README.md` composition documentation.
- **Reproduction:** a 300-layer Unicode CSS composition serialized to **2 174 914 UTF-16 code units / 4 274 914 UTF-8 bytes** and was accepted by the 4 000 000-code-unit check.
- **Impact:** the payload remains finite, but the documentation's byte-size safety claim is inaccurate and resource use can exceed the stated bound.
- **Fix:** measure UTF-8 bytes (or document code units explicitly) and add Unicode boundary tests.

### N-10 — Medium — legacy CSS read-only values are not actually shown

- **File:** `src/PaletteBrowserModal.ts:200-203`.
- The CSS branch renders only a paragraph and returns. There are no references to `cssImage`, `cssSize`, `cssPosition` or `cssRepeat` in this modal.
- **Impact:** the type-conversion hazard is fixed, but the ТЗ requirement to show original CSS fields read-only is not met; users cannot inspect the preserved geometry in the editor.
- **Fix:** render disabled/read-only CSS fields or a read-only `<pre>` containing all four values, while keeping type conversion disabled.

### N-11 — Medium potential — note title is passed to `vault.create` without path validation

- **File:** `src/ThemeModal.ts:388,406`.
- **Reproduction with a mock vault:** note titles `../outside`, `folder/note`, `/absolute` reached the API as `../outside.md`, `folder/note.md`, `/absolute.md`.
- The plugin itself does not reject dot-dot segments or absolute paths. Whether the real Obsidian `Vault.create` normalizes or rejects them was **NOT RUN** without Obsidian; this is a potential path-traversal risk, not a confirmed host-file write.
- **Fix:** normalize and validate vault-relative paths, reject `..`, absolute paths, backslashes and drive/URL forms, and test with a real vault. Relevant API guidance: [Obsidian Vault/file-system discussion](https://deepwiki.com/obsidianmd/obsidian-api/2.2-vault-and-file-system).

## 7. UI and editor matrix

Statuses are static code-review results, not claims of real Obsidian clicks. Every runtime UI scenario remains **NOT RUN** without Obsidian.

| ID | Static result | Evidence / limitation |
|---|---|---|
| UI-01 Ribbon «Фоны» | PASS static | `main.ts` opens `PaletteBrowserModal`; runtime NOT RUN |
| UI-02 Command palette | PASS static | `open-backgrounds` opens the same modal |
| UI-03 Open category | PASS static | category filter and `activeCategoryId` path present |
| UI-04 Back | PASS static | resets category and rerenders |
| UI-05 Card/preview | PARTIAL | composition shares renderer; legacy five patterns are labeled approximate |
| UI-06 Apply | PARTIAL | frontmatter guard exists; D-01/N-05 edge paths remain |
| UI-07 Add background | PASS static | editor, duplicate-name and category checks present |
| UI-08 Edit | PARTIAL | update preserves fields; N-10 read-only display and rollback issues |
| UI-09 Delete background | PARTIAL | confirmation exists; N-03/N-05 affect failed-save behavior |
| UI-10 Create category | PASS static | empty/duplicate checks and unique ID generation present |
| UI-11 Open category | PASS static | same category render path |
| UI-12 Delete category | PARTIAL | confirmation present; archived migration N-07 |
| UI-13 Empty category | PASS static | empty state and add action present |
| UI-14 Save error | **FAIL** | N-01/N-03/N-05/N-06 prevent reliable rollback/error handling |
| UI-15 Rapid actions | PARTIAL | ordinary queue tests pass; serialization and direct-writer cases remain |
| ED-01 Add layer | PASS static | generated ID and duplicate-ID validation present |
| ED-02 Layer type | PASS for non-CSS | CSS conversion control is blocked |
| ED-03 Pattern select | PASS static | registry-backed options and ID allowlist |
| ED-04 Visibility | PARTIAL | non-CSS checkbox exists; CSS branch returns early |
| ED-05 Layer color | PASS static | native color input and HEX validation |
| ED-06 Opacity | PASS static | 0–100 range and normalization |
| ED-07 Scale | PASS static | 0.2–5 range and normalization |
| ED-08 Angle | PASS static | linear-gradient 0–360 normalization |
| ED-09 Position X/Y | PASS static | radial controls and 0–100 normalization |
| ED-10 Blend mode | PASS static | five-mode allowlist |
| ED-11 Move up | PASS static | first action disabled; reorder logic present |
| ED-12 Move down | PASS static | last action disabled; reorder logic present |
| ED-13 Duplicate | PASS static | new ID and independent primitive fields |
| ED-14 Delete layer | PASS static | splice only selected layer |
| ED-15 Cancel | PASS static | closes without calling `onSave` |
| ED-16 Add | PASS static | name/color/composition validation and save handling |
| ED-17 Save edit | PARTIAL | spread preserves fields; rollback defects remain |
| ED-18 Legacy CSS read-only | **PARTIAL** | conversion blocked, but original CSS values are not displayed (N-10) |
| ED-19 Live preview | PARTIAL | shared composition renderer; legacy approximations labeled |
| ED-20 Focus/accessibility | PARTIAL | `ownerDocument.activeElement` present; real screen-reader/popout acceptance NOT RUN |

## 8. Architecture, compatibility and additional internet audits

- Apply flow: ribbon/command → `PaletteBrowserModal.applyPalette` → `writeBackgroundToNote` → `processFrontMatter` → metadata changed → `applyThemeToLeaf` → shared composition renderer → CSS variables → unload cleanup.
- Catalog flow: modal action → `persistCatalogMutation` → settings mutation → `saveData` → queue/rollback → normalization on reload. N-01/N-03/N-05/N-06 are in this boundary.
- The independent `snippets/vibgyor-universal-notes.css` exists (60 302 bytes), is not referenced by runtime code, and is absent from the install ZIP as required.
- `styles.css` contains 95 `color-mix()` occurrences on 65 lines and no `@supports` fallback. [Can I use color-mix](https://caniuse.com/mdn-css_types_color_color-mix) was consulted; actual Obsidian Android WebView support is **NOT RUN**. A fallback/`@supports` compatibility test is required.
- Additional sources consulted: [npm ci / strict-allow-scripts](https://docs.npmjs.com/cli/ci.html#strict-allow-scripts), [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations), [OWASP CSS Injection](https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/11-Client_Side_Testing/05-Testing_for_CSS_Injection), [W3C contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Sass identifier escapes](https://github.com/sass/sass/blob/main/accepted/identifier-escapes.md), and an [Obsidian `stringifyYaml` API reference mirror](https://marcusolsson.github.io/obsidian-plugin-docs/reference/typescript/functions/stringifyYaml). The official Obsidian stringifyYaml URL returned “Not found” during retrieval; no runtime serializer claim is based on that page.
- `npm install --global --ignore-scripts npm@12.2.3` in CI uses an exact version but no lockfile/integrity pin. This is a supply-chain hardening opportunity, not a confirmed vulnerable dependency.

## 9. NOT RUN / blocked

- Real Obsidian Desktop and Android installation and acceptance.
- Visual review of all 975 recipes in Reading View and Live Preview.
- Real touch, keyboard, screen-reader and popout-window acceptance.
- Real-device performance, DOM node counts, memory and Android WebView measurements.
- Browser confirmation of CSS network execution, invalid-gradient handling and `color-mix` behavior.
- Actual Obsidian `stringifyYaml` serialization and YAML parse round-trip.
- Real vault behavior for `../`, absolute and folder-containing note titles.
- Code-scanning alert API retrieval: previously returned HTTP 403 `Resource not accessible by integration`; not retried through another route.
- GitHub Release publication and PR merge; neither was performed.

## 10. Recommended fix order

1. Fix N-01 queue cleanup and unsupported serialization first.
2. Fix N-02 recursive settings validation and malformed archived/active records.
3. Fix N-03/N-06 exact rollback, then N-05 direct writers and edit-mode error handling.
4. Fix N-04 CSS metadata/list alignment and add crafted-frontmatter renderer tests.
5. Fix N-10 read-only CSS display and N-07 archived migration.
6. Fix N-08 CSS grammar and N-09 byte accounting; add browser tests where possible.
7. Fix N-11 note-path validation and run a real vault test.
8. Run the complete manual Obsidian Desktop/Android acceptance matrix and real-device performance tests before merge or release.

## 11. Workspace state

The audit used a temporary clean checkout of PR head `82e27016...`; temporary scripts, dependencies and downloaded artifacts were removed. The delivery branch is `vibe/audit-pr22-ca34da` based on `origin/main` (`d9d968b`). No production source, recipe, existing PR, release or user data was modified. This report is the only intended file change.
