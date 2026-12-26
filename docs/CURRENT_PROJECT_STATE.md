# VIBGYOR — актуальное состояние проекта и правила отката

**Проверено:** 2026-12-27  
**Репозиторий:** https://github.com/saxaravgl-creator/vIbGyOr

## 1. Источник истины

- Оригинальный VIBGYOR: [main](https://github.com/saxaravgl-creator/vIbGyOr/tree/main), commit `d9d968be30c2c74aa08683bb3a7a42b961748487`, версия 1.1.0. Эта ветка не изменялась.
- Резервная копия оригинала: [backup/2026-12-27/main](https://github.com/saxaravgl-creator/vIbGyOr/tree/backup/2026-12-27/main), тот же commit.
- Ветка реализации каталога: [feat/palette-browser](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/palette-browser). Проверенный кодовый baseline: `676360b4333ee848d806226e577a19f10b9be6a6`; последующие коммиты обновляли документацию.
- Аудит документации начат от HEAD `01c6bdc30baa4fbf9b379986a18eb226113f4e14`. После него сделаны отдельные docs-коммиты: `3c5d493` (этот файл и состояние), `4b10db3` (handoff), `caa707b` (каталог палитр), `185a06f` (README), `0a701cc` (ТЗ фонов). Все изменения — только в `feat/palette-browser`; `main` не затронута.
- PR реализации: [#2 — Add categorized background catalog and independent note snippet](https://github.com/saxaravgl-creator/vIbGyOr/pull/2). На дату аудита PR открыт, Draft, не объединён; base — `main`, head — `feat/palette-browser`.
- [feat/background-catalog-clean-rebuild](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/background-catalog-clean-rebuild) — чистая заготовка от main, не готовая реализация.
- [feat/background-catalog-with-independent-snippet](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/background-catalog-with-independent-snippet) — отдельная ветка; не считать автоматически актуальной.
- [feat/note-css-bridge](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/note-css-bridge) — прежняя реализация Bridge; не переносить её в текущую архитектуру.

## 2. CSS-snippet: фактическое размещение

На момент аудита файл `snippets/vibgyor-universal-notes.css` присутствует **и в `feat/palette-browser`, и в `feat/universal-note-design-snippet`**. Он также присутствует среди файлов PR #2. Поэтому прежнее утверждение, что snippet отсутствует в ветке каталога и не входит в PR #2, было неверным.

- CSS в ветке каталога: [snippets/vibgyor-universal-notes.css](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/palette-browser/snippets/vibgyor-universal-notes.css).
- Отдельная ветка snippet: [feat/universal-note-design-snippet](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/universal-note-design-snippet).
- CSS v0.4.0 в отдельной ветке: [файл](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/snippets/vibgyor-universal-notes.css).
- [Руководство](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/docs/UNIVERSAL_NOTES_DESIGN_SNIPPET.md) и [галерея](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/docs/UNIVERSAL_NOTES_DESIGN_GALLERY.md) находятся в отдельной ветке; их наличие в PR #2 не подтверждено.

Snippet остаётся отдельным CSS-файлом, а не частью runtime-логики плагина. Текущий workflow упаковки создаёт ZIP из `main.js`, `manifest.json`, `styles.css` и `README.md`; отдельный файл `snippets/vibgyor-universal-notes.css` в этот ZIP не копируется. Для ручной установки snippet его нужно отдельно поместить в vault Obsidian.

## 3. Архитектурные границы

- VIBGYOR «Фоны» управляет только фоном заметки.
- Каталог предоставляет категории и фоновые записи; пользователь может добавлять и удалять категории/фоны.
- Выбор фоновой записи не должен менять legacy-цвета текста, ссылок, акцентов и компонентов.
- Универсальный CSS-snippet — отдельный необязательный файл для оформления содержимого заметок. Он не получает палитру от VIBGYOR и не является адаптером.
- Не возвращать семицветный `vibgyor_note` bridge, DOM bridge, обязательные семь цветовых полей или отдельный плагин-адаптер.
- Старые функции VIBGYOR должны оставаться совместимыми. Любые изменения legacy-файлов обосновывать отдельным минимальным diff.

## 4. Проверка кода и отмеченные изменения legacy-поведения

В PR затронуты не только новые файлы каталога: diff также меняет `src/main.ts`, `src/settings.ts`, `src/ThemeModal.ts` и `styles.css`. Это нужно учитывать при проверке совместимости.

В `src/main.ts` зафиксированы два изменения существующего поведения, которые требуют целевой регрессионной проверки:
1. Обработчик `metadataCache.on('changed')` теперь вызывает `applyThemeToLeaf(file)` для любого переданного файла, а не только когда изменённый файл является активной заметкой. Нужно проверить обновление нескольких открытых заметок и отсутствие лишних побочных эффектов.
2. Значение `pattern-scale` теперь разбирается строже и ограничивается диапазоном `0.1–5`; ранее принимался числовой разбор без такого ограничения. Нужно проверить старые заметки с нестандартными значениями и убедиться, что визуальный масштаб не ломается.

Это **не объявленные дефекты**, а изменения legacy-поведения, которые пока не подтверждены ручной регрессией. Не откатывать и не менять их без отдельной проверки и решения.

## 5. Автоматическая проверка

- Кодовый baseline `676360b4333ee848d806226e577a19f10b9be6a6`: [Actions run 52008564310](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52008564310) — success.
- Документационный HEAD до текущей правки `01c6bdc30baa4fbf9b379986a18eb226113f4e14`: [Actions run 52009106604](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52009106604) — success.
- CI выполняет Node.js 20 и 22: `npm ci`, build, tests и lint; на Node.js 22 собирается install ZIP и загружается artifact.
- Успешный CI подтверждает автоматические проверки, но НЕ ручную работу интерфейса в Obsidian.

**Не подтверждено:** реальная установка и проверка на Obsidian Android/Desktop, Reading View и Live Preview; визуальная проверка добавления/удаления категорий и фонов, предпросмотра, применения фона и сохранности legacy-функций. Отдельно не закрыты два legacy-регрессионных пункта из раздела 4.

## 6. Резервирование и откат

Существующие резервные ветки:
- [backup/2026-12-27/main](https://github.com/saxaravgl-creator/vIbGyOr/tree/backup/2026-12-27/main)
- [backup/2026-12-27/feat-palette-browser](https://github.com/saxaravgl-creator/vIbGyOr/tree/backup/2026-12-27/feat-palette-browser)
- [backup/2026-12-27/feat-universal-note-design-snippet](https://github.com/saxaravgl-creator/vIbGyOr/tree/backup/2026-12-27/feat-universal-note-design-snippet)
- [backup/2026-12-27/feat-note-css-bridge](https://github.com/saxaravgl-creator/vIbGyOr/tree/backup/2026-12-27/feat-note-css-bridge)

Правила:
1. Не force-push и не переписывать историю защищаемых веток.
2. Перед каждой серией изменений фиксировать HEAD и создавать backup-ref/тег.
3. Работать в feature-ветке; `main` не менять без прямого разрешения.
4. Не объединять PR #2 без явного одобрения пользователя и успешной ручной приёмки.
5. Если PR уже объединён, откат делать отдельным revert-коммитом/PR, а не переписыванием истории.
6. Сохранять ZIP сборок вместе с SHA commit, из которого они собраны.

---
Перед дальнейшей работой заново проверить HEAD, PR и Actions: сведения о ветках и CI могут измениться.


## Интеграционная ветка

Создана отдельная ветка `integration/vibgyor-complete` на основе `feat/palette-browser`. В неё включены CSS-snippet, руководство и галерея из `feat/universal-note-design-snippet`. Исходная реализация каталога и актуальные версии `AI_NOTE_AUTHORING_GUIDE.md` и `UNIVERSAL_NOTES_DESIGN_SPEC.md` сохранены из `feat/palette-browser`; более старая версия кода из snippet-ветки поверх них не переносилась. `main` не изменялась. Интеграционная ветка предназначена для дальнейшей общей проверки и подготовки единого ZIP.
