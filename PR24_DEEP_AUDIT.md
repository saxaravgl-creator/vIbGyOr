# Независимый глубокий аудит VIBGYOR PR #24

## 1. Вердикт

**FAIL для PR #24 как законченного исправления аудита и кандидата на merge.**

PR #24 устранил исходный deadlock очереди при cyclic/BigInt-данных, восстановил обычный порядок массивов и own `undefined`, добавил рекурсивную очистку settings, миграцию archived records, UTF-8 ограничение и read-only отображение legacy CSS. Автоматические проверки и полный structural audit каталогов прошли.

Однако независимая асинхронная проверка подтвердила новые дефекты rollback: ошибка inside `mutate()` может оставить новые top-level свойства, delete/re-add race может создать duplicate ID, а внешнее удаление свойства может быть отменено. Дополнительно обнаружены неполная валидация сохранённых данных, пробелы в path validation, отсутствие Android WebView fallback для `color-mix()` и ложнопозитивный статический тест.

Поэтому PR #24 следует оставить **Draft** до исправления P24-01–P24-03 и повторного поведенческого regression audit. CI, 99/99 тестов, lint, build, dependency audit, CodeQL и artifact attestation не заменяют ручную приёмку в Obsidian Desktop/Android. Эти среды в sandbox недоступны: **NOT RUN**.

Production code, рецепты, ветки и существующие PR #19–#24 во время аудита не изменялись. Merge и release не выполнялись.

## 2. Точные refs и scope

| Элемент | Значение |
|---|---|
| Repository | `saxaravgl-creator/vIbGyOr` |
| PR | `#24`, Open, Draft, `MERGEABLE` |
| PR URL | https://github.com/saxaravgl-creator/vIbGyOr/pull/24 |
| Head branch | `fix/pr22-deep-audit-findings-2027-01-02` |
| PR head | `364dbf0eb6a18a5435da94f6cf795d92d7558f9a` |
| Base branch | `fix/pr19-deep-audit-findings-2027-01-02` |
| Base SHA | `82e270166ae290f45b45b131ed5b15508f296f6a` |
| PR updatedAt | `2027-01-02T17:51:05Z` |
| PR diff | 8 files, 482 insertions, 142 deletions |
| Vlogen source ref | `origin/Vlogen`, `8920bf0802045116f8c591ecad53fad4800b95dc` |
| Audit time | `2027-01-02T18:08:23.146Z` |
| Audit runtime | Node `v22.24.0`; npm `12.2.3` через `npx` |
| Delivery branch for this report | `vibe/audit-pr24-ca34da`, от `origin/main` `d9d968b` |

Аудитировался фактический head PR #24, а не старый code SHA из ТЗ и не документационная ветка. Четыре локальные Vlogen-файла побайтово совпали с файлами `origin/Vlogen` на commit `8920bf...`; `docs/PALETTE_CATALOG.md` побайтово совпал с blob PR #24 head.

Методы аудита: clean detached worktree, transpile фактического TypeScript source, асинхронные race/mutation scenarios, полный parser обоих каталогов, пересчёт WCAG, artifact API download, SHA-256/cmp, SLSA verification, статический scan runtime sinks и внешние документы по CSS, Obsidian, WCAG, npm и GitHub Attestations.

## 3. Команды и автоматические результаты

