# VIBGYOR — актуальное состояние проекта

**Актуализация:** 2026-12-27  
**Базовая ветка:** `feat/palette-browser`  
**Рабочая ветка движка:** `feat/extensible-background-engine`  
**PR:** [#3 — extensible background engine](https://github.com/saxaravgl-creator/vIbGyOr/pull/3), Draft

## 1. Источник истины и сохранность

- Основная ветка `main` не изменялась.
- Реализация ведётся в отдельной ветке от `feat/palette-browser`; автоматически не вливать.
- Прежнее абсолютное правило «не менять runtime» было пересмотрено прямым запросом пользователя от 2026-12-27: разрешены только минимальные изменения, необходимые для расширения фоновой подсистемы.
- Не затрагивать несвязанные функции VIBGYOR: legacy palette/theme editor, команды и ribbon icons, settings tab, обработку изображений, release notes, manifest и пользовательский CSS-snippet.
- Каталог «Фоны» остаётся единственным UI для категорий, фонов, композиций, редактирования, применения и удаления.
- Категории произвольные; отдельные сущности или кнопки «Темы» и «Узоры» не создавать.

## 2. Что реализовано в рабочей ветке

### Реестр и одиночные узоры
- `src/backgroundPatterns.ts` — единый источник метаданных паттернов.
- 46 стабильных ID: 13 прежних и 33 новых CSS-варианта.
- Старые SVG-ветви в `main.ts` сохранены.
- Новые варианты доступны в редакторе «Фоны».
- Для выбора и очистки классов используется общий реестр.

### Многослойный движок
- `src/backgroundComposition.ts` — независимый валидатор и CSS renderer композиций.
- Поддерживаются слои трёх видов: `pattern`, `linear-gradient`, `radial-gradient`.
- Параметры слоя: ID, узор, цвет, непрозрачность, масштаб, угол, позиция X/Y, режим смешивания и включённость.
- Режимы смешивания ограничены allowlist: normal, multiply, screen, overlay, soft-light.
- Произвольный CSS, JS, HTML и внешние URL из frontmatter не принимаются.
- Числовые значения нормализуются в безопасные диапазоны.
- Количество слоёв не ограничено форматом. При большом количестве UI предупреждает о возможной нагрузке на мобильные устройства.

### UI каталога
В существующем редакторе фона доступны:
- добавление слоя;
- выбор типа слоя и узора;
- изменение цвета, непрозрачности и масштаба;
- изменение угла и положения;
- режим смешивания и видимость;
- перемещение вверх/вниз;
- дублирование и удаление;
- редактирование уже сохранённого фона.

Предпросмотр карточки и заметка используют одну функцию renderer. Базовый цвет задаётся отдельно и остаётся нижним фоном.

## 3. Формат заметки и обратная совместимость

Базовые поля:
- `page-color` — базовый HEX-цвет;
- `vibgyor-background-only: true` — фон не меняет цвета текста и компонентов;
- `vibgyor-background` — новая versioned композиция;
- `page-pattern` и `pattern-scale` — прежний формат одиночного узора.

Новая структура:
```yaml
vibgyor-background:
  version: 1
  layers:
    - id: layer-example
      kind: pattern
      patternId: dotted
      color: "#222222"
      opacity: 18
      scale: 1
      angle: 45
      positionX: 50
      positionY: 50
      blendMode: normal
      enabled: true
```

- Старые заметки с `page-pattern` продолжают работать без миграции.
- Валидная `vibgyor-background` имеет приоритет над legacy `page-pattern`.
- При явном применении композиции legacy `page-pattern` удаляется, чтобы избежать неоднозначности.
- При применении обычного однотонного/legacy-фона поле композиции очищается.
- Неизвестная или повреждённая версия не перезаписывается редактором; применение такого каталожного фона блокируется с уведомлением.

## 4. Файлы текущей реализации

- `src/backgroundPatterns.ts`
- `src/backgroundComposition.ts`
- `src/main.ts` — только применение/очистка фонового состояния в lifecycle заметки.
- `src/PaletteBrowserModal.ts` — только существующий каталог «Фоны» и его редактор.
- `src/paletteCatalog.ts` — сериализация фоновой композиции и сохранение frontmatter.
- `src/settings.ts` — необязательное поле композиции у фоновой записи.
- `styles.css` — renderer фоновых слоёв и стили редактора.
- `test/paletteCatalog.test.mjs` — проверки реестра, схемы, безопасности, сериализации и интеграции.
- `docs/EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md` — подробное ТЗ.
- `docs/BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md` — отчёт реализации.
- `docs/PALETTE_BROWSER_AI_HANDOFF.md` — актуальная передача контекста.

## 5. Каталог из 280 рецептов

- 280 дизайн-рецептов: VEL, SIL, BLO, OPU — по 70.
- Они остаются библиотекой идей/рецептов, а не утверждением, что каждая из 280 композиций уже добавлена в runtime.
- Реальные доступные узоры — 46 ID реестра.
- Новые композиции можно создавать в редакторе из слоёв; рецепт из каталога можно реализовать, добавляя нужные слои.

## 6. Проверки и ограничения

- Сборка TypeScript/production build ранее прошла для нового движка; автоматические тесты выявили и помогли исправить несовпадение старых статических ожиданий с registry-driven UI.
- GitHub Actions для последнего commit с изменениями кода `9d29c8383038ce4561fa99f5277bfda13eaa0afd`: build, tests и lint прошли на Node.js 20 и 22; packaging install bundle прошёл на Node.js 22.
- Обязательна отдельная ручная визуальная проверка Obsidian Desktop и Android: Reading View, Live Preview, прокрутка, длинные заметки, Callouts/таблицы/изображения, Light/Dark.
- До ручной проверки не объявлять визуальную приёмку завершённой.
- Не создавать второй CSS-snippet; `snippets/vibgyor-universal-notes.css` не менялся в рамках движка.

---

## 7. Подключение новой библиотеки 695 через импортёр — 2026-12-28

**ТЗ:** [BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md](./BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md).  
**Рабочая ветка:** `feat/background-catalog-importer-2026-12-28`, от `Vlogen` HEAD `8920bf0802045116f8c591ecad53fad4800b95dc`.

### Источники
- 280 исторических рецептов — отдельная библиотека, в этом импорте не изменяется.
- 695 новых рецептов — четыре файла PART1–PART4 в корне репозитория.
- Сводный `docs/PALETTE_CATALOG.md` не является runtime-источником; он содержит обе библиотеки и справочные цветовые системы.
- Подтверждённая структура четырёх новых частей: 695 рецептов, 2 465 слоёв (929 pattern, 876 linear-gradient, 660 radial-gradient), 2 465 уникальных layer IDs; все используемые Pattern IDs входят в 46-элементный registry; 5 blend modes соответствуют allowlist; на рецепт приходится 2–5 слоёв.

### Архитектура
- Генерация из Markdown выполняется только на build/dev/CI этапе.
- В runtime подключаются generated TypeScript shards; никаких Markdown-парсеров, сетевых запросов или Node.js файловых API.
- Записи подключаются к defaults существующего каталога и проходят через `normalizePaletteCatalogSettings()`.
- Применение и рендеринг остаются в текущем `backgroundComposition.ts`, `PaletteBrowserModal` и `main.ts`.
- Нет новых CSS-snippet, UI или параллельного хранилища.

### Порционный протокол
695 записей добавляются семью партиями: 100, 100, 100, 100, 100, 100, 95. Каждая партия — отдельный commit и проверка. Нельзя продолжать после проваленной партии. Старые 280 не включать.

### Приёмка
Проверить все рецепты и слои строгим парсером, реальным нормализатором, ID/Pattern registry, диапазонами, порядок слоёв, повторы, tombstones, пользовательские записи, повторную загрузку и размер runtime bundle. CI на Node 20/22. Фактический визуальный тест Desktop/Android не заменяется CI.

---

## 8. Реализация импортёра и подключение 695 новых палитр — 2026-12-28

**ТЗ:** [BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md](./BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md).  
**Отчёт:** [BACKGROUND_CATALOG_IMPORT_REPORT_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_REPORT_2026-12-28.md).  
**Рабочая ветка:** `feat/background-catalog-importer-2026-12-28`, создана от `Vlogen`.

### Текущий результат
- 695 новых палитр подключены в built-in runtime-каталог.
- Импорт выполнен семью партиями: 100 + 100 + 100 + 100 + 100 + 100 + 95.
- 2 465 слоёв проверены и преобразованы: 929 pattern, 876 linear-gradient, 660 radial-gradient.
- 42 категории встроены в существующую модель `themeCategories`.
- `backgroundCatalog.meta.json`: `importedCount = 695`.
- Все композиции тестируются через существующий `normalizeBackgroundComposition()`.
- Build/dev/test выполняют read-only сверку generated shards с исходными Markdown.

### Реализация
- `scripts/generate-background-catalog.mjs` — build-time importer; runtime Markdown parsing отсутствует.
- `src/generated/backgroundCatalog.batch-001.ts` … `batch-007.ts` — generated data.
- `src/generated/backgroundCatalog.ts` — агрегатор.
- `src/main.ts` — минимальное расширение только `loadSettings()`, добавляющее built-in entries/categories к существующим defaults перед `normalizePaletteCatalogSettings()`.
- Тесты проверяют структуру всех 695, уникальность IDs, allowlists, диапазоны, runtime normalizer и generated shards.

### Не затронуто
- Первоначальные 280 рецептов не импортировались и не изменялись.
- Renderer, Pattern registry, PaletteBrowser UI, `styles.css` и `snippets/vibgyor-universal-notes.css` не менялись.
- Frontmatter заметок массово не мигрировался.
- `main` не изменялась и merge не выполнялся.

### Что ещё не завершено
- Визуальная приёмка в Obsidian Desktop и Android.
- Reading View и Live Preview.
- Измерение времени загрузки каталога и переключения палитр на реальных Desktop/Android устройствах.
- Проверка длинных заметок, Callouts, таблиц, цитат, кода и вложенных поверхностей.

После завершения CI на последнем HEAD обновить здесь ссылку и статус последнего workflow run. Визуальные проверки не объявлять выполненными по одному лишь CI.

Final CI for importer integration: [workflow #52323635200](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52323635200) passed on Node.js 20 and 22 (build, tests, lint, packaging). Do not mark visual Obsidian acceptance complete until Desktop/Android tests are performed.



## Deep audit of importer — 2026-12-28

- Audit report: [BACKGROUND_CATALOG_IMPORT_AUDIT_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_2026-12-28.md).
- Compared the complete branch diff against `Vlogen`; verified the four source-file counts (174/174/174/173), the 7 generated shards, 695 imported entries, 2,465 layers and 42 categories.
- Reviewed generator/parser, generated index/metadata, `loadSettings()`, `normalizePaletteCatalogSettings()`, background-only filtering in the existing UI, package scripts and lint exclusions.
- No production-code defect was identified in the reviewed importer path.
- Found and fixed a regression-test coverage gap: added a test for runtime catalog normalization, all 695 defaults, 42 categories, theme/category tombstones and preservation of a user-created palette.
- Test-only fix commit: `7ce331ece35f1ef12d0775e8d3773e12f645fcd5`.
- Earlier CI checkpoint `d37658f` passed Node 20/22 build, tests and lint; Node 22 ZIP packaging also passed. CI status for the new test commit has not yet been returned, so do not mark the post-audit commit green.
- No merge performed. Desktop/Android visual and performance acceptance remain pending.


## Second deep importer audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_2_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_2_2026-12-28.md).
- Rechecked all 695 source recipes, four file boundaries, recipe ID uniqueness/order, per-category numbering, category-prefix consistency, normalized name uniqueness, 695 layer descriptor lines, 2,465 layer IDs and type distribution.
- Rechecked strict generator validation, existing runtime composition normalizer, 46 pattern IDs, blend modes, generated shards/index/metadata and settings merge.
- Found a false-positive possibility in the first audit's individual deletion test: the selected theme and category tombstone referred to the same category. Replaced with independent tests for individual theme deletion and category deletion.
- Added regression coverage for built-in user edits taking precedence over generated defaults, legacy themes surviving background category tombstones, and similarly named user categories coexisting with built-in categories.
- Added category-prefix/ID continuity validation.
- Latest test commits: `bf3a1a991708f6cf637fb618eb01c361c65a3066` and `c6b4823898675404283bf0a53f4ac897942b860a`.
- CI run #913 completed successfully for the latest test commit: Node.js 20/22 build, tests and lint passed; Node.js 22 ZIP packaging/upload passed.
- Prior CI run #911 passed Node.js 20/22 build, tests and lint; Node.js 22 ZIP packaging/upload passed (artifact 84,125 bytes).
- No production renderer, pattern registry, CSS, legacy 280 recipes, or primary branch changes.
- Desktop/Android visual acceptance and real-device startup/performance measurements remain outstanding.


### Second audit CI closed

GitHub Actions run [#913](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52327361385) completed successfully for test commit `c6b4823898675404283bf0a53f4ac897942b860a`: Node.js 20/22 install, build, tests and lint passed; Node.js 22 ZIP packaging and artifact upload passed. The second audit report was updated with this result.


## Third deep importer audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_3_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_3_2026-12-28.md).
- Re-audited all four source files and all 695 recipes: 42 categories, continuous IDs, category mapping, normalized name uniqueness and 2,465 unique layers.
- Verified all 46 pattern registry IDs have renderer cases; all 695 compositions preserve their exact values through the existing normalizer and produce renderer output where visible layers exist.
- Hardened generator validation for Unicode NFKC/case/whitespace-equivalent names, category mapping, sequential IDs and category count.
- Added regression tests for invalid normalized names, category mismatches, numbering gaps, exact normalizer preservation and rendering of every catalog composition.
- Fix commits: `88e1e40923abda67fd4ade9177097076097d86d0`, `e12cb0c80998cedf561a5115af5ab7f80d73324b`, `38a8b222350bbe155473f171ef51b9007cc61a7c`, `59391f41b3e0bfb9b09277e7f92c780162dba35d`.
- CI run [#52328761321](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52328761321) passed Node.js 20/22 build, tests and lint; Node.js 22 packaging/upload passed. Artifact size: 84,133 bytes.
- No production renderer, pattern registry, CSS, UI or legacy 280-background changes. No merge performed.
- Visual and performance acceptance in Obsidian Desktop/Android remains outstanding.


## Fourth deep importer audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_4_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_4_2026-12-28.md).
- Independently parsed all four canonical source files and compared all 695 records and all 2,465 layer descriptors with the generated shards; exact match, no missing/extra records or layers.
- Rechecked 42 categories, continuous IDs, unique normalized names, exact base colors, unique layer IDs and category/kind ownership.
- Hardened source parser to reject duplicate/malformed base and layer descriptor lines.
- Hardened generator validation for background-only marker, composition version, non-empty layer arrays and layer ID ownership/kind.
- Added parser, schema, ownership, UI classifier, settings reload/tombstone round-trip and generated-catalog wiring tests.
- Final code/test commit: `3403f7c11dded88d48f6c0056f41d29b474729b9`.
- CI [#52330826464](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52330826464) passed: 81 tests, build and lint on Node.js 20/22; Node.js 22 ZIP packaging/upload passed. Artifact size 84,124 bytes.
- Verified identical Git blob hashes against `Vlogen` for the four source files, legacy `docs/PALETTE_CATALOG.md`, settings/catalog helpers, composition engine, pattern registry, both palette UIs and `styles.css`.
- No merge performed. Real Obsidian Desktop/Android visual and performance acceptance remains outstanding.


## Fifth deep importer audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_5_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_5_2026-12-28.md).
- Повторно подтверждены исходные 695 записей, 42 категории, 2 465 слоёв и соответствие generated shards.
- GitHub Actions run #52330826464 и артефакт 84,124 bytes / SHA-256 `5ee07ad876a0e5b30306ac7a8c284028de87b41beaa2678f17c32f0b81b405c0` проверены по job/artifact API.
- Исправлена неточность четвёртого отчёта: фактическое сравнение веток на момент аудита показывало 53 ahead / 0 behind, а не 51 / 0.
- В генератор добавлена строгая проверка неизвестных полей recipe/composition/layer; `--check` теперь требует sourceVersion `2026-12-28` и полный импорт 695/695.
- Добавлены регрессионные тесты на неизвестные поля и метаданные.
- Исправления: `470a43e435f2aa1fdc759a615624bbc8d3333cd7`, тесты: `e890936d817f4dafb3f9cd526679d02d9414838e`.
- Документация четвёртого аудита исправлена; добавлен пятый отчёт.
- CI для новых коммитов ожидает подтверждения; предыдущий успешный CI не засчитывается как проверка нового HEAD.
- Слияния нет. Desktop/Android visual and performance acceptance remains pending.


## Sixth importer resilience audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_6_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_6_2026-12-28.md).
- Исправлена обработка повреждённого metadata: только ENOENT считается первой генерацией; invalid JSON, неизвестные поля, некорректная последовательность партий и mismatch importedCount завершаются ошибкой.
- Парсер теперь отклоняет malformed `###` headings внутри секции рецептов, но разрешает реальные заключительные audit-разделы исходников.
- Добавлены regression tests для malformed headings и metadata corruption.
- Кодовые коммиты: `8390872ff6526a4c4310247e0ff10a125fccd2e8`, `87914a4ea2df9a7b2f3ec45f03d78956228810c3`, `952bc49a096663874c361344d333139cd779b411`.
- CI #52332113948 для пятого аудита подтверждён: Node 20/22 tests/build/lint passed; Node 22 ZIP 84,125 bytes, SHA-256 `e82f46fefaafb9a2ef719de8bfc845127a6310167ab6dc09024e4629feb5e7db`.
- CI #52332617924 для шестого аудита завершился success: Node.js 20/22 build, tests и lint прошли; Node.js 22 packaging/upload прошли. Дополнительный CI run #52332821963 на HEAD 224db66 также завершился success.
- На момент шестого аудита: 61 commit ahead of `Vlogen`, 0 behind; merge-base `8920bf0802045116f8c591ecad53fad4800b95dc`.
- Слияния нет. Desktop/Android visual and performance acceptance remains pending.


### Latest branch snapshot after audit documentation

- GitHub compare at `2026-12-28`: **63 commits ahead of Vlogen / 0 behind**; merge-base remains `8920bf0802045116f8c591ecad53fad4800b95dc`.
- Latest documentation commit at that checkpoint: `7cdcbd8d7d3c6f987ccf32d102468175b239d0ba`.
- Sixth-audit code CI run: [#52332617924](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52332617924). At the time of this historical snapshot it was still running; it later completed successfully. The follow-up run [#52332821963](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52332821963) also passed and published the install artifact.


## Seventh importer resilience audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_7_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_7_2026-12-28.md).
- Исправлен главный оставшийся риск шестого аудита: три generated-файла теперь записываются через журналируемую транзакцию с подготовленными файлами и резервными копиями; ошибка приводит к rollback, незавершённая транзакция восстанавливается при следующем запуске генератора.
- Перед добавлением новой партии проверяются все предыдущие shards и агрегатор. Изменение размера партии после создания metadata запрещено. `--check` остаётся read-only и отказывает при незавершённых transaction artifacts.
- Журнал транзакции проверяет безопасные имена, уникальность целей/staging/backup и наличие ровно одного shard, metadata и index.
- Добавлены тесты rollback после сбоя, recovery после прерывания и успешного commit.
- Финальный code HEAD: `2389d5acb287bb25a2eb5f3e64dba41b9276b134`.
- GitHub Actions [#52333886625](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52333886625) passed: 87/87 tests on Node.js 20 and 22; build and lint passed on both; Node.js 22 ZIP packaging/upload passed. Artifact: 84,217 bytes.
- Седьмой аудит: compare `Vlogen...feat/background-catalog-importer-2026-12-28` — 71 ahead / 0 behind; merge-base `8920bf0802045116f8c591ecad53fad4800b95dc`.
- Четыре исходных Markdown-файла и сводный каталог не менялись. Старые 280 рецептов, renderer, Pattern registry, CSS, snippet и UI каталога не менялись. `main` и `Vlogen` не менялись.
- Транзакция обеспечивает recovery/rollback после ошибки процесса, но не является единственной атомарной файловой операцией для трёх файлов и не заявляет power-loss durability.
- Слияния нет. Ручная визуальная и производительная приёмка Obsidian Desktop/Android остаётся обязательной и не выполнена.


## Eighth importer resilience audit — 2026-12-28

- Отчёт: [BACKGROUND_CATALOG_IMPORT_AUDIT_8_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_8_2026-12-28.md).
- Рабочая ветка: `audit/importer-resilience-8-2026-12-28`; Draft PR [#10](https://github.com/saxaravgl-creator/vIbGyOr/pull/10) в `Vlogen`, без merge.
- Исправлена конкурентная генерация: эксклюзивный lock сериализует чтение metadata, проверку партий и запись.
- Journal v2 содержит SHA-256 подготовленных файлов и резервных копий. До rollback проверяются все backup-файлы; перед очисткой committed-журнала сверяются все три конечных файла.
- Recovery проверяет единый UUID и строгую структуру журнала; поддерживается восстановление старого journal v1.
- При orphaned transaction artifacts без журнала данные сохраняются и генерация прекращается, а не удаляет возможные резервные копии.
- Добавлены fault-injection тесты для всех трёх точек замены, отсутствующих/повреждённых backup, mixed UUID, committed mismatch, конкурентного lock и orphaned artifacts.
- Итог: **93/93 теста**, Node.js 20/22 build/tests/lint — success; Node.js 22 ZIP packaging/upload — success.
- Финальный кодовый CI: [run #52336238205](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52336238205). ZIP: 84 125 bytes; SHA-256 `c9fa43b35d87a954e82e0504c9e7d91522dcc70a00eb7c83faf046405051403e`.
- Сравнение на финальном кодовом HEAD: 84 ahead / 0 behind `Vlogen`, merge-base `8920bf0802045116f8c591ecad53fad4800b95dc`.
- `main`, `Vlogen`, четыре исходных файла 695 рецептов, 280 исторических рецептов, renderer, Pattern registry, CSS и UI каталога не изменялись.
- Ограничения: транзакция не является одной атомарной файловой операцией и не гарантирует сохранность при аппаратном power loss; stale lock требует ручной проверки перед удалением.
- Ручная визуальная/производительная приёмка Obsidian Desktop/Android, Reading View и Live Preview остаётся незавершённой.


## Десятый аудит VIBGYOR Importer — 2026-12-28

- Ветка: `audit/importer-total-10-2026-12-28`; Draft PR [#12](https://github.com/saxaravgl-creator/vIbGyOr/pull/12), merge не выполнять.
- Исправлена проверка внешнего изменения generated targets между подготовкой backup и записью journal; при ошибке подготовки удаляются только временные артефакты этой неподготовленной транзакции.
- Добавлены 2 регрессионных теста. Кодовый CI run [#52353532106](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52353532106): Node 20/22, 102/102 tests, build/lint и ZIP packaging — success.
- 695 рецептов / 2 465 слоёв проверены; четыре исходные части, старые 280 фонов, renderer и движок не изменялись.
- Отдельно выявлено 19 npm audit vulnerability records (15 moderate, 3 high, 1 critical); dependency remediation не включён, см. `BACKGROUND_CATALOG_IMPORT_AUDIT_10_2026-12-28.md`.
- Obsidian Desktop/Android и power-loss durability остаются непроверенными.


## Eleventh independent VIBGYOR Importer audit — 2026-12-28

- Report: [BACKGROUND_CATALOG_IMPORT_AUDIT_11_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_11_2026-12-28.md).
- Separate branch: `audit/importer-total-11-2026-12-28`; base `Vlogen` SHA `8920bf0802045116f8c591ecad53fad4800b95dc`; no merge.
- Fixed committed journal v2 symlink acceptance, committed journal v1 cleanup with missing/non-regular targets, and pre-journal staging/backup orphaning when journal publication fails.
- Added three regression scenarios across `test/backgroundCatalogImporter.test.mjs` and `test/background-catalog-audit-11.test.mjs`.
- Final CI run [#52355767074](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52355767074): Node.js 20/22 build/tests/lint — success; **105/105 tests**; 695 recipes / 2,465 layers / 695 embedded.
- ZIP: 84,125 bytes; SHA-256 `a582a00ea569027c1f3448380237fb97106b103d9b48f15a9349fe9ecd01e62d`.
- Dependency remediation experiments: non-forced update removed critical/high advisories but left 13 moderate and caused 10 lint errors; forced major update left 5 advisories (4 moderate, 1 high) and caused 6 lint errors/12 warnings. Neither dependency update was committed; original package manifests/lockfile retained.
- The temporary workflow diagnostics were fully reverted; `.github/workflows/lint.yml` restored to the original `Vlogen` version.
- Four source parts/695 recipes, historical 280 backgrounds, renderer, engine, Pattern registry, CSS and UI were not changed by audit 11.
- Remaining: dependency advisories; no single physical atomic replacement of three generated files; no full power-loss durability guarantee; narrow race with non-cooperating external writers; stale lock manual review; Obsidian Desktop/Android visual and performance acceptance.
