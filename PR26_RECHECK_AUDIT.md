# PR #26 — независимый повторный аудит после исправлений

**Дата:** 2027-01-02 19:52 UTC

**Репозиторий:** `saxaravgl-creator/vIbGyOr`

**PR:** [PR #26](https://github.com/saxaravgl-creator/vIbGyOr/pull/26), Open / Draft

**Audit baseline:** head `e3258e814fa339afb0c080f946f8879bd7e56bea`

**Code commit:** `0b8c4ef87d77de6a2e461d963e6b8a2a04e5cb75`

**Base:** `364dbf0eb6a18a5435da94f6cf795d92d7558f9a`
**Методика:** [PR26_RECHECK_AUDIT_SPEC.md](PR26_RECHECK_AUDIT_SPEC.md)

## 0. Вердикт

**CHANGES REQUIRED — PR #26 снова нельзя считать готовым к merge.**

Новый head содержит реализации всех семи ранее названных направлений, и автоматический CI зелёный: 118/118 тестов, TypeScript build, ESLint, dependency audit, registry signatures, CodeQL и checks Node.js 22/24/26. Полная catalog-проверка и artifact provenance также прошли.

Независимый повторный аудит всё же нашёл **шесть подтверждённых находок**: два высокоприоритетных дефекта сохранности данных (R-01, R-02), три дополнительных остаточных дефекта валидации (R-03–R-05) и одну проблему delivery/handoff (R-06). Это не повод объявлять готовность по зелёному CI.

Подтверждённые исправления:

* P26-01: category-only tombstone больше не скрывает legacy theme в простом сценарии.
* P26-02: удаление background с общим ID не удаляет legacy record и не создаёт ambiguous tombstone.
* P26-03: archived legacy record с ID, совпадающим с активным background-only, больше не переименовывается.
* P26-05: оба CSS file парсятся без ошибок; fallback покрывает все 46 pattern ID в `styles.css` и все 13 в snippet.
* Базовые rollback mutation-throw и queue-release scenarios проходят.
* CSS injection matrix блокируется как с native `CSS.supports`, так и без него.

Остаточные проблемы ниже не должны быть скрыты за этими PASS.

### Реестр находок

| ID | Severity | Статус | Кратко |
|---|---|---|---|
| R-01 | High | P26-03 residual | Active background/legacy duplicate ID всё ещё переименовывает legacy и разрывает `theme-id` |
| R-02 | High | New | Keyed rollback теряет duplicate-ID records при concurrent mutation |
| R-03 | Medium | P26-06 residual | Raw YAML preflight fails open на malformed/unclosed frontmatter |
| R-04 | Medium | P26-04 residual | CSS image grammar и no-native fallback всё ещё несовместимы/неполны |
| R-05 | Low | P26-07 residual | C1 control characters U+0080–U+009F проходят path validation |
| R-06 | Medium | Delivery | Handoff references stale ZIP/artifact instead of current-head artifact |
| O-01 | Compatibility risk | Needs contract decision | Stale `theme-id` plus valid `theme-name` can select a different theme |
| O-02 | Observation | Not counted as defect | Unkeyed external reorder is not preserved; `originalImages` has no proven order contract |

## 1. Baseline и scope

PR #26 head `e3258e8…` имеет родителя `0b8c4ef…`. Diff между code commit и head содержит только 21 insertion в `docs/PALETTE_BROWSER_AI_HANDOFF.md`; runtime code идентичен.

Полный diff base→head: 12 files, `1325 insertions(+), 184 deletions(-)`.

Проверено, что не изменялись:

* `src/backgroundPatterns.ts`;
* `src/builtInBackgroundCatalog.ts`;
* `src/legacy280BackgroundCatalog.ts`;
* `docs/PALETTE_CATALOG.md`.

Следовательно, engine/layer architecture и исходные catalogs 280/695 не были переписаны в этом diff. Аудит не вносил production changes, не merge/release и не final ZIP build.

## 2. Подтверждённые находки

### R-01 — High: active background/legacy duplicate ID всё ещё ломает старую заметку

**Код:** `src/paletteCatalog.ts:503-518`, lookup `src/paletteCatalog.ts:689-700`.

`usedThemeIds` reservирует ID всех активных records, включая background-only. Если background record идёт первым с ID `same`, legacy record с тем же ID получает `same-duplicate-2`. `findThemeForNote` пропускает background-only, но уже не находит legacy по старому `theme-id`.

**Reproduction:**

```text
raw themes = [
  {id:"same", isBackgroundOnly:true, name:"Background"},
  {id:"same", name:"Legacy"}
]
note theme-id = "same"
```

До normalization lookup возвращает `Legacy`. После normalization audit harness вывел:

```json
{
  "before":"Legacy",
  "after":null,
  "themes":[
    {"id":"same","name":"Background","background":true},
    {"id":"same-duplicate-2","name":"Legacy","background":false}
  ]
}
```

Ожидалось, что старый `theme-id` по-прежнему найдёт `Legacy`; фактически lookup возвращает `undefined`.

Это не гипотетическая несовместимая схема: normalization explicitly preserves duplicate records и имеет separate duplicate diagnostics. Precondition — persisted settings уже содержат такой collision. Archived variant из previous P26-03 проходит, active variant остаётся defect.

**Минимальное исправление:** не резервировать background-only ID для legacy note references; сохранять original-ID alias либо occurrence-aware mapping. Добавить regression test именно для active background-first/legacy-second collision, а не только archived case.

### R-02 — High: keyed rollback теряет duplicate-ID records

**Код:** `src/paletteCatalog.ts:153-190`.

Keyed rollback строит `Map` по ID и использует `emitted` set. При duplicate IDs несколько records collapsируются в одну map entry; concurrent mutation makes this visible.

**Reproduction:**

```text
before themes = [
  {id:"same", name:"First"},
  {id:"same", name:"Second"}
]
own mutation: First.name = "Changed"
during failed save: push {id:"external", name:"External"}
save throws
```

Ожидался rollback own mutation с сохранением external addition:

```json
["First","Second","External"]
```

Фактический результат:

```json
{"result":false,"names":["First","External"],"ids":["same","external"]}
```

Record `Second` потерян. Это high data-loss defect при supported duplicate settings и concurrent write.

**Минимальное исправление:** detect duplicate IDs and use occurrence-aware merge, либо fallback to a duplicate-safe deep/unkeyed merge. Нужен regression test с duplicate IDs и concurrent addition/edit/deletion; existing unique-ID race tests insufficient.

### R-03 — Medium: raw YAML preflight fails open на malformed frontmatter

**Код:** `src/ThemeModal.ts:350-368`.

Preflight uses:

```ts
const match = source.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
if (match) { /* parse YAML */ }
```

If no match, `currentFrontmatter` remains `{}` and execution proceeds to `processFrontMatter`. Therefore malformed/unclosed frontmatter is not failed closed.

**Reproduction:**

```text
source = "---\nvibgyor-background:\n  version: 99\n"
```

There is no closing delimiter. Exact regex evaluation gave:

```json
{"match":null,"guard":true}
```

`canReplaceExistingBackgroundComposition({})` returns true, so the unknown-composition guard cannot guarantee that this input stops before serialization. Empty block `---\n---` also does not match; `---\n\n---` does match and is handled as `{}`.

Для корректно закрытого frontmatter unknown composition распознаётся и блокируется; проблема именно в fail-open ветке no match. Handoff утверждает, что incorrect frontmatter останавливает операцию до сериализации — текущий код не гарантирует это.

**Минимальное исправление:** fail closed если source begins with frontmatter delimiter but no valid frontmatter block can be parsed; use a robust parser/Obsidian metadata path rather than treating no regex match as empty frontmatter. Add malformed, unclosed, empty, BOM and race regression tests. Real Obsidian byte-level write behavior remains **NOT RUN**.

### R-04 — Medium: CSS grammar и fallback всё ещё имеют compatibility defects

**Код:** `src/backgroundComposition.ts:86-178`.

#### Native path

`hasOnlyAllowedGradientFunctions` scans function names before native `CSS.supports` and allows only gradient functions plus `rgba`. With `globalThis.CSS={supports:()=>true}`, independent observations:

```json
{
  "sizeCm":true,
  "sizeCalc":true,
  "sizeVar":true,
  "sizeInherit":true,
  "positionFour":true,
  "imageRgb":false,
  "imageCalc":false,
  "imageColorMix":false
}
```

Independent `css-tree` grammar validation marks these image values VALID:

* `linear-gradient(0deg, rgb(0, 0, 0), blue)`;
* `linear-gradient(0deg, red calc(10px + 2px), blue)`;
* `linear-gradient(0deg, color-mix(in srgb, red 50%, blue), blue)`.

Таким образом native parser не может спасти valid legacy image values: custom function scanner rejects их first. Если restricted literal-color policy intentional, it must be explicit and old CSS migration must be defined; otherwise это compatibility defect.

#### No-native fallback

With `CSS` absent:

```json
{
  "validCalc":false,
  "validVar":false,
  "validFourPosition":false,
  "invalidWideLayer":true,
  "invalidPositionOrder":true
}
```

* Valid `calc(10px + 2px)`, `var(--size)` и valid four-value position `left 10px top 20px` rejected by limited fallback.
* Invalid `cover, inherit` accepted when two images make list counts align.
* Invalid position order `10px left` accepted.

Independent `css-tree` confirms `cover, inherit` and `10px left` are invalid, while `left 10px top 20px` and `calc(10px + 2px)` are valid. MDN background-position describes one-to-four-value and edge-offset grammar; MDN background-size describes length/percentage/auto forms.

Real browser CSSOM behavior is **NOT RUN**; mock was used only to isolate custom logic, not as proof of browser behavior.

**Минимальное исправление:** native CSS parser should own grammar before any restrictive security scanner; security allowlist must not reject safe valid functions. Fallback must reject invalid keyword/list combinations and either support the documented valid subset explicitly or fail closed with quarantine/migration. Add independent parser tests, not only `supports:()=>true`.

### R-05 — Low: C1 control characters проходят path validation

**Код:** `src/safeVaultPath.ts:34-38` и `src/safeVaultPath.ts:54-57`.

Checks reject code points `<=31` and `127`, but not C1 range `U+0080–U+009F`.

**Observations с mock normalizePath:**

```json
{
  "bad\u0080name":"bad\u0080name.md",
  "bad\u0085name":"bad\u0085name.md",
  "bad\u009fname":"bad\u009fname.md"
}
```

C0 controls, NUL and percent-encoded slash/backslash are rejected correctly. C1 remains a path-policy gap; real Vault rejection behavior is **NOT RUN**.

**Минимальное исправление:** reject C0, DEL and C1 controls both before and after `normalizePath`; add C1 and encoded-C1 regression cases.

### R-06 — Medium: handoff references stale install artifact

**Код/документация:** `docs/PALETTE_BROWSER_AI_HANDOFF.md:1484-1494`.

Handoff still says to use:

* artifact `18483864764`;
* inner ZIP `bc18fa0d1dd90baa387d06461751de5f62734728ffe75e43c8802de8ab0c75cc`;
* attestation `90196627`.

Но для actual current head `e3258e8…` есть artifact `18485680788` с inner ZIP **`bc143a9d5f6ee11f1ae285765586efb8e0ab124fc79acc93e7ce92b74260c331`** и attestation **`90196995`**. User-claimed `bc143a9d…` is real and verified; handoff is stale and tells the user to install a different ZIP.

Это delivery/documentation defect, не доказательство damage payload: all inspected artifacts have identical four payload files. Тем не менее неправильная install instruction может привести к использованию старого кода.

**Минимальное исправление:** после fixes и independent re-audit обновить handoff с exact final artifact/run/hash/attestation. До этого не использовать handoff artifact как final.

## 3. Compatibility observations — не counted как confirmed new defects

### O-01 — ambiguous old-note identifiers

`findThemeForNote` uses OR between ID and name. For:

```text
theme-id = "missing-id"
theme-name = "Other"
```

it returns `Other`, even though ID does not resolve. This can apply a different legacy theme than an ID-first contract would. The behavior predates the current remediation and no explicit conflict policy was found. It needs a product decision: ID precedence, name fallback only when ID is absent, or explicit conflict quarantine. It is not counted as a new confirmed regression, but old-note compatibility testing must cover it.

### O-02 — unkeyed external reorder

An external `reverse()` during a failed save on `originalImages=['a','b','c']` resulted in `['a','b','c']`, so the external reorder was not preserved. `originalImages` is used as a membership list and no order contract was found; therefore this is recorded as an observation, not a release-blocking defect. If order becomes meaningful, rollback needs an order-aware merge.

## 4. Passed automated and static checks

### Repository checks on head `e3258e8…`

| Check | Result |
|---|---|
| `npm ci --strict-allow-scripts` | 327 packages; 0 vulnerabilities |
| `npm test` | **118/118 PASS** |
| `npm run lint` | PASS |
| `npm run build` | PASS |
| `npm run audit:dependencies` | 0 vulnerabilities |
| `npm audit signatures` | 327 registry signatures; 92 attestations verified |
| `npm ls --all` | PASS |
| Final clean test/lint/build after removing temporary audit files | PASS, 118/118 |
| `gh pr checks 26` | all listed checks pass |
| CodeQL | PASS |
| Node.js 22/24/26 builds | PASS |

Relevant successful runs include Node build `53346953718` / `53346958864`, dependency security `53346953675` / `53346958868`, CodeQL `53346953648` / `53346958859` for documentation head; code commit runs `53346669607`, `53346669614`, `53346669618` also passed.

### Static/supply chain

* `git diff --check`: exit 0.
* 12 external Action `uses` references; all pinned to full 40-character SHA.
* `package-lock.json` lockfileVersion 3: 351 entries, 351 npm registry URLs, 351 integrity hashes, 0 missing, 0 non-registry.
* Secret-like scan for GitHub tokens, AWS keys and private keys: 0 matches; no values printed.
* Catalog source files listed in section 1 unchanged.

## 5. Full catalog and renderer audit

* 695 built-in recipes; 695 unique IDs, names and base colors; 2,465 layers; maximum 5 layers/recipe.
* 280 legacy recipes; 280 unique IDs, names and base colors; 1,000 layers.
* Categories exactly `builtin-280-vel:70`, `builtin-280-sil:70`, `builtin-280-blo:70`, `builtin-280-opu:70`.
* 975 unique cross-catalog IDs.
* 0 schema errors, normalization changes, idempotence errors, render errors, list-alignment errors or duplicate visual groups.
* Exact Vlogen comparison: 695/695, 0 missing/extra IDs, 0 name/base-color/layer/description mismatches, 0 parse errors.
* Exact legacy comparison: 280/280, 0 missing/extra IDs, 0 name/base-color/layer mismatches, 0 parse errors.
* 7,645 WCAG ratios recalculated: 0 mismatches, 0 parse errors, 0 below 4.5:1, 0 below 7:1. Minimum `7.010716224161801` for `ALC-008`, `accent-primary`, `#595718` against `#F8F7F7`.
* Source and renderer produce 1,160 CSS images.
* Pattern ink minimum `4.583548463374565:1` for `VAP-007`, `#CE2FA6` with white ink.
* 20 legacy recipes still omit `background-size`; adapter substitutes `100% 100%` as before.
* Registered unused pattern IDs: `cornell`, `graph-paper-fine`, `margin-lines`, `pinstripe`, `brick`, `plaid`, `aurora` — informational only.

Node microbenchmark medians, not device performance:

| Operation | Median |
|---|---:|
| normalize 975 | 13.60 ms |
| render 975 | 19.88 ms |
| render 1 layer | 0.0035 ms |
| render 5 layers | 0.0142 ms |
| render 12 layers | 0.0316 ms |
| render 40 layers | 0.1017 ms |
| render 128 layers | 0.3171 ms |
| render 1000 layers | 2.6287 ms |

## 6. Composition size and behavioral checks

* Differential suite: **134 cases, 0 mismatches** against actual UTF-8 `JSON.stringify` byte lengths.
* Covered Unicode, optional `undefined`, reordered keys, random/grid cases and 4 MB boundaries.
* Boundary examples: 260 layers `3,699,194` bytes accepted; 280 layers `3,983,754` accepted; 285 layers `4,054,894` rejected; 300 layers `4,268,314` rejected.
* No fixed layer-count ceiling was introduced.
* P26-01, P26-02, archived P26-03, mutation-throw rollback and queue release passed in the independent harness.
* CSS injection matrix passed with native supports absent and mocked present: URL/protocols, escaped `url`, empty comma elements and unsafe metadata remained blocked.
* R-01, R-02, R-03, R-04 and R-05 were reproduced separately; they are not hidden by the repository's 118 passing tests.

## 7. Android/CSS static review

Independent `css-tree@3.1.0` parse:

```text
CSS_PARSE_OK snippets/vibgyor-universal-notes.css
CSS_PARSE_OK styles.css
CSS_PARSE_SUMMARY {"total":2,"errors":0}
```

Fallback coverage audit:

* `styles.css`: 46 pattern IDs with color-mix declarations, 46 with fallback, 0 missing.
* `snippets/vibgyor-universal-notes.css`: 13 pattern IDs with color-mix declarations, 13 with fallback, 0 missing.

The previous stray `*/` is fixed. Real Android WebView rendering, cascade and visual acceptance remain **NOT RUN**. The fallback also contains metadata variable overrides for non-background-only themes; these require real visual review and should not be declared visually accepted from static coverage alone.

## 8. ZIP, CI and attestation evidence

All artifacts below were downloaded through the Actions artifact API, `unzip -t` passed, and `gh attestation verify --repo saxaravgl-creator/vIbGyOr` exited 0 with SLSA `https://slsa.dev/provenance/v1` and matching subject digest.

| Artifact | Run / head | Inner ZIP SHA-256 |
|---|---|---|
| `18483864764` | `53346669607` / `0b8c4ef…` | `bc18fa0d1dd90baa387d06461751de5f62734728ffe75e43c8802de8ab0c75cc` |
| `18484742652` | `53346663774` / `0b8c4ef…` | `4926d901938dc62e4e404ddbab06a4907ac8b5981978b0538f9dfdf37a4fee2b` |
| `18486000358` | `53346655995` / `0b8c4ef…` | `83dd6bd6aadbe89a437106b52797d99e40f7edf32bf11121bbe5e296e398bede` |
| `18485680788` | `53346953718` / `e3258e8…` | **`bc143a9d5f6ee11f1ae285765586efb8e0ab124fc79acc93e7ce92b74260c331`** |
| `18485266757` | `53346958864` / `e3258e8…` | `f86266807cbe3e14c51a92aa9e89c2e15ffed42d5bdcac1fde16d4fdb0e9178a` |

For the user-claimed current-head artifact `18485680788`:

* inner ZIP hash exactly matches `bc143a9d…c331`;
* [Attestation #90196995](https://github.com/saxaravgl-creator/vIbGyOr/attestations/90196995) page shows commit `e3258e814fa339afb0c080f946f8879bd7e56bea` and build run `53346953718`;
* CLI verification confirms the same digest and predicate;
* artifact is not expired; expiry is `2027-02-01T19:32:08Z`.

All five artifacts contain identical `main.js`, `manifest.json`, `README.md` and `styles.css`, matching the local build byte-for-byte:

* `main.js`: `a8b6a0c97647b7c8eb74d8398aec6eece678c30b190f23f807dbdfb8d2a1eb66`;
* `manifest.json`: `863a79fdaef1597a6b162a2a015154c35312f04469943f6cc752b4f72efa068b`;
* `README.md`: `e5fcc3d8a948ca5ba1ffbde4a6abf35401f76307825abbe4bcf4de6f6aae1326`;
* `styles.css`: `344d30371510bec389c503ddac854612845952c6cd63235392492b067f1deced`.

Manifest: `id=vibgyor`, `version=1.2.0`, `minAppVersion=1.4.4`, `isDesktopOnly=false`.

The audit did **not** build a final ZIP. These artifacts are evidence about existing builds, not final acceptance.

## 9. External methodology sources

* [MDN background-size](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-size) — length/percentage/auto and cover/contain grammar.
* [MDN background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-position) — one-to-four-value and edge-offset grammar.
* [MDN CSS.supports](https://developer.mozilla.org/en-US/docs/Web/API/CSS/supports_static) — native support checking.
* [Obsidian processFrontMatter](https://docs.obsidian.md/Reference/TypeScript+API/FileManager/processFrontMatter) — atomic read/modify/save contract.
* [Obsidian plugin guidelines](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines) — `normalizePath()` and Vault API guidance.
* [OWASP WSTG CSS Injection](https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/11-Client_Side_Testing/05-Testing_for_CSS_Injection) — CSS injection threat model.
* [WebAIM contrast](https://webaim.org/articles/contrast/) — gradients/transparency require lowest-contrast-area review; static ratios are not pixel proof.
* [Can I WebView color-mix](https://caniwebview.com/features/mdn-css-type-color-colormix/) — WebView support data lists 111; real device testing still required.
* [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) — provenance and SLSA Level 2 distinction; attestation alone is not SLSA Level 3.

## 10. NOT RUN / limitations

* Real Obsidian Desktop installation and functional acceptance.
* Real Android installation, WebView CSS rendering and touch/visual acceptance.
* Real Vault API path normalization/creation and byte-level YAML comment/format preservation.
* Real browser CSSOM `CSS.supports` behavior; independent parser/mock evidence is not a browser runtime.
* Visual comparison of old notes and all 280/695 recipes in Reading View/Live Preview.
* Device performance and pixel-level gradient/transparency WCAG review.
* GitHub code-scanning alerts API: previous request returned HTTP `403 Resource not accessible by integration`; not retried.
* Final ZIP after the required fixes and independent re-audit: not built.

## 11. Required next actions

1. Fix R-01 and R-02 first with duplicate-safe identity/rollback logic and regression tests.
2. Make R-03 fail closed for malformed frontmatter; fix R-04 native/fallback CSS grammar and R-05 C1 validation.
3. Decide O-01 identifier precedence and document it; only then decide whether O-02 needs an order-aware merge.
4. Repeat the independent audit of the entire PR #26, including user-data preservation, old notes and Android gates.
5. Update the handoff artifact only after the final build; verify exact payload, hash and attestation.
6. Perform real Obsidian Desktop/Android acceptance before removing Draft or merging. Do not publish a release.

## 12. Delivery

This report and [PR26_RECHECK_AUDIT_SPEC.md](PR26_RECHECK_AUDIT_SPEC.md) are delivered as report-only documentation on a separate `vibe/` branch and draft PR. PR #26, PR #22, PR #24, PR #27, `main`, production code and recipe catalogs were not modified by this audit.
