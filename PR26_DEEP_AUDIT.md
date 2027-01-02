# PR #26 — сквозной глубокий аудит

**Дата аудита:** 2027-01-02 19:12 UTC  
**Репозиторий:** `saxaravgl-creator/vIbGyOr`  
**Объект:** [PR #26](https://github.com/saxaravgl-creator/vIbGyOr/pull/26), Open / Draft  
**Head:** `2209c3d727032db87b53471abb98c14745537117`  
**Base:** `fix/pr22-deep-audit-findings-2027-01-02` @ `364dbf0eb6a18a5435da94f6cf795d92d7558f9a`  
**Кодовый commit:** `ab2acbf0ca2957674f99418c037de8a9a8934b31`

## 0. Итоговый вердикт

**CHANGES REQUIRED — PR #26 нельзя считать готовым к merge.**

Автоматические проверки, полная проверка каталогов, supply-chain проверки и криптографическая проверка артефактов прошли. Однако независимые поведенческие тесты нашли **5 воспроизводимых дефектов (P26-01–P26-05)**, ещё один дефект контрольного потока frontmatter (P26-06) и одно низкоприоритетное наблюдение по валидации путей.

Главный риск — не красивый CI, а сохранность данных:

* category/ID tombstones могут скрыть или удалить legacy full themes;
* переименование archived ID может разорвать `theme-id` в старых заметках;
* новый CSS allowlist отклоняет валидные legacy-CSS значения;
* новый Android fallback содержит синтаксически повреждённый CSS;
* защита неизвестной композиции в `ThemeModal` не гарантирует отсутствие записи frontmatter.

PR #26, PR #22, PR #24 и `main` во время аудита не изменялись. Этот отчёт доставлен отдельной report-only веткой и draft PR.

### Реестр находок

| ID | Severity | Кратко | Подтверждение |
|---|---|---|---|
| P26-01 | High | Category-only tombstone скрывает legacy theme при нормализации/reload | Executable reproduction |
| P26-02 | High | Индивидуальное удаление background удаляет legacy record с тем же ID | Executable reproduction |
| P26-03 | High | Переименование archived ID разрывает resolution старых заметок | Executable reproduction |
| P26-04 | Medium | CSS metadata grammar несовместима с CSS и неполна в fallback | Executable observation matrix + MDN |
| P26-05 | Medium | Повреждённый Android fallback в `snippets/vibgyor-universal-notes.css` | CSS parser error |
| P26-06 | Medium | Unknown-composition guard не отменяет `processFrontMatter` save | Code path + Obsidian API contract; real write **NOT RUN** |
| P26-07 | Low | Control characters и decoded separators не отклоняются в path helper | Hardening observation; real Vault **NOT RUN** |

## 1. Объект и границы аудита

PR #26 содержит 12 изменённых файлов: `1095 insertions(+), 185 deletions(-)` относительно base `364dbf0…`.

Изменены:

* `src/paletteCatalog.ts`;
* `src/backgroundComposition.ts`;
* `src/ThemeModal.ts`;
* `src/main.ts`;
* `src/safeVaultPath.ts` (new);
* `styles.css`;
* `snippets/vibgyor-universal-notes.css`;
* tests и `docs/PALETTE_BROWSER_AI_HANDOFF.md`.

Commit `ab2acbf…` — последний кодовый commit. Родитель head `2209c3d…` — `ab2acbf…`; diff между ними содержит только 39 insertions в `docs/PALETTE_BROWSER_AI_HANDOFF.md`. Код `ab2acbf…` и `2209c3d…` идентичен.

Аудит включал:

1. static review всего PR diff;
2. unit/regression и поведенческие edge cases;
3. полную проверку catalog 695 + 280;
4. exact comparison с исходными Vlogen/legacy данными;
5. WCAG recalculation и renderer/list consistency;
6. rollback, concurrent mutation, migration, tombstones и duplicate IDs;
7. CSS injection, CSS grammar и Android fallback;
8. vault path validation;
9. composition size preflight differential testing;
10. CI, dependencies, lockfile, Action pins, secrets scan, ZIP и attestations;
11. внешнюю проверку методик по MDN, Obsidian, WebAIM, Can I WebView и GitHub Docs.

Не выполнялись изменения production code, каталогов рецептов, существующих PR, merge или release.

## 2. Подтверждённые находки

### P26-01 — High: category tombstone применяется ко всем themes, включая legacy

**Код:** `src/paletteCatalog.ts:478-485`.

Текущая логика:

```ts
// Tombstones belong to the background catalog only. Never let them hide or
// delete legacy full themes that happen to share an ID/category.
const shouldKeepTheme = (theme: T): boolean =>
    !removedThemeIds.includes(theme.id) && !removedCategoryIds.includes(theme.category);
```

Комментарий и код противоречат друг другу: `removedCategoryIds` проверяется без `isBackgroundCatalogEntry(theme)`. Поэтому category-only tombstone скрывает и background-only, и legacy full theme.

**Reproduction:**

* defaults/loaded settings содержат legacy `{id:"legacy", category:"shared"}` и background `{id:"paper-abc123", category:"shared", isBackgroundOnly:true}`;
* loaded `removedCategoryIds:["shared"]`;
* ожидается: legacy остаётся, background-only tombstoned;
* факт: assertion `legacy theme was hidden by a background-category tombstone` fails.

Это не только immediate deletion. Проблема воспроизводится при загрузке старых сохранённых настроек и нормализации. Следующий `saveSettings()` может зафиксировать потерю legacy record.

**Требуемое исправление:** как минимум `removedCategoryIds` должен применяться только к background catalog entries; legacy full themes должны игнорировать background category tombstone. Для `removedThemeIds` нужно сохранить типизированную семантику tombstone, чтобы background tombstone не скрывал legacy record с тем же ID, но intentional legacy tombstone продолжал работать. Согласовать исправление с существующим test `individual legacy theme tombstone wins over a category tombstone`. Добавить отдельный regression test именно для `removedCategoryIds` без `removedThemeIds`.

### P26-02 — High: `removeThemeFromCatalog` удаляет legacy record с общим ID

**Код:** `src/paletteCatalog.ts:645-654`.

```ts
const theme = state.themes.find(item => item.id === themeId);
if (!theme) return false;
if (!isBackgroundCatalogEntry(theme)) return false;
state.themes = state.themes.filter(item => item.id !== themeId);
state.removedThemeIds = [...new Set([...state.removedThemeIds, themeId])];
```

Проверка типа выполняется только для первой записи, а фильтрация удаляет **все** записи с этим ID, включая legacy full theme.

**Reproduction:**

```text
state.themes = [
  {id:"same", name:"Background", isBackgroundOnly:true},
  {id:"same", name:"Legacy"}
]
removeThemeFromCatalog(state, "same")
```

Фактический результат audit harness:

```json
{"removed":true,"remaining":[],"removedThemeIds":["same"]}
```

Ожидался legacy record `Legacy` в `state.themes`.

**Требуемое исправление:** фильтровать только записи, для которых `isBackgroundCatalogEntry(item)` истинно. Если legacy record с тем же ID остаётся, нельзя создавать общий ID tombstone, который на reload скроет его. Нужен regression test для shared ID, а не только для несвязанных ID.

### P26-03 — High: normalization переименовывает archived legacy ID и теряет note reference

**Код:** `src/paletteCatalog.ts:528-549` и `src/paletteCatalog.ts:657-669`.

`usedArchivedIds` инициализируется всеми активными ID, включая background-only records. Archived legacy record с конфликтующим ID получает новое имя `originalId + "-duplicate-N"`. При этом `findThemeForNote` игнорирует background-only записи, но ищет legacy record по старому `theme-id`.

**Reproduction:**

```text
active themes:     {id:"same", isBackgroundOnly:true}
archivedThemes:    {id:"same", name:"Legacy"}
note theme-id:     "same"
```

До нормализации `findThemeForNote(..., "same")` возвращает `Legacy`, потому что background-only record пропускается.

После нормализации audit harness вывел:

```json
{
  "before":"Legacy",
  "after":null,
  "activeIds":["same"],
  "archivedIds":["same-duplicate-2"]
}
```

Ожидалось, что старая заметка по-прежнему найдёт `Legacy`; фактически lookup возвращает `undefined`. Это может привести к потере сохранённых цветов/паттерна в старых заметках.

**Требуемое исправление:** сохранять compatibility alias/original ID для archived legacy records либо не переименовывать archived legacy record из-за background-only коллизии. Нужен regression test с background-only активной записью и archived legacy записью с одинаковым ID.

### P26-04 — Medium: CSS metadata grammar rejects valid CSS and accepts invalid fallback combinations

**Код:** `src/backgroundComposition.ts:117-164`.

Новый custom grammar использует ограниченные regex:

* size tokens только `px|em|rem|vw|vh|vmin|vmax|%`, `auto|cover|contain`;
* position tokens только `left|right|top|bottom|center` и тот же ограниченный набор lengths;
* native `CSS.supports` вызывается только после custom grammar.

MDN [background-size](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-size) допускает `<length-percentage [0,∞]> | auto` в одном или двух значениях, `cover|contain`, а `<length>` включает дополнительные единицы и CSS math values. [background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position) допускает one-to-four-value позиционные формы и edge offsets.

**Наблюдения audit matrix** (с `globalThis.CSS={supports:()=>true}` для isolation custom grammar):

* Valid CSS values rejected by the custom grammar: `1cm`, `1in`, `1pt`, `10ch`, `10ex`, `calc(10px + 2px)`, `var(--size)`, `initial`, `inherit` for size; `1cm 2in`, `calc(10px + 2px)`, `var(--position)`, `initial`, `inherit` for position.
* Invalid combinations accepted when native supports is absent or mocked to return true: `cover cover`, `auto cover`, `cover 10px`, `left right`, `top bottom`, `left left`, `right left`, `center center center center`.

Важно разделить два аспекта:

1. **Valid CSS rejection является подтверждённым дефектом совместимости**, потому что custom grammar запускается до native parser и может quarantine старые user CSS records.
2. **Invalid combination acceptance проявляется в non-native fallback**. Real browser may reject эти values через native `CSS.supports`; фактическое поведение CSSOM в Obsidian **NOT RUN**.

Это также противоречит цели сохранения старых CSS-полей и совместимости legacy records.

**Требуемое исправление:** использовать native CSS parser как грамматический validator, а отдельный allowlist оставить только для security restrictions (запрет URL, escapes, опасных функций). Либо реализовать полный grammar для поддерживаемых forms. Добавить tests с реальным CSS parser/browser, а не только `supports:()=>true`.

### P26-05 — Medium: malformed Android fallback CSS

**Код:** `snippets/vibgyor-universal-notes.css:1310-1312`.

В новой блоке `@supports not (...)` строка 1311 содержит `*/` без соответствующего открывающего `/*`:

```css
@supports not (background-image: linear-gradient(color-mix(...), transparent)) {
    --note-pattern-color, --note-pattern-scale, --note-grid-color. Canvas-only selectors; ... ========================================================================== */ body ...pattern-lined... {
```

Whole-repository CSS parser audit с `css-tree@3.1.0`:

```text
CSS_PARSE_ERROR snippets/vibgyor-universal-notes.css
Parse error: Identifier is expected ... line 1311
CSS_PARSE_OK styles.css
CSS_PARSE_SUMMARY {"total":2,"errors":1}
```

Как минимум первый fallback rule `pattern-lined` повреждён; browser error recovery может отбросить его. Фактическое отображение в Android WebView **NOT RUN**.

Новый test `test/mobileCompatibility.test.mjs` проверяет только regex на marker и `rgba(...)`, поэтому CI не detects синтаксическую ошибку.

**Требуемое исправление:** восстановить корректный comment/selector, добавить parse test для обоих CSS files и отдельный реальный Android smoke test.

### P26-06 — Medium: unknown-composition guard не гарантирует «данные не изменены»

**Код:** `src/ThemeModal.ts:348-387`, helper `src/paletteCatalog.ts:349-359`.

При неизвестной/повреждённой `vibgyor-background` callback:

```ts
if (!canReplaceExistingBackgroundComposition(frontmatter)) {
    blockedByUnknownComposition = true;
    return;
}
```

Но внешний вызов всё равно:

```ts
this.app.fileManager.processFrontMatter(activeFile, mutateFrontmatter)
```

Obsidian [processFrontMatter](https://docs.obsidian.md/Reference/TypeScript+API/FileManager/processFrontMatter) описан как atomically read, modify, and save frontmatter; callback имеет тип `void` и не provides abort channel. Поэтому ранний `return` suppress только изменения, сделанные callback; он не отменяет сам save.

Notice после этого говорит «Данные сохранены без изменений», но это не гарантируется на уровне YAML/bytes. Unknown composition value может остаться semantically intact, однако Obsidian может переписать форматирование, quotes, comments или другие YAML details. Real Obsidian write/byte comparison **NOT RUN**.

**Требуемое исправление:** сначала read frontmatter и не вызывать `processFrontMatter` при unknown composition, либо использовать явный abort mechanism с проверкой, что write не произошёл. Добавить реальный Obsidian test с comments и неизвестными полями.

## 3. Дополнительное наблюдение по путям

**P26-07 — Low / hardening.** `src/safeVaultPath.ts:14-61` не отклоняет control characters и декодирует percent-encoded input перед использованием в пути.

Audit observation с mock `normalizePath`:

```json
{
  "bad\nname": "bad\nname.md",
  "bad\rname": "bad\rname.md",
  "bad\tname": "bad\tname.md",
  "bad\u0001name": "bad\u0001name.md",
  "folder%2Fnote": "folder/note.md"
}
```

Это не считается подтверждённым exploit: реальный Vault может reject такие имена. Но для cross-platform safe path policy следует явно reject `U+0000–U+001F/U+007F` и задокументировать политику `%` / encoded separators. Real Vault API behavior **NOT RUN**.

## 4. Что прошло проверку

### 4.1 Repository automated checks

На head `2209c3d…`:

| Check | Результат |
|---|---|
| `npm ci --strict-allow-scripts` | 327 packages added; 0 vulnerabilities |
| `npm test` | **110/110 PASS** |
| `npm run lint` | PASS |
| `npm run build` | PASS |
| `npm run audit:dependencies` | 0 vulnerabilities |
| `npm audit signatures` | 327 registry signatures + 92 attestations verified |
| `npm ls --all` | PASS |
| GitHub Actions Node.js 22/24/26 | PASS |
| CodeQL | PASS |
| Final clean lint/test после удаления временных audit files | PASS, 110/110 |

`gh pr checks 26 --repo saxaravgl-creator/vIbGyOr` и runs for head `2209c3d…` показывают successful Node build, Dependency security и CodeQL. Это не заменяет findings выше.

### 4.2 Full catalog audit

* 695 built-in recipes; 695 unique IDs, names and base colors.
* 2,465 built-in layers; maximum 5 layers per recipe.
* 280 legacy recipes; 280 unique IDs, names and base colors.
* 1,000 legacy composition layers.
* Categories exactly `builtin-280-vel:70`, `builtin-280-sil:70`, `builtin-280-blo:70`, `builtin-280-opu:70`.
* 975 unique cross-catalog IDs.
* 0 schema errors, normalization changes, idempotence errors, render errors, list-alignment errors or duplicate visual groups.
* Exact Vlogen comparison: 695/695 recipes, 0 missing/extra IDs, 0 name/base-color/layer/description mismatches, 0 parse errors. Vlogen ref `origin/Vlogen` @ `8920bf0802045116f8c591ecad53fad4800b95dc`; all four source files matched byte-for-byte.
* Exact legacy comparison: 280/280 recipes, 0 missing/extra IDs, 0 name/base-color/layer mismatches, 0 parse errors.
* 7,645 WCAG ratios recalculated: 0 mismatches, 0 parse errors, 0 below 4.5:1, 0 below 7:1. Minimum ratio `7.010716224161801` for `ALC-008`, `accent-primary`, `#595718` against `#F8F7F7`.
* Source and renderer produce 1,160 actual CSS images.
* Pattern ink minimum `4.583548463374565:1` for `VAP-007`, `#CE2FA6` with white ink.
* 20 legacy recipes omit `background-size`; adapter substitutes `100% 100%`: `VEL-015`, `VEL-023`, `VEL-031`, `VEL-054`, `VEL-062`, `SIL-015`, `SIL-023`, `SIL-031`, `SIL-054`, `SIL-062`, `BLO-015`, `BLO-023`, `BLO-031`, `BLO-054`, `BLO-062`, `OPU-005`, `OPU-013`, `OPU-021`, `OPU-044`, `OPU-052`.
* Registered but unused pattern IDs: `cornell`, `graph-paper-fine`, `margin-lines`, `pinstripe`, `brick`, `plaid`, `aurora`. Это informational observation, не доказанный runtime defect.

Node microbenchmark medians (не device performance):

| Operation | Median |
|---|---:|
| normalize 975 | 13.19 ms |
| render 975 | 19.60 ms |
| render 1 layer | 0.0036 ms |
| render 5 layers | 0.0141 ms |
| render 12 layers | 0.0314 ms |
| render 40 layers | 0.101 ms |
| render 128 layers | 0.345 ms |
| render 1000 layers | 2.808 ms |

### 4.3 Behavioral checks that passed

* PR #24 mutation-throw and concurrent rollback regressions passed.
* Queue releases after cyclic and BigInt values; later mutation succeeds.
* Keyed race matrix preserves independent edits/deletions.
* Immediate category deletion plus reload preserves shared legacy category в сценарии с разными ID.
* Normalization quarantines malformed composition values and preserves unique records.
* Safe vault path matrix для traversal, absolute paths, URL, hidden segments и Windows device names passes; P26-07 — отдельное hardening наблюдение.
* Unsafe CSS protocols, escapes и empty list elements rejected: `javascript:`, `http:`, `https:`, `data:`, `file:`, `blob:`, `ftp:`, `url(...)`, escaped `u\72l(...)`, leading/trailing/double commas.
* Native `CSS.supports` hook вызывается для `background-image`, `background-size`, `background-position`, `background-repeat`.
* Composition preflight works without full JSON serialization и enforces UTF-8 bound.
* Frontmatter helper guard/error semantics passed на unit level; P26-06 относится к реальному `processFrontMatter` control flow.

### 4.4 Composition size differential

* Первая differential suite: 54 cases, 0 mismatches против actual UTF-8 `JSON.stringify` byte lengths.
* Дополнительная randomized/grid suite: 80 cases, 0 mismatches.
* Итого: **134 cases, 0 mismatches**.
* Покрыты Unicode, optional `undefined`, reordered keys, boundary cases и large compositions.
* Boundary examples: 260 layers `3,699,194` bytes accepted; 280 layers `3,983,754` accepted; 285 layers `4,054,894` rejected; 300 layers `4,268,314` rejected.
* Monkey-patching `JSON.stringify` to throw still allowed normalization of 5,000 valid layers, подтверждая absence full serialization requirement.

### 4.5 Supply chain and static checks

* `git diff --check`: exit 0.
* GitHub Actions full-SHA pin audit: all external `uses` references pinned to full 40-character SHA; no unpinned tag found.
* `package-lock.json` lockfileVersion 3: 351 package entries, 351 npm registry URLs, 351 integrity hashes, 0 missing integrity, 0 non-registry sources.
* Secret-like pattern scan (GitHub tokens, AWS keys, private keys): no repository matches; values not printed.
* No production code or recipe catalog was changed by this audit.

## 5. ZIP artifacts and attestations

### 5.1 Заявленный PR #26 artifact

Независимо downloaded через GitHub API:

* Artifact ID: `18483900771`;
* Run: `53342424816`;
* Run head: `ab2acbf0ca2957674f99418c037de8a9a8934b31`;
* Container SHA-256: `62c0f92c6c35e3a14324adc7f1e4055864d900cf53be5849b9d0cc8ab89a5d16`;
* Inner `vibgyor-plugin.zip` SHA-256: **`d190d57b2047a3b9e3fcb5521f159299a2355178d9115dff62fb74eff1f93377`** — совпадает с заявленным handoff значением;
* `unzip -t`: no errors;
* `main.js`, `manifest.json`, `README.md`, `styles.css` совпали byte-for-byte с local PR #26 build;
* `gh attestation verify ... --repo saxaravgl-creator/vIbGyOr`: exit 0, SLSA `https://slsa.dev/provenance/v1`, subject digest exactly `d190d57b…3377`.

Manifest inside ZIP: `id=vibgyor`, `version=1.2.0`, `minAppVersion=1.4.4`, `isDesktopOnly=false`.

### 5.2 Artifacts for actual current head `2209c3d…`

There are also successful artifacts for the documentation-only head:

| Artifact | Run | Inner ZIP SHA-256 | Payload |
|---|---|---|---|
| `18484500212` | `53342749146` | `750e82d2f764fc1915c605aa424cb91988ed4b037c0dd801ada5d4df881bc005` | identical to claimed artifact |
| `18484276023` | `53342744846` | `d3cd55b51cf6ecb53fc3848817eb9fa9d589810b462e6f43bb25c35fd2f1d66d` | identical to claimed artifact |

Their attestations also verified with `gh attestation verify`. Разные ZIP hashes не означают разные plugin payload: all four payload files are identical across the three artifacts. Для точной проверки hash нужно указывать конкретный artifact ID; нельзя переносить hash одного ZIP на другой.

GitHub [artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) provide cryptographic provenance, но сами по себе дают SLSA Build Level 2; Level 3 требует Additional isolation/reusable workflow controls. Verification здесь выполнена с `--repo` scope; для consumption policy рекомендуется также enforce expected signer workflow and source ref.

## 6. Внешние методические проверки

* [MDN background-size](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-size) — formal syntax confirms broader length/math forms than the new allowlist.
* [MDN background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position) — one-to-four-value and edge-offset grammar confirms the fallback is incomplete.
* [Obsidian plugin guidelines — normalizePath](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines) — recommends `normalizePath()` for user-defined vault paths and cross-platform cleanup.
* [Obsidian processFrontMatter](https://docs.obsidian.md/Reference/TypeScript+API/FileManager/processFrontMatter) — atomic read/modify/save contract; no callback abort result.
* [Can I WebView — color-mix](https://caniwebview.com/features/mdn-css-type-color-colormix/) — support data lists WebView 111; real device/WebView testing remains required.
* [WebAIM contrast](https://webaim.org/articles/contrast/) — gradients, background images and transparencies still require contrast; WCAG does not provide a measurement formula, and the lowest-contrast area should usually be tested. Static HEX/stop ratios are not a complete visual accessibility proof.
* [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) — provenance and verification model; attestation alone is not SLSA Level 3.

## 7. NOT RUN / ограничения

Следующие проверки **не выполнялись** и не должны быть отмечены PASS:

* реальная установка ZIP в Obsidian Desktop;
* реальная установка и проверка на Android;
* реальный Vault API для creation/rename/path normalization и frontmatter writes;
* реальный browser CSSOM / `CSS.supports` и Android WebView CSS parsing/rendering;
* Reading View, Live Preview/Source mode, Light/Dark visual comparison;
* visual acceptance всех 280 и 695 recipes;
* touch, keyboard, focus, popout windows и screen reader на device;
* реальная производительность на Desktop/Android;
* pixel-level WCAG audit gradients/transparency;
* GitHub code-scanning alerts API: previous request returned HTTP `403 Resource not accessible by integration`; не retrying;
* real Obsidian confirmation of P26-06 byte-level YAML rewrite.

## 8. Приоритет следующих действий

1. **Сначала данные:** исправить P26-01, P26-02 и P26-03; добавить regression tests для category-only tombstone, shared ID delete и archived/background collision.
2. **CSS:** исправить P26-04 и P26-05; добавить real CSS parser tests и Android fallback smoke test.
3. **Frontmatter:** исправить P26-06 так, чтобы unknown composition действительно prevented write; проверить в Obsidian с comments/unknown YAML.
4. **Paths:** рассмотреть P26-07 и явно reject control characters / определить percent policy.
5. Повторить full catalog audit, 110+ regression tests, lint/build, CI Node 22/24/26, CodeQL, ZIP payload comparison и `gh attestation verify` на новом head.
6. Только после этого выполнять ручную приёмку в Obsidian Desktop и Android. Не снимать Draft и не merge до её завершения.

## 9. Основные команды проверки

```bash
npm ci --strict-allow-scripts
npm test
npm run lint
npm run build
npm run audit:dependencies
npm audit signatures
npm ls --all

gh pr checks 26 --repo saxaravgl-creator/vIbGyOr

gh api repos/saxaravgl-creator/vIbGyOr/actions/artifacts/18483900771/zip \
  > vibgyor-plugin.container.zip
unzip -q vibgyor-plugin.container.zip
sha256sum vibgyor-plugin.zip
unzip -t vibgyor-plugin.zip

gh attestation verify vibgyor-plugin.zip \
  --repo saxaravgl-creator/vIbGyOr
```

Для актуального head вместо artifact `18483900771` нужно использовать один из artifact ID для `2209c3d…`, listed в разделе 5.2.
