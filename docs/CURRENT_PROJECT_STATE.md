# VIBGYOR — актуальное состояние пристройки и правила сохранности

**Проверка:** 2026-12-27  
**Репозиторий:** https://github.com/saxaravgl-creator/vIbGyOr  
**Рабочая ветка:** feat/palette-browser

## 1. Источник истины

- Оригинальный плагин в main — отдельная неизменяемая база. Не изменять и не вливать в неё текущую пристройку без прямого разрешения.
- Текущая работа ведётся только в feat/palette-browser.
- PR #2 остаётся отдельным предложением изменений; эта работа не объединяет PR и не меняет его base.
- Состояние файлов следует проверять по текущему содержимому ветки, а не по историческим SHA из старых handoff-записей.
- Этот документ описывает пристройку и её ограничения, а не объявляет новую версию или релиз плагина.

## 2. Жёсткий запрет на изменение плагина

В этой задаче запрещены любые изменения:
- src/main.ts;
- src/settings.ts;
- src/paletteCatalog.ts;
- src/PaletteBrowserModal.ts;
- styles.css;
- manifest.json, команды, настройки, renderer, обработчики, сборка и тесты.

Разрешённая область: документация, каталог docs/PALETTE_CATALOG.md и существующий единый файл snippets/vibgyor-universal-notes.css. Не создавать второй CSS-snippet. Не менять main, не сливать PR и не переписывать историю.

## 3. Фактический неизменяемый runtime-контракт

Проверенные файлы текущей feature-ветки:
- src/main.ts — blob SHA 97d326369596211e0e836835c3f15dc3f80a271c;
- src/paletteCatalog.ts — blob SHA cb129ca0783bf0b6cf7803edc677ba69b5bb7335;
- styles.css — blob SHA 9c335d9102ee5e5ce6c79066b945c1d7f7b14a9a.

Текущий код использует background-only frontmatter:
- page-color;
- vibgyor-background-only: true;
- необязательные page-pattern и pattern-scale.

Текущие 13 допустимых ID: lined, dotted, grid, cornell, blueprint, woven, hexagonal, cosmos, stars, waves, maze, circuit, checkerboard.

Контейнер получает custom-note-theme, vibgyor-background-only, pattern-{id} и CSS-переменные --note-page-color, --note-pattern-color, --note-pattern-scale; для части старых узоров также --note-grid-color и --dynamic-svg. Этот контракт только читается и документируется — он не расширяется в рамках задачи.

## 4. Каталог и CSS-сниппет

- Каталог содержит 280 дизайн-рецептов: VEL/SIL/BLO/OPU, по 70.
- Все рецепты описывают только фон. Ни цвета текста, ни цвета компонентов в рецепты не входят.
- Количество слоёв свободное.
- Каталог — дизайн-спецификация; не все его 14 геометрических семейств поддерживаются runtime.
- Единый snippet: snippets/vibgyor-universal-notes.css. Он содержит оформление содержимого заметок и дополнительный background-only CSS для текущих 13 runtime-классов.
- Существующие правила в styles.css оставлены без изменений. Сниппет дополняет их; этот факт должен быть прямо указан в handoff, а не скрыт формулировкой «плагин полностью перешёл на CSS-сниппет».

## 5. Визуальная приёмка

Автоматическая проверка формул и CSS не равна визуальной приёмке. Не считать проверенными без запуска Obsidian:
- Desktop и Android;
- Reading View и Live Preview;
- прокрутку длинной заметки;
- взаимодействие с Callouts, таблицами, изображениями и встроенными блоками;
- независимость внешнего вида от Light/Dark на целевых версиях Obsidian.

В документах явно отделять «код/рецепт подготовлен» от «визуально проверено в приложении».

## 6. Изменения в рамках текущего исправления

Изменять только:
- docs/PALETTE_BROWSER_AI_HANDOFF.md;
- docs/CURRENT_PROJECT_STATE.md;
- docs/BACKGROUNDS_CATALOG_SPEC.md;
- docs/UNIVERSAL_NOTES_DESIGN_SPEC.md;
- docs/AI_NOTE_AUTHORING_GUIDE.md;
- docs/PALETTE_CATALOG.md;
- snippets/vibgyor-universal-notes.css.

После обновления сверить diff. Если любой запрещённый файл окажется изменён, не продолжать и не считать задачу завершённой.