| Проверка | Результат |
|---|---|
| `gh pr view 24 --repo saxaravgl-creator/vIbGyOr` | Head и base зафиксированы; Open, Draft, `MERGEABLE` |
| `gh pr checks 24 --repo saxaravgl-creator/vIbGyOr` | Все listed checks pass, включая CodeQL и build/verify для Node 22/24/26 |
| `npx --yes npm@12.2.3 ci --strict-allow-scripts` | PASS, 327 packages, 0 vulnerabilities |
| `npm test` после удаления временных audit-скриптов | PASS, **99/99**, 0 failed |
| `npm run lint` | PASS, 0 errors и 0 warnings |
| `npm run build` | PASS, `tsc -noEmit -skipLibCheck` + esbuild |
| `npm run audit:dependencies` | PASS, `found 0 vulnerabilities` |
| `npm audit signatures` | PASS, 327 registry signatures, 92 attestations |
| `npm ls --all` | exit 0 |
| `git diff --check 82e27016...364dbf0...` | PASS |
| GitHub Actions pin audit | 12/12 `uses` references pinned to full 40-character SHAs |
| Lockfile audit | 351/351 package entries have registry URLs and integrity; 0 non-registry entries |
| Secret-like pattern scan of PR diff | 0 GitHub token, private-key, API-key, password and secret assignments found |
| Static runtime sink scan | No `eval`, `new Function`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `fetch`, `XMLHttpRequest`, `vault.adapter` or Node child_process in runtime source |

CodeQL listed check passed. Получение code-scanning alerts через API было заблокировано HTTP `403 Resource not accessible by integration`; этот отдельный API-audit — **NOT RUN**, повторный обход через другой route не выполнялся.

## 4. Подтверждённые новые findings

### P24-01 — High — ошибка inside `mutate()` оставляет новые top-level настройки

- **Files:** `src/paletteCatalog.ts:194-242`, especially `:209-236`.
- Если `mutate()` добавляет новый top-level ключ и затем throwing, `afterMutation` остаётся `undefined`. Catch выполняет только `Object.assign(state, cloneCatalogValue(snapshot))`; новый ключ, отсутствующий в snapshot, не удаляется.
- **Reproduction:** состояние имело обычные catalog fields; mutation changed `name`, добавил `unexpectedTopLevel = {leak: true}` и throwing. Результат `false`, `save` не вызывался, `name` восстановилось, но `unexpectedTopLevel` осталось в state.
- **Impact:** частичный rollback нарушает contract сохранности settings. Неожиданные свойства могут попасть в последующий `saveData` и изменить состояние плагина.
- **Fix:** обрабатывать исключение mutation так же faithfully, как ошибку save: удалять собственные ключи, добавленные операцией, и восстанавливать удалённые/изменённые ключи, не стирая независимые concurrent edits. Добавить regression test для throw после добавления top-level и nested данных.

### P24-02 — High — delete/re-add race создаёт duplicate catalog IDs

- **File:** `src/paletteCatalog.ts:141-167`, ID-aware branch `:150-160`.
- **Reproduction:** before categories `[A,B,C]`; own mutation удалил `B`, во время failed save external writer добавил `{id: "B", name: "External"}`.
- Точный итог: `result: false`, `ids: ["A","B","C","B"]`, `names: ["A","B","C","External"]`.
- **Impact:** duplicate ID делает theme lookup и update/delete операции неоднозначными; возможны повреждение каталога и неправильное применение рецепта.
- **Fix:** three-way merge должен обрабатывать delete и re-add одного logical ID как conflict, а не как два независимых элемента. Обязательно enforce unique IDs перед committing state и добавить regression tests для delete/re-add, reorder и same-ID edit.

### P24-03 — Medium — rollback отменяет внешнее удаление свойства

- **File:** `src/paletteCatalog.ts:169-189`, branch `:183-184`.
- **Reproduction:** own mutation изменил `theme.name` на `Own`; во время failed save external writer выполнил `delete theme.name`. После rollback `hasName: true`, `name: "Before"`.
- **Impact:** внешнее удаление теряется, хотя цель three-way rollback — сохранять независимые later edits. Это может вернуть устаревшее значение в settings.
- **Fix:** различать собственное изменение и внешнее удаление по `before/after/current`; для `afterHas && !currentHas` не restoring before value слепо. Define and test conflict policy for external deletion.

### P24-04 — Medium — нормализация сохранённых данных не проверяет значения и молча удаляет дубликаты

