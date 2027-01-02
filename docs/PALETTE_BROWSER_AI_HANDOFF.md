# VIBGYOR — AI handoff: расширяемый каталог и многослойный движок фонов

> **Базовая ветка:** [feat/palette-browser](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/palette-browser)  
> **Рабочая ветка реализации:** [feat/extensible-background-engine](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/extensible-background-engine)  
> **PR:** [#3 — extensible background engine](https://github.com/saxaravgl-creator/vIbGyOr/pull/3) (Draft; не слит)  
> **Актуальное состояние:** [CURRENT_PROJECT_STATE.md](./CURRENT_PROJECT_STATE.md)  
> **ТЗ:** [EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md](./EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md)  
> **Отчёт:** [BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md](./BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md)  
> **Каталог рецептов:** [PALETTE_CATALOG.md](./PALETTE_CATALOG.md)  
> **Единый CSS-snippet:** [vibgyor-universal-notes.css](../snippets/vibgyor-universal-notes.css)

## 1. Важное изменение прежних ограничений

Ранний handoff запрещал любые runtime-изменения. Пользователь пересмотрел это правило 2026-12-27 и прямо разрешил минимальные изменения, необходимые для современного расширяемого движка фонов.

Поэтому:
- не считать старый абсолютный запрет на runtime действующим;
- менять только код фоновой подсистемы и связанные тесты/документацию;
- основную ветку `main` не менять;
- PR #3 не сливать автоматически;
- не трогать несвязанные функции VIBGYOR.

## 2. Продуктовые правила — обязательны

- «Фоны» — единственное место выбора, применения, создания, редактирования и удаления фоновых записей и категорий.
- Категории произвольные: «Молоко», «Космос», «Лес», «Бумага» и т. п.
- Не создавать отдельные верхнеуровневые сущности или кнопки «Темы», «Узоры», «Эффекты».
- VIBGYOR управляет только фоном заметки. Он не задаёт цвета текста, заголовков, ссылок, Callouts, таблиц, границ и прочих компонентов.
- Выбранный фон не должен зависеть от глобального Light/Dark режима Obsidian.
- Не создавать второй пользовательский CSS-snippet. `snippets/vibgyor-universal-notes.css` остаётся единственным.
- Количество слоёв не ограничивается фиксированным числом.
- Сохранять совместимость со старыми заметками и ID.

## 3. Реализованный реестр узоров

Файл `src/backgroundPatterns.ts` — единственный источник метаданных паттернов.

- 46 стабильных ID: 13 legacy + 33 новых.
- Записи содержат имя, семейство, описание и тип renderer.
- Старые SVG-ветви в `main.ts` сохранены.
- Новые варианты имеют CSS renderer и доступны в существующем редакторе «Фоны».
- Для очистки классов и выбора узоров используется реестр; не создавать отдельные списки ID в разных модулях.

## 4. Реализованный многослойный движок

Файл `src/backgroundComposition.ts` содержит типы, валидатор и общий CSS renderer.

Поддерживаемые типы слоёв:
- `pattern` — один из зарегистрированных узоров;
- `linear-gradient` — линейный градиент;
- `radial-gradient` — радиальное световое поле.

Каждый слой хранит:
- `id`;
- `kind`;
- `patternId` для узора;
- `color`;
- `opacity` (0–100);
- `scale` (0.2–5);
- `angle` (0–360);
- `positionX` / `positionY` (0–100);
- `blendMode`;
- `enabled`.

Blend modes ограничены: `normal`, `multiply`, `screen`, `overlay`, `soft-light`.

Валидатор:
- принимает только HEX-цвета;
- нормализует числовые параметры;
- проверяет известные ID и типы;
- не принимает произвольный CSS, JS, HTML или URL;
- не перезаписывает неизвестную/повреждённую схему.

Число слоёв не ограничено форматом. При более чем 12 слоях интерфейс предупреждает о потенциальной нагрузке на мобильных устройствах, но добавление не блокируется.

## 5. UI и применение

В существующем окне «Фоны» реализованы:
- добавление слоёв;
- выбор типа слоя/узора;
- изменение цвета, непрозрачности, масштаба, угла, позиции и смешивания;
- включение/выключение;
- перемещение вверх/вниз;
- дублирование/удаление;
- редактирование уже сохранённой записи.

Карточка preview и применение к заметке используют один renderer из `backgroundComposition.ts`. Не вводить отдельную упрощённую логику предпросмотра.

## 6. Формат frontmatter и legacy-совместимость

Базовые поля:
- `page-color` — базовый цвет;
- `vibgyor-background-only: true` — фон не меняет цвета содержимого;
- `vibgyor-background` — новая versioned композиция;
- `page-pattern` / `pattern-scale` — старый формат одиночного узора.

Пример:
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

Правила:
- старые заметки с `page-pattern` продолжают работать без миграции;
- валидная новая композиция имеет приоритет над legacy `page-pattern`;
- при явной записи композиции legacy `page-pattern` удаляется;
- при применении однотонного/legacy-фона поле `vibgyor-background` очищается;
- неизвестная/повреждённая схема не должна молча затираться.

## 7. Файлы текущей реализации

- `src/backgroundPatterns.ts` — реестр узоров.
- `src/backgroundComposition.ts` — схема, валидация, renderer.
- `src/main.ts` — минимальная интеграция в lifecycle заметки.
- `src/PaletteBrowserModal.ts` — конструктор в существующем UI.
- `src/paletteCatalog.ts` — запись композиции в frontmatter и каталог.
- `src/settings.ts` — тип записи фоновой композиции.
- `styles.css` — renderer и стили редактора.
- `test/paletteCatalog.test.mjs` — тесты.
- `docs/EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md` — полное ТЗ.
- `docs/BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md` — фактический отчёт.
- `docs/CURRENT_PROJECT_STATE.md` — актуальное состояние.

## 8. Что не считать готовым

- Не считать визуальную приёмку выполненной без запуска Obsidian Desktop и Android.
- Не считать все 280 рецептов автоматически доступными в runtime. 280 рецептов — библиотека дизайн-идей; runtime-реестр содержит 46 узоров, а композиции собираются в редакторе из слоёв.
- Не заявлять, что все новые варианты проверены на каждом размере экрана и режиме просмотра.
- Не переносить изменения в `main` без review и явного решения о merge.

## 9. Обязательные следующие действия

1. Последняя проверка follow-up ветки: commit `c8a1c72b764812b0f0a0a8acf42194780113a9e5`; GitHub Actions run `53305400580` завершился успешно на Node.js 22, 24 и 26 (build, 53 теста и lint). Упаковка и загрузка install bundle выполняются только на Node.js 22 и там также прошли успешно.
2. Осталась ручная визуальная проверка Desktop и Android: Reading View, Live Preview, длинная прокрутка, Callouts, таблицы, изображения, переключение Light/Dark.
3. Исправлять только обнаруженные проблемы фоновой подсистемы.
4. После успешной визуальной приёмки обновить статус PR и только затем рассматривать выход из Draft.

## 10. Источники технических решений

- [MDN — multiple CSS backgrounds](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Backgrounds_and_borders/Using_multiple_backgrounds)
- [MDN — CSS gradients](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Images/Using_gradients)
- [Obsidian CSS snippets](https://help.obsidian.md/snippets)
- [Obsidian CSS variables](https://docs.obsidian.md/Reference/CSS+variables/CSS+variables)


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


## 2027-01-02 — Consolidated audit follow-up

Рабочая ветка: `fix/background-engine-audit-followups-2027-01-02`.

Исправления, внесённые после проверки:
- `test/backgroundAccessibility.test.mjs`: исправлена генерация тестового ES-модуля — используется реальный перевод строки, а не буквальная последовательность `\\n`.
- `package.json` и `package-lock.json`: зависимость Obsidian API закреплена на `1.10.3`; имя и версия корневого пакета lock-файла синхронизированы с `vibgyor@1.2.0`.
- `.github/workflows/release.yml`: релизный workflow переведён на Node.js 22 и `npm ci`; удаление существующего релиза убрано; prerelease определяется по суффиксу тега; триггер ограничен тегами `v*`.

Коммиты:
- `8d148a0` — исправление тестовой обвязки.
- `daaaca8` — фиксация версии Obsidian API.
- `45d1f54` — синхронизация lock-файла.
- `87684b8` — безопаснее и воспроизводимее релизная сборка.

Проверка GitHub Actions для `87684b8` запущена: run `53304748854`. На момент записи оба задания (Node.js 20 и 22) ещё выполнялись; итог тестов, lint и сборки не подтверждён. Не считать CI зелёным до завершения run.

Ограничения:
- Не изменять `main`, не сливать PR и не публиковать релиз без отдельного разрешения.
- Реальная проверка UI в Obsidian Desktop/Android остаётся обязательной перед выпуском.
- Очистка таймера в `applyThemeToLeaf` требует отдельной проверки; изменение не вносилось, поскольку текущий жизненный цикл и доступность API очистки не подтверждены.


### Follow-up CI result and lint correction (2027-01-02)

Run `53304748854` completed:
- Node.js 22: build passed; all 53 tests passed; lint failed on four `no-undef` findings for Node globals `URL` and `Buffer` in `test/backgroundAccessibility.test.mjs`.
- Node.js 20: build and all 53 tests passed; lint was cancelled because the matrix run failed on Node.js 22.
- This is an ESLint environment configuration issue, not a failing test.

Corrections committed:
- `40656aa`: ESLint now declares Node.js globals for `test/**/*.mjs`.
- `c8a1c72`: CI matrix updated from EOL Node.js 20 to Node.js 22, 24 and 26.

Validation run `53305400580` targets `c8a1c72` and completed successfully: all three matrix jobs (Node.js 22, 24, 26) passed build, tests and lint. Packaging and install-bundle upload passed on Node.js 22; those steps were intentionally skipped on Node.js 24 and 26.


### Final CI confirmation — 2027-01-02

- Рабочая ветка: `fix/background-engine-audit-followups-2027-01-02`.
- Проверенный кодовый commit: `c8a1c72b764812b0f0a0a8acf42194780113a9e5`.
- GitHub Actions run: [53305400580](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/53305400580) — завершён успешно.
- Node.js 22, 24 и 26: `npm ci`, build, все 53 теста и ESLint — success.
- Packaging и upload install bundle: success на Node.js 22; на Node.js 24 и 26 эти шаги пропущены настройкой workflow.
- Это подтверждает CI только для указанной рабочей ветки/commit. Это не означает, что PR #3 или PR #18 слиты либо что их текущие головы прошли тот же набор проверок.
- Ручная приёмка в Obsidian Desktop и Android всё ещё не выполнена. Не снимать Draft, не сливать PR и не публиковать релиз без отдельного разрешения.


### Lifecycle cleanup fix and final validation — 2027-01-02

- `src/main.ts`: deferred note-background application timers are now tracked and cancelled in `onunload()`; each completed timer removes itself from the pending set.
- This prevents queued styling callbacks from continuing after the plugin is unloaded.
- Fix commit: `0def1a3599a9cfeb4058bf7f23bacea9ba5bb03e`.
- Validation run [53306937157](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/53306937157) completed successfully for the exact fix commit.
- Node.js 22, 24 and 26: dependency install, build, all 53 tests and lint passed.
- Packaging and install-bundle upload passed on Node.js 22; packaging/upload were skipped on Node.js 24 and 26 by workflow configuration.
- No merge, Draft-state change or release was performed.
- Remaining acceptance: install/run in Obsidian Desktop and Android, then visually verify Reading View, Live Preview, note switching, plugin reload/unload, and long notes. CI cannot replace this manual runtime check.


## Independent background-engine audit remediation — 2027-01-02

Mistral/Vibe Code audit report sections 12.1–12.12 were checked against the newer working tree rather than applied blindly to the historical audit target `799c527ffbaf3241bcc42d69a0c7657b055d0c0c`.

Remediation branch: `fix/background-engine-audit-findings-2027-01-02`.

### Findings and disposition

- **D-01 — fixed:** plain/legacy background writes now stop before mutating frontmatter when an existing versioned composition is unknown or malformed. New compositions are normalized before write. Regression tests cover unknown versions and malformed layer containers.
- **D-02 — fixed:** explicitly applying a legacy full theme now removes both the versioned composition and the background-only marker in the same `processFrontMatter` transition, so the legacy renderer is not suppressed by stale composition data.
- **D-03 — fixed:** CSS image strings containing multiple top-level background images are split safely (respecting nested function parentheses and quoted strings); matching size/position/repeat/blend entries are emitted for every image. Regression coverage checks all registry IDs and the mixed-layer case.
- **D-04 — fixed:** failed catalog saves now roll back their own array delta while retaining concurrent additions/removals made by other settings writers during the pending save. A deferred-save regression test covers the previously missing external-writer scenario.
- **D-05 — fixed:** missing numeric properties still receive documented defaults; present non-number/non-finite values are rejected. Invalid blend modes are rejected instead of silently rewritten to `normal`.
- **D-06 — already fixed before this audit remediation:** pending `applyThemeToLeaf` timeouts are tracked and cancelled by `onunload()`; the timer cleanup commit is `0def1a3599a9cfeb4058bf7f23bacea9ba5bb03e`.
- **D-07 — fixed:** legacy background writes and the legacy ThemeModal pattern selector now derive supported IDs/families from `BACKGROUND_PATTERNS`; the duplicated 13-ID allowlists were removed.
- **D-08 — fixed:** a valid versioned composition now implies the background-only contract. If its base `page-color` is absent, the renderer uses a neutral white base rather than silently suppressing the composition.
- **D-09 — source-level fix implemented:** layer editor DOM is retained in its original position during rerender; focus is restored to the matching control/action (or a safe editor control after deletion). Controls remain nested in labels and layer action buttons have explicit accessible names. Real keyboard/screen-reader acceptance is still pending.
- **D-10 — fixed:** the legacy `--dynamic-svg` property is cleared before each note background render, preventing stale SVG state from surviving renderer transitions.

### Validation

- Code remediation commit: `702be50152d37017f53c92dd2996b0dfcefca05e`.
- GitHub Actions: [run 53311480508](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/53311480508) completed successfully for that exact code commit.
- Node.js 22, 24 and 26: `npm ci`, TypeScript/build, tests and ESLint all passed.
- Test result: **61 passed, 0 failed**.
- Packaging and install-bundle upload passed on Node.js 22; intentionally skipped on Node.js 24 and 26.
- The report's dependency audit findings remain in the separate dependency-security workstream/PR #18. The latest install still reports dependency advisories; this remediation did not use `npm audit fix --force` or change dependency versions as a shortcut.
- Real Obsidian Desktop/Android, visual parity, physical-device performance, keyboard-only and screen-reader acceptance remain **NOT RUN**. Passing CI does not close those items.

No PR was merged, no Draft state was changed, and no release was created.
