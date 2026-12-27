# VIBGYOR — отчёт реализации расширяемого движка фонов

**Ветка:** `feat/extensible-background-engine`  
**База:** `feat/palette-browser`  
**ТЗ:** [EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md](./EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md)  
**Актуальное состояние:** [CURRENT_PROJECT_STATE.md](./CURRENT_PROJECT_STATE.md)

## 1. Реализовано

### Реестр узоров
- `src/backgroundPatterns.ts` — единый источник истины для 46 стабильных ID: 13 прежних + 33 новых.
- В реестре хранятся имя, семейство, описание и тип renderer.
- Каталог и runtime используют реестр; не нужно синхронно редактировать несколько независимых allowlist.
- Старые SVG-ветви для Cosmos, Stars, Waves, Maze и Circuit сохранены.
- Добавлены CSS-рендереры новых одиночных узоров.

### Многослойный renderer
- `src/backgroundComposition.ts` содержит типы, валидатор и единый CSS renderer.
- Схема `BackgroundComposition` версии 1.
- Виды слоёв: pattern, linear-gradient, radial-gradient.
- Параметры слоя: цвет, непрозрачность, масштаб, угол, позиция X/Y, blend mode, enabled.
- Безопасные режимы смешивания: normal, multiply, screen, overlay, soft-light.
- Значения HEX и числовые параметры валидируются/нормализуются.
- Произвольные CSS/JS/HTML/URL не принимаются.
- Число слоёв не ограничено форматом. При более чем 12 слоях UI показывает предупреждение о возможной нагрузке, но не запрещает добавлять.

### Интерфейс существующего каталога «Фоны»
- Добавление слоя.
- Выбор типа слоя и одного из зарегистрированных узоров.
- Настройка цвета, opacity, scale, angle, X/Y position, blend mode и видимости.
- Перемещение слоя выше/ниже.
- Дублирование и удаление.
- Редактирование уже сохранённого фона.
- Preview карточки и применение к заметке используют один renderer.
- Категории, каталог и верхнеуровневые кнопки не дублировались.

### Frontmatter и совместимость
- `page-color` — базовый цвет.
- `vibgyor-background-only: true` — фон не меняет цвет текста и компонентов.
- `vibgyor-background` — новая схема версии 1 с массивом слоёв.
- Старые `page-pattern` и `pattern-scale` продолжают поддерживаться без миграции.
- Валидная композиция имеет приоритет над legacy pattern; при явном сохранении композиции `page-pattern` удаляется.
- Неизвестная/повреждённая схема блокирует редактирование и применение, чтобы не потерять данные.

## 2. Пример формата

