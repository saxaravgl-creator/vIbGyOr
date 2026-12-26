# VIBGYOR — актуальное состояние проекта и правила отката

**Проверено:** 2026-12-27  
**Репозиторий:** https://github.com/saxaravgl-creator/vIbGyOr

## 1. Источник истины

- Оригинальный VIBGYOR: [main](https://github.com/saxaravgl-creator/vIbGyOr/tree/main), commit `d9d968be30c2c74aa08683bb3a7a42b961748487`, версия 1.1.0.
- Резервная копия оригинала: [backup/2026-12-27/main](https://github.com/saxaravgl-creator/vIbGyOr/tree/backup/2026-12-27/main), тот же commit.
- Ветка реализации каталога: [feat/palette-browser](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/palette-browser), HEAD `676360b4333ee848d806226e577a19f10b9be6a6`.
- PR реализации: [#2 — Add categorized background catalog and independent note snippet](https://github.com/saxaravgl-creator/vIbGyOr/pull/2). PR открыт, Draft, не объединён; base — `main`, head — `feat/palette-browser`.
- [feat/background-catalog-clean-rebuild](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/background-catalog-clean-rebuild) на момент проверки указывает на исходный commit `d9d968b`. Это чистая заготовка от main, а НЕ ветка с готовой пристройкой.
- [feat/background-catalog-with-independent-snippet](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/background-catalog-with-independent-snippet) — отдельная ветка; не считать её автоматически актуальной или частью PR #2.
- [feat/note-css-bridge](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/note-css-bridge) — прежняя реализация Bridge; не переносить её в текущую архитектуру.

## 2. Независимый CSS-snippet

CSS-snippet существует отдельно от runtime плагина:
- [CSS v0.4.0](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/snippets/vibgyor-universal-notes.css)
- [Руководство](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/docs/UNIVERSAL_NOTES_DESIGN_SNIPPET.md)
- [Галерея](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/docs/UNIVERSAL_NOTES_DESIGN_GALLERY.md)
- [Ветка snippet](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/universal-note-design-snippet), HEAD на момент проверки: `c1d09a73df2338f7749b988dece5e538e98331df`.

Не утверждать, что snippet включён в PR #2 или в ветку `feat/palette-browser`, пока это не подтверждено фактическим деревом соответствующей ветки.

## 3. Архитектурные границы

- VIBGYOR «Фоны» управляет только фоном заметки.
- Каталог предоставляет категории и фоновые записи; пользователь может добавлять и удалять категории/фоны.
- Выбор фоновой записи не должен менять legacy-цвета текста, ссылок, акцентов и компонентов.
- Универсальный CSS-snippet — отдельный необязательный файл для оформления содержимого заметок. Он не получает палитру от VIBGYOR и не является адаптером.
- Не возвращать семицветный `vibgyor_note` bridge, DOM bridge, обязательные семь цветовых полей или отдельный плагин-адаптер.
- Старые функции VIBGYOR должны оставаться совместимыми. Любые изменения legacy-файлов обосновывать отдельным минимальным diff.

## 4. Автоматическая проверка

Для HEAD `676360b4333ee848d806226e577a19f10b9be6a6`:
- [GitHub Actions run 52008564310](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52008564310) — success.
- Node.js 20 и 22: `npm ci`, build, tests и lint завершились успешно.
- Упаковка install bundle и загрузка artifact выполнены в job Node.js 22.
- Это подтверждает CI, но НЕ ручную работу интерфейса в Obsidian.

**Не подтверждено:** реальная установка и проверка на Obsidian Android/Desktop, Reading View и Live Preview; визуальная проверка добавления/удаления категорий и фонов, применения фона и сохранности legacy-функций.

## 5. Резервирование и откат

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

## 6. Следующий безопасный шаг

Сначала сверить diff `feat/palette-browser` относительно `main` и проверить, что изменения ограничены каталогом, его изолированным подключением и необходимыми стилями/настройками. Отдельно сверить содержимое snippet-ветки. Не переносить код из `feat/note-css-bridge`. После аудита можно решать, продолжать ли PR #2 или переносить только проверенную пристройку в чистую ветку.

---
Этот документ отражает фактические ссылки и состояние на дату проверки. Перед дальнейшей работой заново проверить HEAD, PR и Actions: сведения о ветках и CI могут измениться.