- **File:** `src/paletteCatalog.ts:284-302,319-336,361-369`.
- `isValidTheme` и `isValidArchivedTheme` проверяют types, но не HEX values и не `backgroundComposition`. `Map` по ID silently keeps last record.
- **Reproduction:** active and archived records с `pageColor: "red"` и composition `{version: 99}` были приняты без threw. Два active record с одинаковым `id: "same"` дали только `Second`; два archived record с тем же ID также дали только `Second`.
- **Impact:** damaged values могут сохраниться и позже привести к rejected background или неправильному rendering; duplicate user records silently потеряются при нормализации.
- **Fix:** validate color/composition schema during load, reject or quarantine malformed records explicitly, and define duplicate-ID conflict handling without silent data loss. Add active/archived malformed-value and duplicate-ID tests.

### P24-05 — Medium potential — custom note path validation не соответствует guidance Obsidian

- **File:** `src/ThemeModal.ts:7-15,406-428`.
- Новая функция rejects literal `..`, absolute paths, backslashes, drive/URL forms и NUL, но не вызывает Obsidian `normalizePath()` и не rejects hidden config paths, percent-encoded dot segments или Windows reserved names.
- **Observed accepted values:** `.obsidian/config` → `.obsidian/config.md`; `%2e%2e/outside` → `%2e%2e/outside.md`; `folder/%2e%2e/outside` → `folder/%2e%2e/outside.md`; `CON` → `CON.md`; `NUL.txt` → `NUL.txt.md`.
- **Impact:** possible hidden-file/config-directory creation or cross-platform path errors. Outside-vault write и real Vault decoding/normalization **NOT CONFIRMED / NOT RUN**.
- **Fix:** использовать Obsidian `normalizePath()` plus explicit vault-relative policy, reject config/hidden/reserved/encoded traversal forms as required, and test with a real Vault on Desktop and Android. Official guidance: [Obsidian Plugin guidelines — normalizePath](https://docs.obsidian.md/plugins/releasing/guidelines).

### P24-06 — Medium — Android WebView compatibility fallback отсутствует

- **Files:** `styles.css` (124 occurrences of `color-mix` across `styles.css` and `snippets`), `manifest.json:9` (`isDesktopOnly: false`).
- No `@supports` fallback for `color-mix()` was found. Can I WebView lists Android WebView support from **111**; older system WebViews can discard declarations containing unsupported `color-mix()`.
- **Impact:** на старых Android WebView могут не отрисовываться patterns/metadata styles, хотя plugin declared mobile support. Real Android version and visual result **NOT RUN**.
- **Fix:** add `@supports`/rgba fallbacks or avoid `color-mix()` for critical backgrounds, and test the oldest supported Android WebView. Compatibility source: [Can I WebView — color-mix](https://caniwebview.com/features/mdn-css-type-color-colormix/).

### P24-07 — Medium — CSS grammar validation remains incomplete

- **Files:** `src/backgroundComposition.ts:55-102,279-293`.
- `CSS.supports("background-image", image)` checks only the image, not `background-size`/`background-position` grammar. `splitTopLevelCssList()` filters empty parts, so leading, trailing and double commas are silently normalized.
- **Reproduction without a browser CSS global:** `linear-gradient(data:text/plain,x)` and `linear-gradient(file:///tmp/x)` were accepted; leading/trailing/double-comma metadata was accepted and rendered as normalized lists. `javascript:`, `http:`, `https:` and `url(...)` test vectors were rejected.
- **Impact:** invalid CSS can be persisted and produce suppressed backgrounds or incorrect geometry. JavaScript execution and network requests were **not confirmed**; real browser behavior is **NOT RUN**.
- **Fix:** reject empty list elements and validate every CSS property with the native parser or a strict grammar; block all unsafe URL schemes and add real browser network/DOM tests. OWASP context: [WSTG — Testing for CSS Injection](https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/11-Client_Side_Testing/05-Testing_for_CSS_Injection).

### P24-08 — Low — один regression test является ложнопозитивным

- **Files:** `test/paletteCatalog.test.mjs:885-888`, `src/ThemeModal.ts:360-363`.
- Assertion checks for `existingComposition !== undefined && !normalizeBackgroundComposition(existingComposition)`, but that exact text occurs in a regression comment at `src/ThemeModal.ts:360`. Live code uses `hasExistingComposition` at `:361-363`.
- Thus the test passes even if the live guard regresses; many other new tests inspect source text rather than execute Obsidian APIs.
- **Impact:** `99/99` is not sufficient evidence for frontmatter, Vault, UI or error-path correctness.
- **Fix:** remove old-code text from comments or assert behavior with mocks; add executable tests for own `undefined`, thrown `processFrontMatter`, Vault path handling and queue writers.

### P24-09 — Low — byte limit применяется после serialization/allocation

- **File:** `src/backgroundComposition.ts:151-156`.
- `JSON.stringify(value)` and `TextEncoder.encode()` execute before the 4,000,000-byte rejection. The limit bounds accepted data, not peak input processing.
- **Measured additional resource cases:** 1,000 layers accepted (~5.17 ms); 10,000 accepted (~18.26 ms); 30,000 rejected (~14.44 ms); 100,000 rejected (~55.20 ms), serialized size 17,688,914 bytes. No hang occurred in Node.
- **Impact:** potentially high memory/CPU use for very large damaged input, especially on mobile. Real-device memory/performance **NOT RUN**.
- **Fix:** consider an input-size/layer-work budget before expensive serialization while preserving the requirement not to impose a fixed layer-count ceiling; measure mobile memory.

## 5. Статус исходных findings N-01–N-11 и D-01–D-13

| ID | Статус PR #24 | Доказательство и остаток |
|---|---|---|
| N-01 | **PASS для original deadlock / NEW FAIL** | Cyclic и BigInt больше не блокируют queue; later mutation succeeds. P24-01 shows a different mutation-throw rollback defect. |
| N-02 | **PARTIAL** | Malformed numeric color fields no longer crash tested normalization; recursive sanitizer and null prototypes pass. P24-04 shows invalid values and duplicate IDs remain. |
| N-03 | **PASS ordinary / FAIL concurrent edge** | Reverse, middle deletion and own `undefined` rollback pass. P24-02/P24-03 show remaining three-way merge defects. |
| N-04 | **PASS normal multi-image / PARTIAL grammar** | Normal two-image size/position/repeat/blend lists align. Empty comma elements and metadata grammar remain P24-07. |
| N-05 | **PASS static / runtime NOT RUN** | Settings/image/version writers use the queue; edit frontmatter errors are caught. Actual Obsidian API behavior remains untested. |
| N-06 | **PASS ordinary own-undefined / NEW FAIL** | Own `undefined` survives ordinary failed-save rollback. P24-01 covers mutation-throw path. |
| N-07 | **PASS tested migration** | Archived old background category migrates to `builtin-280-vel`; obsolete color fields are removed. |
| N-08 | **PARTIAL** | Tested `javascript`/HTTP(S)/escaped URL vectors rejected. `data:`/`file:` and metadata grammar remain P24-07. |
| N-09 | **PASS byte accounting** | Unicode composition with 2,151,814 UTF-16 code units / 4,248,814 UTF-8 bytes was rejected. P24-09 notes pre-limit allocation. |
| N-10 | **PASS static** | Read-only `<pre>` contains `cssImage`, `cssSize`, `cssPosition`, `cssRepeat`; actual modal UI **NOT RUN**. |
| N-11 | **PARTIAL** | Literal traversal/absolute/URL forms rejected. P24-05 lists remaining path-policy gaps; real Vault **NOT RUN**. |
| D-01 | **PASS helper / static UI** | `writeBackgroundToNote` rejects own `undefined` and unknown compositions while preserving data; ThemeModal guard is present. Real API **NOT RUN**. |
| D-02 | **PARTIAL** | Tested injection vectors rejected; complete CSS grammar and browser execution remain open. |
| D-03 | **PASS static** | CSS type conversion remains blocked and original values are displayed read-only. |
| D-04 | **PASS tested catalogs** | Four 280 categories and archived migration pass; P24-04 concerns malformed/duplicate input. |
| D-05 | **PASS static** | `stringifyYaml` is used; actual Obsidian serializer runtime **NOT RUN**. |
| D-06 | **FAIL** | Ordinary rollback improved, but P24-01–P24-03 prevent calling rollback complete. |
| D-07 | **PASS** | Individual tombstone precedence and category behavior match expected matrix. |
| D-08 | **PARTIAL** | Recursive prototype filtering and malformed-type crash fix pass; value validation/duplicates remain. |
| D-09 | **PASS byte bound / resource caveat** | UTF-8 byte check works; pre-serialization resource use remains P24-09. |
| D-10 | **PASS static disclosure** | Five approximate legacy previews remain labeled; visual parity **NOT RUN**. |
| D-11 | **PASS** | Full catalog audit found 0/975 records with legacy color placeholders. |
| D-12 | **PASS static** | Release notes/version/docs checks pass; no external release-note images found. |
| D-13 | **PASS static / compatibility caveat** | Lint, focus/popout source patterns and declarative settings pass; Android `color-mix` fallback is P24-06. |

## 6. Полный audit данных и renderer

### 6.1. Библиотека 695

- 695 records; 695 unique IDs, names and base HEX colors.
- 2,465 composition layers; maximum 5 layers per recipe.
- 0 schema errors, 0 normalization changes, 0 idempotence errors, 0 render errors and 0 list-alignment errors.
- Exact comparison with all four Vlogen files: 695/695 recipes, 0 missing/extra IDs, 0 name/base-color mismatches, 0 layer mismatches, 0 description mismatches, 0 layer parse errors.
- 0 duplicate visual groups by `pageColor + rendered CSS`.
- Informational: seven registered pattern IDs are unused by catalog 695: `cornell`, `graph-paper-fine`, `margin-lines`, `pinstripe`, `brick`, `plaid`, `aurora`.

### 6.2. Библиотека 280

- 280 records; VEL/SIL/BLO/OPU counts exactly 70/70/70/70.
- 280 unique IDs, names and base colors; 1,000 composition layers.
- Exact comparison with `docs/PALETTE_CATALOG.md`: 0 missing/extra IDs, 0 name/base-color mismatches, 0 layer mismatches and 0 parse errors.
- Source Markdown and renderer produce **1,160 actual CSS images**; multi-image pattern layers explain the difference from 1,000 composition layers.
- 20 source recipes omit `background-size`; adapter substitutes `100% 100%`: `VEL-015`, `VEL-023`, `VEL-031`, `VEL-054`, `VEL-062`, `SIL-015`, `SIL-023`, `SIL-031`, `SIL-054`, `SIL-062`, `BLO-015`, `BLO-023`, `BLO-031`, `BLO-054`, `BLO-062`, `OPU-005`, `OPU-013`, `OPU-021`, `OPU-044`, `OPU-052`. Visual equivalence requires browser acceptance: **NOT RUN**.
- Cross-catalog: 975 unique IDs; 0/975 records contain own `linkColor`, `accentColor` or `penColor`.

### 6.3. WCAG и pattern ink

- Recalculated **7,645** claimed ratios: 0 mismatches and 0 parse errors.
- 0 ratios below 4.5:1 and 0 below 7:1; minimum `7.010716224161801` for `ALC-008`, `accent-primary`, `#595718` against `#F8F7F7`.
- For all 975 base colors, black/white pattern ink selection has minimum **4.583548463374565:1** for `VAP-007`, `#CE2FA6` with white ink; 0 below 4.5:1 and 0 below 3:1.
- These are static calculations for specified opaque sRGB pairs, not proof of readability over real gradients, blend modes and patterns. [WebAIM contrast guidance](https://webaim.org/articles/contrast/) explicitly says text over gradients/images still needs testing at the lowest-contrast area; full gradient worst-pixel audit — **NOT RUN**.

### 6.4. Pure-function performance

100 iterations after warmup, Node-only measurements:

| Operation | Median |
|---|---:|
| Normalize 975 compositions | 11.887 ms |
| Render 975 compositions | 18.816 ms |
| Render 1 layer | 0.0039 ms |
| Render 5 layers | 0.0137 ms |
| Render 12 layers | 0.0293 ms |
| Render 40 layers | 0.0921 ms |
| Render 128 layers | 0.2876 ms |
| Render 1000 layers | 2.431 ms |

Это не Obsidian DOM, memory, Android WebView или real-device measurements. Реальная производительность — **NOT RUN**.

## 7. Artifact и provenance PR #24

Два artifact были связаны с head `364dbf0eb6a18a5435da94f6cf795d92d7558f9a`; artifact PR #22 `18479471680` не использовался как доказательство PR #24.

| Artifact | Run / head | Container SHA-256 | Inner ZIP SHA-256 | Expires |
|---|---|---|---|---|
| `18481205571` | `53334765768` / `364dbf0...` | `14a13341e4893c01e765684d9f1199445bfd981573c8873d4e7a2777ce6b769b` | `12f500eab4af715d21ada86a06986f4b45ba6899a805f187937e4df692c73cbf` | `2027-02-01T17:51:51Z` |
| `18480642598` | `53334758548` / `364dbf0...` | `20a9d5260f631ab44815c1b21142bdb32c9c7cdca5e02a6aaf4aceacf70bcb1a` | `8f9084bde9ebba0411fb45072d928863d1b0d91c5136cb884038cc62c05944f2` | `2027-02-01T17:51:29Z` |

- Neither artifact was expired at verification time.
- `main.js`, `styles.css`, `manifest.json` and `README.md` from both inner ZIPs matched the local PR #24 production build byte-for-byte.
- Payload SHA-256: `main.js` `9890e51070254ae9d029c6c24286ae6eee1bb552f0d9e42f5c5f02cbefa66b02`; `styles.css` `c79a9a55e2decb1a66f9ad188d8d71194ccc5512128c89b78c0fec23d05f8f6b`; `manifest.json` `863a79fdaef1597a6b162a2a015154c35312f04469943f6cc752b4f72efa068b`; `README.md` `e5fcc3d8a948ca5ba1ffbde4a6abf35401f76307825abbe4bcf4de6f6aae1326`.
- `gh attestation verify` exited 0 for both inner ZIPs. For artifact `18481205571`, verified subject digest matched its inner ZIP, predicate was SLSA provenance v1, signer was `.github/workflows/lint.yml@refs/pull/24/merge`, runner was GitHub-hosted, and invocation was run `53334765768/attempts/1`.
- The attestation describes the PR merge ref and its resolved commit; it is not, by itself, a direct signature of the head SHA. Artifact attestations establish provenance/integrity, not code security. GitHub documentation: [Artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations). Attestation alone is SLSA Build Level 2; reusable isolated build workflows are needed for the Level 3 claim.

## 8. Дополнительные internet-based аудиты

| Метод / источник | Что проверено | Результат |
|---|---|---|
| [MDN TextEncoder.encode](https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder/encode) | UTF-8 byte accounting instead of UTF-16 length | PASS for tested boundary; P24-09 notes allocation before check |
| [MDN CSS.supports](https://developer.mozilla.org/en-US/docs/Web/API/CSS/supports_static) | Native parser hook for `background-image` | Hook is called and mock rejection works; only image property is checked; real browser **NOT RUN** |
| [OWASP WSTG CSS Injection](https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/11-Client_Side_Testing/05-Testing_for_CSS_Injection) | URL-based CSS injection/exfiltration risk | Tested `url()`, escaped URL, `javascript:` and HTTP(S) vectors rejected; residual grammar gap P24-07 |
| [Obsidian Plugin guidelines](https://docs.obsidian.md/plugins/releasing/guidelines) | User path normalization and atomic frontmatter APIs | Custom path function does not use `normalizePath()`; P24-05; real Vault **NOT RUN** |
| [WebAIM Contrast](https://webaim.org/articles/contrast/) | Gradients/images/transparency accessibility | Static opaque pairs pass; actual gradient worst-pixel review **NOT RUN** |
| [Can I WebView color-mix](https://caniwebview.com/features/mdn-css-type-color-colormix/) | Android WebView compatibility | Support starts at Android WebView 111; no fallback found; P24-06 |
| [GitHub Artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) | Provenance and verification policy | Both PR #24 ZIPs verify; SLSA L2 provenance, not a security guarantee or L3 isolated builder |
| [npm ci documentation](https://docs.npmjs.com/cli/ci.html) | Frozen lockfile install and script policy | `npm ci --strict-allow-scripts` passed; 351/351 lock entries have registry integrity |
| Deep-clone review | Cycles, BigInt, own `undefined`, null prototypes | Tested cases pass; custom clone is not a general structuredClone replacement for Map/Set/typed arrays/accessors; those types are outside normal JSON settings and were not accepted as proof |

## 9. NOT RUN / blocked

- Установка ZIP в реальный Obsidian Desktop и Android.
- Реальные клики, касания, клавиатура, screen reader, Reading View, Live Preview и popout-окна.
- Реальный Vault API: `normalizePath`, `Vault.create`, encoded traversal, hidden config directories и реальные ошибки `processFrontMatter`.
- Реальный браузер/CSSOM: native parsing of malformed gradients/metadata, network requests, Android WebView `color-mix()` и визуальная проверка всех 975 recipes.
- Полный WCAG worst-pixel audit поверх реальных градиентов, blend modes и узоров.
- Real-device memory, CPU и performance measurements.
- Code-scanning alerts API: HTTP 403; отдельный alerts audit **NOT RUN**.
- Прямой W3C page retrieval был недоступен; для contrast methodology использован WebAIM вместо повторного blocked request.

## 10. Рекомендуемый порядок исправления

1. Исправить P24-01–P24-03: atomic mutation-throw rollback и correct three-way conflict handling, включая unique IDs и external deletion.
2. Исправить P24-04: validate values/compositions and define duplicate-ID handling without silent data loss.
3. Исправить P24-05 через Obsidian `normalizePath()` и real Vault tests.
4. Исправить P24-07: strict CSS list/metadata grammar and real browser tests.
5. Исправить P24-06: Android WebView fallbacks and oldest-supported-device acceptance.
6. Заменить source-pattern assertions поведенческими regression tests, включая P24-08.
7. После fixes повторить все 99+ tests, catalog/WCAG, artifact verification и manual Obsidian Desktop/Android acceptance.

**Merge recommendation:** не объединять PR #24 с PR #22 как завершённое исправление, пока P24-01–P24-03 не закрыты поведенческими тестами. PR #24 остаётся Draft; `main` не изменялся.

## 11. Workspace state

- Temporary audit scripts and `/tmp/vibgyor-pr24-audit` worktree were removed.
- `git worktree list` contains only `/workspace/github__saxaravgl-creator__vIbGyOr`.
- This report is delivered on `vibe/audit-pr24-ca34da`; no production files were changed for the audit.
- Earlier PRs #19, #20, #21, #22, #23 and #24 were not edited, merged or released.