```yaml
page-color: "#f4ecd8"
vibgyor-background-only: true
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

## 3. Изменённые файлы

- `src/backgroundPatterns.ts` — реестр паттернов.
- `src/backgroundComposition.ts` — schema, validation, renderer.
- `src/main.ts` — подключение композиции к жизненному циклу заметки и очистке CSS state.
- `src/PaletteBrowserModal.ts` — конструктор и редактирование в существующем UI.
- `src/paletteCatalog.ts` — запись/удаление versioned frontmatter.
- `src/settings.ts` — тип фоновой записи.
- `styles.css` — canvas renderer и локальные стили конструктора.
- `test/paletteCatalog.test.mjs` — регрессионные и композиционные тесты.
- профильные документы.

Не менялись: `manifest.json`, команды, settings tab, обработка изображений, release notes, legacy `ThemeModal`, единый пользовательский snippet.

## 4. Автоматические тесты

Добавлены проверки:
- 40 слоёв принимаются без ограничения формата;
- числовые значения ограничиваются безопасными диапазонами;
- неизвестные ID, версия схемы и небезопасные цвета отклоняются;
- renderer не допускает произвольный URL/CSS injection;
- порядок слоёв сохраняется;
- выключенные слои не рисуются;
- frontmatter композиции сохраняет несвязанные свойства;
- legacy `page-pattern` удаляется только при явной записи композиции;
- catalog record хранит композицию;
- UI и lifecycle подключены к одному renderer.

## 5. Проверки CI и ручная приёмка

**CI — успешно на последнем commit с изменениями кода `9d29c8383038ce4561fa99f5277bfda13eaa0afd`:** production build, все tests и lint прошли на Node.js 20 и 22; packaging install bundle прошёл на Node.js 22. Node.js 20 packaging в workflow намеренно пропускается.

**Не выполнено:**
- визуальная проверка Obsidian Desktop;
- визуальная проверка Obsidian Android;
- ручная проверка Reading View / Live Preview / прокрутки / длинных заметок / Callouts / таблиц / изображений / Light-Dark.

Поэтому кодовую реализацию нельзя путать с окончательной визуальной приёмкой.

## 6. Следующий шаг

1. Получить успешный результат последнего CI (build, tests, lint, packaging).
2. Провести визуальную проверку на Desktop и Android.
3. Исправить только обнаруженные дефекты фоновой подсистемы.
4. После подтверждения открыть PR из Draft для review. Не сливать автоматически.


## Audit corrections — 2026-12-27

- Layer type switching now removes incompatible properties and restores a valid default pattern when switching back.
- Former grouped pattern aliases now have separate renderer definitions; unsupported IDs no longer silently fall back to generic dots.
- The existing background editor now includes a live composition preview that updates as controls change.
- Regression tests cover layer-kind switching, renderer coverage/uniqueness and live-preview wiring.

Scope: no changes to `main`, plugin lifecycle, global commands, ribbon/settings entry points, legacy theme editor, manifest, or release packaging. Changes are restricted to the background composition module, background editor, existing stylesheet, focused tests and these documentation files. Desktop/Android visual acceptance remains pending.


## Follow-up audit fixes — 2026-12-27

- Legacy single-pattern catalog records now migrate their saved `patternScale` and preserve a valid pattern color when opened in the composition editor.
- Unknown legacy pattern IDs are treated as unsafe-to-edit records; the editor blocks saving instead of silently dropping the pattern.
- A present but invalid versioned composition is distinguished from an absent field. Note rendering no longer silently falls back to a legacy pattern when the versioned field is malformed; original frontmatter remains untouched.
- Linear-gradient scale now affects its rendered dimensions. Radial-gradient position/scale are represented in its image and positioning data.
- Position controls are shown only for layer kinds that actually consume those values. Fixed-tile atmospheric patterns now scale their tile dimensions.
- Added regression tests for gradient controls, fixed-tile scaling, legacy scale migration, unknown legacy IDs and invalid versioned frontmatter fallback.
- Physical Obsidian Desktop/Android visual acceptance remains pending.


## Final verification — 2026-12-27

- Legacy catalog editing now carries the stored pattern scale into the new layer model; unknown legacy pattern IDs cannot be silently removed.
- Invalid versioned frontmatter is kept distinct from an absent field, suppresses legacy fallback, and displays a per-note warning without rewriting the YAML.
- Gradient and applicable pattern controls now affect renderer output; irrelevant position controls are hidden for layer types that do not consume them.
- Added behavioral tests for CSS style application, live renderer updates, stale-style cleanup and invalid-schema warning behavior; the suite now contains 48 tests.
- Invalid versioned frontmatter now raises a per-note warning once per file and does not trigger a legacy-pattern fallback.
- Final code commit: `bb15dd8d4bc2e0b5b838e0f600e3dd0b70a85756`; verification commit: `a1dd3165c2e6f0a63ce6c71490698f887807a55e`.
- GitHub Actions run `52137204489`: build, all 48 tests and lint succeeded on Node.js 20 and 22; packaging and install bundle upload succeeded on Node.js 22.
- Desktop/Android manual visual acceptance is still required; CI cannot replace rendering inside Obsidian.

## Дополнительный аудит и исправления Reading View

В отдельной ветке `fix/background-engine-audit-followup` выполнены два исправления по итогам повторного аудита:

1. **Reading View:** композиция теперь рисуется на фактической поверхности `.markdown-preview-view`, а не только на внешнем `.markdown-reading-view`. Это устраняет перекрытие фонового изображения непрозрачным фоном внутренней поверхности. Для Live Preview сохранён отдельный слой `.cm-scroller`.
2. **Единый реестр узоров:** тип `BackgroundPatternId` выводится непосредственно из `BACKGROUND_PATTERNS`. Рендерер композиции использует исчерпывающую проверку `assertNever`: новый ID нельзя добавить в реестр без реализации рендеринга — TypeScript должен остановить сборку.
3. Удалено неиспользуемое поле `renderer`, которое создавало ложное впечатление, что выбор рендерера управляется метаданными реестра.
4. Добавлены регрессионные тесты для единого источника ID, полноты рендереров и CSS-поверхностей Reading View/Live Preview.

**Статус проверки:** автоматическая проверка завершена успешно (50/50 тестов, build и lint на Node.js 20/22; упаковка на Node.js 22). Визуальная приёмка внутри Obsidian Desktop/Android остаётся отдельным обязательным этапом.

5. **Шахматный узор:** удалён старый CSS-блок, который накладывал непрозрачную тёмную подложку на область текста. Узор больше не должен перекрашивать поверхность содержимого заметки.

## Итоговая проверка follow-up

**GitHub Actions run 52140544323 — SUCCESS** для исходного кода commit `443685a78de6d18b92112e4715a27d0bb0c05055`:

- Node.js 20: build, 50/50 tests, lint — успешно.
- Node.js 22: build, 50/50 tests, lint, упаковка плагина и загрузка ZIP-артефакта — успешно.
- Дополнительно регрессионно проверены видимые поверхности Reading View/Live Preview и отсутствие шахматной подложки поверх текста.

Изменение документации после проверенного commit не меняет исходный код. Визуальная приёмка в реальном Obsidian Desktop и Android остаётся отдельным обязательным этапом.


## Deep audit — 2026-12-27

Повторный аудит всей добавленной фоновой подсистемы (реестр, композиции, применение к заметке, CSS и редактор) выявил и устранил дополнительные дефекты:

- Все 46 одиночных узоров теперь нацелены также на фактическую поверхность Reading View — `.markdown-preview-view`; фон узора больше не зависит от того, просвечивает ли внешний контейнер.
- Позиция радиального градиента и узора `radial-light` применяется к точке свечения один раз; CSS-изображение остаётся центрированным.
- Числовая нормализация больше не превращает YAML `null` и boolean в 0/1; корректные числовые строки по-прежнему принимаются.
- Добавлены поведенческие регрессионные тесты на все зарегистрированные CSS-поверхности, радиальное позиционирование и некорректные числовые данные.

Проверки CI должны быть запущены заново для этой ветки. Визуальная приёмка внутри Obsidian Desktop/Android по-прежнему обязательна и не заменяется автоматическими тестами.

- Дополнительно разделены координаты и масштаб радиальных слоёв: X/Y задают hotspot, а scale — радиус свечения. Масштаб больше не сдвигает hotspot вместе с фоновым изображением.


## Final deep-audit verification — 2026-12-27

- Code commit: `e2922d23ac21c0648cdde61fedbc6c5a3e7e6527`.
- GitHub Actions run `52141770806`: Node.js 20 and 22 — build, all 54 tests and lint passed.
- Node.js 22 packaging and install ZIP artifact upload passed. Node.js 20 packaging is intentionally skipped by the existing workflow.
- Follow-up documentation commits do not change the verified source code.
- Desktop/Android visual acceptance remains pending.


## Hardening pass — 2026-12-27

Отдельная ветка: `fix/background-engine-hardening-audit` (создана от `fix/background-engine-deep-audit`; PR #3–#5 и `main` не изменялись).

Исправления:
- Удалён второй, устаревший список из 13 pattern ID в `paletteCatalog.ts`. Проверка записи legacy `page-pattern` теперь использует единый registry из `backgroundPatterns.ts`; все 46 зарегистрированных ID принимаются, неизвестные отклоняются до записи frontmatter.
- Нормализация `patternScale` при открытии старой записи теперь использует строгую числовую нормализацию. YAML `null` и boolean не превращаются в 0/1; числовые строки сохраняют совместимость, диапазон ограничен 0.2–5.
- Добавлены регрессионные тесты на все ID реестра и некорректные значения legacy scale.

Повторный аудит после исправлений:
- Сверить diff только с родительской веткой фонового движка.
- Проверить единственность registry и все 46 путей записи/применения.
- Проверить миграцию legacy scale, повреждённую композицию, неизвестные ID и сохранность frontmatter.
- Запустить CI: build, tests, lint на Node.js 20/22 и ZIP packaging на Node.js 22.
- Отдельно проверить CSS-поверхности Reading View/Live Preview, radial positioning, слойность и очистку стилей.
- Проверить workflow logs и итоговый PR diff, не ограничиваться зелёным статусом.

Ограничение приёмки: автоматические проверки не подтверждают фактический рендер в Obsidian. Desktop и Android visual acceptance остаётся внешним обязательным шагом.


## Hardening branch final audit status — 2026-12-27

- Fixed the duplicate 13-ID allowlist; note writes now validate against the canonical 46-ID registry.
- Fixed legacy pattern scale coercion for YAML null/boolean values.
- Added regression tests for all registered IDs and legacy scale normalization.
- Static second audit completed; the PR diff is limited to the intended background engine source, tests and docs.
- CI for the final hardening head is not yet available; do not treat build/tests/lint/package as verified for this branch until Actions reports success.
- Obsidian Desktop/Android visual acceptance remains pending.


## Final hardening CI — 2026-12-27

GitHub Actions run [#702](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52143082162) succeeded: build, 56/56 tests and lint on Node.js 20 and 22; ZIP packaging and artifact upload on Node.js 22. This verifies the hardening code at that run's head. Manual Obsidian Desktop/Android visual acceptance remains pending.


## Final compatibility remediation — 2026-12-27

Draft PR #7 (`fix/background-engine-final-hardening`) applies the follow-up fixes identified by the independent audit:

- Legacy ThemeModal removes stale `vibgyor-background` as well as the background-only marker before saving a legacy theme.
- The legacy editor now builds its pattern choices from the canonical `BACKGROUND_PATTERNS` registry instead of maintaining a duplicate 12-ID list.
- Linear-gradient layers now expose the X/Y controls already supported by the renderer.
- Legacy pattern scale values down to 0.1 are preserved; null/boolean coercion remains rejected.
- Five regression tests were added. Expected suite size is 60; final CI result must be checked against the final branch head.
- The old SVG path for five legacy patterns is intentionally retained to preserve old note appearance. This is a compatibility adapter; new compositions use the versioned composition renderer.

Final audit report: `docs/FINAL_BACKGROUND_ENGINE_REMEDIATION_AUDIT_2026-12-27.md`.

Desktop/Android visual acceptance remains pending. Do not mark the engine fully accepted or merge until that manual check is complete.

## Final compatibility remediation CI — 2026-12-27

GitHub Actions run [#719](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52144789627) passed for code/doc head `c1d0f13c6f2f1b455e02c7277319bd91d615bc1d`: Node.js 20 and 22 build/tests/lint succeeded; Node.js 22 packaging and artifact upload succeeded. The Node.js 22 test log reports 60/60 tests passing. Artifact digest: `70766f51ae0f112d36781c491d458aa320c88df0689e01cec1536eba48e4774e`. Desktop/Android visual acceptance remains pending.


## Final frontmatter cleanup verification — 2026-12-27

The legacy background cleanup was extracted into `clearBackgroundCompositionFrontmatter()` and is now behavior-tested to remove only plugin-owned `vibgyor-background` and `vibgyor-background-only` keys while preserving unrelated note properties. Final code head `fb048d811c89d124db5278612c9434c1e12b97cc` passed GitHub Actions run [#731](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52145020085): build, 61/61 tests and lint on Node.js 20/22; Node.js 22 ZIP packaging/upload passed. Artifact digest: `73b8d19d49ba4515e5186061a93c1ab661a77472c4bcd101020c1b43fa3b81e8`. Desktop/Android visual acceptance remains pending.
