# Актуальное состояние интеграции — 2026-12-27

> **Приоритет:** этот блок — действующая сводка и переопределяет устаревшие статусы/описания в исторических разделах ниже.
> **Проверяемая ветка:** [fix/background-engine-final-hardening](https://github.com/saxaravgl-creator/vIbGyOr/tree/fix/background-engine-final-hardening) · **Draft PR:** [#7](https://github.com/saxaravgl-creator/vIbGyOr/pull/7).

## Текущая архитектура

1. `src/backgroundPatterns.ts` — единственный реестр runtime-узоров: 46 стабильных ID (13 legacy + 33 новых).
2. Legacy `page-pattern` продолжает работать для старых заметок. Его фоновые правила принадлежат плагину и поставляются в `styles.css`.
3. Новые многослойные композиции хранятся во frontmatter как `vibgyor-background: { version: 1, layers: [...] }`. `src/backgroundComposition.ts` валидирует данные, строит CSS-значения и записывает `--vibgyor-composition-*` на контейнер заметки. Плагинный `styles.css` отображает эти значения на Reading View/Live Preview и preview-поверхностях.
4. `vibgyor-background-only: true` сохраняет контракт: VIBGYOR отвечает только за фон и не перекрашивает текст, ссылки, заголовки или Callouts.
5. `snippets/vibgyor-universal-notes.css` отвечает только за оформление содержимого через `note-design` и существующие `nd-*`. Он не читает frontmatter и не является обязательным для фона.
6. `PALETTE_CATALOG.md` содержит 280 дизайн-рецептов (4 направления × 70), но это не 280 runtime-узоров, не импортируемые автоматически записи каталога и не формат хранения плагина.

## Согласованные документы авторинга — редакция 1.8

Система оформления заметок и система фоновых композиций документируются раздельно:

- [UNIVERSAL_NOTES_DESIGN_SPEC.md](./UNIVERSAL_NOTES_DESIGN_SPEC.md) — главная спецификация содержимого и оформления заметок, редакция 1.8 от 2026-12-27. Нормативная часть охватывает структуру, термины и определения, иностранные слова, переводы, IPA/произношение, грамматику, даты, числа, единицы, формулы, расчёты, источники, достоверность и учебные элементы.
- [AI_NOTE_AUTHORING_GUIDE.md](./AI_NOTE_AUTHORING_GUIDE.md) — практический алгоритм для ИИ, версия 1.8 от 2026-12-27. Он превращает требования спецификации в последовательность подготовки и проверки заметки.
- [PALETTE_CATALOG.md](./PALETTE_CATALOG.md) — только библиотека фоновых дизайн-рецептов. Он не задаёт палитру текста и не заменяет правила авторинга.

Правила применения:
- Все учебные поля условны по применимости: не добавлять перевод, транскрипцию, IPA, грамматику, даты, формулы или упражнения, если их нет в материале либо они не помогают цели заметки.
- Не выдумывать точные транскрипции, факты, даты, источники, единицы и расчёты. Неизвестное помечать или опускать.
- ИИ выбирает цвета и акценты содержимого самостоятельно с учётом контраста и фактического фона. Нет обязательной фиксированной семицветной палитры.
- VIBGYOR по-прежнему управляет только фоном. Универсальный snippet стилизует только содержимое; он не участвует в отрисовке фона.
- Не создавать дополнительные плагины, адаптеры, меню или параллельные сущности для авторинга/палитр.

## Результат аудита документации 1.8 — 2026-12-27

Проверена последняя редакция трёх документов относительно состояния до обновления авторинга.

Исправления, внесённые по результатам аудита:
- Убрана повторная нумерация новых нормативных подразделов спецификации, которая пересекалась с нумерацией архивных разделов.
- Раздел о терминах, языковых элементах, датах и точности данных вынесен в самостоятельный раздел 5 руководства ИИ; алгоритм теперь ссылается на него корректно. Разделы визуальной иерархии и последующие разделы перенумерованы последовательно.
- Исправлена запись истории версии 1.6 в руководстве: прежнее утверждение об объединении контентных стилей и фоновых узоров помечено как ошибочное и отменённое редакцией 1.8.
- В спецификации актуализирован заголовок раздела 25A до редакции 1.8 и добавлена запись об обновлении требований к авторингу.

Повторная проверка:
- Версии спецификации и руководства — 1.8; handoff ссылается на те же документы и правильную архитектуру.
- Плагин владеет отрисовкой фонов; универсальный snippet отвечает только за стили содержимого; каталог рецептов не является runtime-реестром.
- Языковые и учебные поля остаются условными по применимости; выдумывать IPA, даты, единицы, источники и расчёты запрещено.
- GitHub Actions run [#757](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52150524963) завершился успешно на исходном документальном HEAD `6448057`. После аудиторских исправлений требуется отдельный запуск CI на новом HEAD.
- Ручная проверка рендеринга в Obsidian Desktop/Android не заменяется CI и остаётся незавершённой.

## Результат проверки связи плагина и snippet

Обнаружено дублирование: snippet содержал фоновые CSS-правила для 13 legacy-узоров, тогда как плагин уже поставляет собственный renderer/CSS. Два источника могли конкурировать за `background-image` и использовать разные наборы поверхностей. Дублирующий блок удалён из snippet. Теперь источник фоновой отрисовки один — плагин; snippet изолирован в области оформления содержимого.

## Обязательная проверка после этого изменения

- Установить/включить плагин, выключить snippet: фон legacy-узора и versioned-композиции должен отображаться.
- Включить snippet: фон должен остаться визуально тем же; должны добавиться только стили содержимого `note-design`.
- Проверить Reading View и Live Preview, desktop и Android; проверить переключение Light/Dark, длинную заметку, Callouts, таблицы и изображения.
- CI должен быть запущен для обновлённой ветки. CI не заменяет ручную визуальную приёмку.

---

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

1. CI на последнем commit с изменениями кода `9d29c8383038ce4561fa99f5277bfda13eaa0afd` успешно прошёл: build/tests/lint на Node.js 20 и 22, packaging на Node.js 22.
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


## Deep audit follow-up — 2026-12-27

Полный повторный аудит фонового движка выявил дополнительные ошибки в CSS-поверхностях Reading View, позиционировании радиальных слоёв и нормализации числовых значений. Исправления находятся в отдельной ветке `fix/background-engine-deep-audit`, созданной от проверенной ветки follow-up; PR #4 не изменяется и остаётся Draft.

- Все legacy и новые одиночные узоры явно применяются к `.markdown-preview-view`, а не только к внешнему `.markdown-reading-view`.
- Радиальные слои не получают двойное смещение.
- `null` и boolean больше не преобразуются в числовые настройки.
- Добавлены регрессионные тесты для перечисленных случаев.

Автоматический CI и ручная проверка Obsidian Desktop/Android для новой ветки ещё не завершены.

- Для `radial-gradient` и `radial-light` масштаб меняет радиус свечения, а X/Y — только положение hotspot; размер CSS-изображения остаётся 100%, чтобы параметры не влияли друг на друга.


## Final deep-audit CI result — 2026-12-27

Code commit `e2922d23ac21c0648cdde61fedbc6c5a3e7e6527` passed GitHub Actions run `52141770806`: build, 54/54 tests and lint on Node.js 20 and 22; packaging and ZIP artifact upload on Node.js 22. Manual Obsidian Desktop/Android acceptance is still required.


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


## Hardening branch — second audit update (2026-12-27)

- Work branch: `fix/background-engine-hardening-audit`; stacked Draft PR [#6](https://github.com/saxaravgl-creator/vIbGyOr/pull/6) targets `fix/background-engine-deep-audit` so its diff stays incremental.
- The 13-ID write allowlist has been replaced by the canonical `BACKGROUND_PATTERNS` registry validator; all 46 registered IDs are covered by a looped regression test.
- Legacy `patternScale` migration now rejects null/boolean coercion and uses the same bounded normalization rules as composition layers.
- A second static audit caught and corrected the new test harness initialization order and stale assertion.
- Latest PR head: `32c66b6f7ed9fd97c948d23b23f1e96e4a6341c9`. CI status is not yet available for this head; do not claim a green build until Actions reports it.
- Desktop/Android visual acceptance is still required. Do not merge automatically.


## Final hardening CI result — 2026-12-27

- GitHub Actions [run #702](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52143082162) passed on the hardening branch.
- Node.js 20 and 22: build, 56/56 tests and lint passed.
- Node.js 22: plugin ZIP packaging and artifact upload passed.
- Artifact SHA-256: `07341e8a377df8a6876932b8ea26f1467690561a5a0da4ba6ed3ab42d339e031`.
- Desktop/Android visual acceptance remains a required manual check; do not mark it complete based on CI.


## Final compatibility remediation — 2026-12-27

PR #7: https://github.com/saxaravgl-creator/vIbGyOr/pull/7

- Legacy ThemeModal now clears stale versioned composition metadata when writing a legacy theme.
- Legacy ThemeModal uses the canonical 46-pattern registry rather than a duplicated 12-pattern map.
- Linear gradient X/Y controls are available and wired to renderer-supported position values.
- Legacy single-pattern scale 0.1 is preserved; invalid YAML null/boolean values still normalize safely.
- Five regression tests were added; final code head passed 61/61 tests.
- The original five-pattern SVG adapter remains intentionally for legacy visual fidelity; new versioned compositions use the shared composition renderer.

Read `docs/FINAL_BACKGROUND_ENGINE_REMEDIATION_AUDIT_2026-12-27.md` before further work. Desktop/Android visual acceptance is still required; do not merge based on CI alone.

## Final compatibility remediation CI — 2026-12-27

- Run [#719](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52144789627) passed for head `c1d0f13c6f2f1b455e02c7277319bd91d615bc1d`.
- Node.js 20 and 22 build/tests/lint passed; Node.js 22 package and artifact upload passed.
- Node.js 22 test log: 60 tests, 60 passed, 0 failed.
- Artifact digest: `70766f51ae0f112d36781c491d458aa320c88df0689e01cec1536eba48e4774e`.
- Obsidian Desktop/Android manual visual acceptance is still required.


## Frontmatter cleanup behavior and final CI — 2026-12-27

- Extracted `clearBackgroundCompositionFrontmatter()` and tested that it removes only plugin-owned composition keys while preserving unrelated frontmatter.
- Final code head `fb048d811c89d124db5278612c9434c1e12b97cc` passed run [#731](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52145020085): Node.js 20/22 build, 61/61 tests, lint; Node.js 22 ZIP packaging/upload.
- Artifact digest: `73b8d19d49ba4515e5186061a93c1ab661a77472c4bcd101020c1b43fa3b81e8`.
- Desktop/Android visual acceptance is still required.


## Повторный аудит документации 1.8 — 2026-12-27

Проверены три документа авторинга на HEAD `d5db5e4`, а также соответствующие участки runtime-кода и регрессионных тестов.

- Обнаружено противоречие в `AI_NOTE_AUTHORING_GUIDE.md`: текст создавал впечатление, что `page-pattern` допускает только исходные 13 ID. Фактический код использует единый реестр из 46 ID: `isBackgroundPatternId()`, редактор legacy-тем и тесты записи заметки подтверждают поддержку всех зарегистрированных ID.
- Исправлено: 13 ID теперь описаны как исторический исходный набор; `page-pattern` — совместимый формат хранения, а его текущая валидация/редактор используют все 46 ID из единого реестра. Новые многослойные композиции по-прежнему хранятся отдельно в `vibgyor-background`.
- Подтверждены версии 1.8 спецификации и руководства, корректные разделы 5/6 руководства, действующая граница ответственности плагина и snippet, а также разграничение 46 runtime-ID и 280 дизайн-рецептов каталога.
- Проверка CI на предыдущем HEAD `d5db5e4`: Node.js 20/22 build, tests и lint — PASS; упаковка ZIP и загрузка артефакта на Node.js 22 — PASS. Новый CI после этой правки должен подтвердиться отдельно.
- Ручная проверка в Obsidian Desktop/Android не выполнялась и остаётся обязательной.

---

## Importer implementation — 2026-12-28

Нормативное ТЗ: [BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md](./BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md).

Рабочая ветка: `feat/background-catalog-importer-2026-12-28`, создана от проверенного HEAD `Vlogen` (`8920bf0802045116f8c591ecad53fad4800b95dc`). Не переносить изменения в `main`, не сливать stacked PR и не менять базовую ветку автоматически.

### Разделение библиотек
- Исторические 280 рецептов остаются отдельной библиотекой и не входят в импорт 695.
- Новые 695 — только четыре исходных файла `PALETTE_CATALOG_NEW_PART1_1-174.md`, `PART2_175-348.md`, `PART3_349-522.md`, `PART4_523-695.md`.
- Сводный `docs/PALETTE_CATALOG.md` содержит и 280, и 695, и справочные цветовые системы. Не использовать его как прямой источник runtime-импорта.
- Структурный разбор четырёх исходников на HEAD Vlogen подтвердил 695 рецептов, 2 465 слоёв, 929 pattern, 876 linear-gradient, 660 radial-gradient; 46 pattern IDs зарегистрированы; все значения соответствуют текущей схеме. Это документальная/структурная проверка, не визуальная приёмка.

### Выбранная архитектура импортёра
Markdown → build-time strict parser/validator → generated TypeScript shards → built-in defaults существующего каталога → существующий normalizer → существующий UI и renderer.

Парсер работает только в Node.js во время разработки/CI. Runtime не читает Markdown, не использует сеть, не использует файловую систему для импорта и не добавляет отдельный движок. Цветовые системы содержимого не импортируются. В runtime попадают только ID, имя, категория, базовый HEX, versioned layers и `isBackgroundOnly: true`.

### Порционное внедрение
Обязательные партии: 100 записей; допускается до 200; последняя партия — остаток. Для 695 новых палитр планируется 7 партий: 100 + 100 + 100 + 100 + 100 + 100 + 95. Каждая партия должна иметь отдельный commit, сверку данных и CI. Следующая партия — только после успешной проверки предыдущей. Старые 280 не включать в эти партии.

### Защита данных
Использовать существующий `normalizePaletteCatalogSettings()`, ID и tombstone-механизм. Проверять повторный запуск, отсутствие дублей, сохранение пользовательских/legacy-записей и удалённых пользователем built-in записей. Не выполнять массовую миграцию Frontmatter. Не менять CSS-snippet или renderer без отдельного доказательства необходимости.

### Контрольные точки
- Спецификация импортёра записана в отдельный документ.
- Импортёр должен иметь read-only `--check`, детерминированную генерацию партий и запрет молчаливой перезаписи shard.
- CI: Node 20/22 build/tests/lint, packaging на Node 22.
- Desktop/Android Reading View и Live Preview остаются отдельной ручной приёмкой.

---

## Importer execution completed — 2026-12-28

ТЗ: [BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md](./BACKGROUND_CATALOG_IMPORTER_SPEC_2026-12-28.md).  
Отчёт семи партий: [BACKGROUND_CATALOG_IMPORT_REPORT_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_REPORT_2026-12-28.md).

- Все **695/695** новых палитр включены в generated runtime-каталог.
- 2 465 слоёв: 929 pattern, 876 linear-gradient, 660 radial-gradient.
- Семь последовательных партий: 100 + 100 + 100 + 100 + 100 + 100 + 95.
- Generated shards сверяются с четырьмя исходными Markdown-файлами через read-only `--check`.
- Все 695 композиций проверяются существующим runtime normalizer в тестах.
- Каталог добавлен через defaults существующего каталога и `normalizePaletteCatalogSettings()`.
- Исторические 280 не импортировались и не менялись.
- Renderer, registry, PaletteBrowser UI, styles.css и universal snippet не менялись.
- Автоматический CI проверяет Node 20/22 build/tests/lint и ZIP packaging на Node 22.
- Визуальная приёмка Obsidian Desktop/Android, Reading View/Live Preview остаётся отдельной незавершённой задачей.

Final implementation verification: workflow [#52323635200](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52323635200) passed on Node.js 20/22, including build, tests, lint and ZIP packaging. The branch is not merged; visual acceptance remains pending.



---

## Importer resilience audit 8 — 2026-12-28

- Отчёт: [BACKGROUND_CATALOG_IMPORT_AUDIT_8_2026-12-28.md](./BACKGROUND_CATALOG_IMPORT_AUDIT_8_2026-12-28.md).
- Отдельная ветка: `audit/importer-resilience-8-2026-12-28`; Draft PR #10, не сливать автоматически.
- Генератор сериализует запись эксклюзивным lock-файлом. Второй writer завершается fail-closed.
- Transaction journal v2 хранит SHA-256 staging и backup; rollback сначала проверяет все backup-копии, committed cleanup сначала сверяет все конечные targets.
- Проверяется общий UUID и строгая схема journal; v1 остаётся восстанавливаемым.
- Если transaction artifacts остались без journal, генератор сохраняет их и отказывается продолжать — не удалять резервные данные автоматически.
- 93/93 теста; Node 20/22 build/tests/lint прошли; ZIP packaging/upload на Node 22 прошли.
- CI: [#52336238205](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52336238205). ZIP 84 125 bytes; SHA-256 `c9fa43b35d87a954e82e0504c9e7d91522dcc70a00eb7c83faf046405051403e`.
- Кодовая ветка на checkpoint: 84 ahead / 0 behind `Vlogen`; merge-base `8920bf0802045116f8c591ecad53fad4800b95dc`.
- Не затронуты: `main`, `Vlogen`, 280 старых рецептов, четыре исходных файла 695, renderer, Pattern registry, CSS и UI.
- Остаточные ограничения: не заявляется атомарность трёх файлов одной операцией или power-loss durability. Stale lock и orphaned transaction data требуют ручной проверки.
- Обязательная ручная приёмка Obsidian Desktop/Android, Reading View/Live Preview и производительности остаётся открытой.
