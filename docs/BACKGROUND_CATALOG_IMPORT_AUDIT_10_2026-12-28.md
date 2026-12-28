# Десятый независимый аудит VIBGYOR Importer — 2026-12-28

## Контрольная точка

- База: `Vlogen`, merge-base `8920bf0802045116f8c591ecad53fad4800b95dc`.
- Рабочая ветка: `audit/importer-total-10-2026-12-28`.
- Draft PR: [#12](https://github.com/saxaravgl-creator/vIbGyOr/pull/12), base `Vlogen`; merge не выполнять автоматически.
- Кодовая основа десятого аудита: `247f2cb4059f35cb316e8ec3d72e4dba3614efe7`.
- Финальная кодовая проверка до временного диагностического шага dependency audit: run [#52353532106](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52353532106).

## Область

Повторно проверены:
- 695 исходных рецептов в четырёх частях: 174/174/174/173;
- 2 465 слоёв;
- существующие проверки Markdown-парсера, схемы, метаданных, generated shards;
- транзакции v1/v2, backup, rollback, recovery, symlink target;
- ошибки до создания журнала транзакции;
- изменение целевых файлов внешним процессом во время подготовки backup;
- границы diff относительно девятого аудита.

## Новый дефект и исправление

### Изменение target во время подготовки транзакции

Ранее target проверялся до копирования backup. Между проверкой и завершением подготовки файл мог измениться или появиться, если его изначально не существовало. Транзакция могла продолжить работу с устаревшим backup или затереть новый внешний файл.

Исправлено:
- после подготовки всех backup выполняется повторная сверка полного набора targets до создания journal;
- существующие targets должны совпадать с содержимым созданных backup;
- target, отсутствовавший при начальной проверке, должен оставаться отсутствующим;
- при несовпадении транзакция завершается до первой замены target;
- временные staging/backup-файлы именно этой ещё не записанной транзакции удаляются при ошибке подготовки;
- при ошибке очистки сообщение явно сообщает, что cleanup не завершён; исходные targets не изменяются.

Добавлены два регрессионных теста:
1. Внешнее изменение существующего target между backup и journal.
2. Появление нового target после того, как он был признан отсутствующим.

Тесты также проверяют сохранение внешних данных и отсутствие оставшихся артефактов текущей неподготовленной транзакции.

## CI и данные

Run [#52353532106](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52353532106):
- Node.js 20: build, tests, lint — success.
- Node.js 22: build, tests, lint — success.
- **102/102 теста**, 0 failures.
- Build-time catalog check: **695 source recipes, 2 465 layers, 695 embedded**.
- Obsidian ZIP собран и загружен: **84 124 bytes**.
- ZIP SHA-256: `6aaa17d2b6e29569843544abc6402c17b2ad2566caa7f39ec86f2f1f48976bc1`.

## Проверка границ изменений

Сравнение десятого аудита с девятым кодовым HEAD показывает изменения только в:
- `scripts/generate-background-catalog.mjs`;
- `test/background-catalog-audit-10.test.mjs`.

Не изменялись четыре исходных Markdown-файла 695 рецептов, библиотека старых 280 фонов, generated-рецепты, renderer, движок, UI каталога и пользовательская архитектура. Ветка `Vlogen` и `main` не изменялись.

## Отдельная проблема безопасности зависимостей

Диагностический запуск `npm audit --json` подтвердил **19 уязвимых dependency records: 15 moderate, 3 high, 1 critical**. Обнаруженные пакеты:

- Moderate: `@humanfs/node`, `@microsoft/eslint-plugin-sdl`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@typescript-eslint/type-utils`, `@typescript-eslint/typescript-estree`, `@typescript-eslint/utils`, `eslint-plugin-json-schema-validator`, `eslint-plugin-n`, `eslint-plugin-obsidianmd`, `minimatch`, `moment`, `obsidian`, `semver`, `typescript-eslint`.
- High: `brace-expansion`, `fast-uri`, `js-yaml`.
- Critical: `cross-spawn` — advisory включает command injection на Windows.

Большая часть цепочки относится к инструментам разработки/линтинга, но `obsidian` также присутствует как прямой dependency. Исправление зависимостей не включено в этот importer patch: автоматическое `npm audit fix --force` может обновить major-версию `eslint-plugin-obsidianmd` и изменить lint/config behavior. Нужен отдельный dependency remediation diff с обновлением lockfile и полной повторной проверкой. Уязвимости **не считаются исправленными**.

## Остаточные ограничения

- Journal v1 не содержит SHA-256 и не позволяет подтвердить подлинность старых backup побайтно.
- Несколько файлов не заменяются одной физически атомарной операцией.
- Полная устойчивость к внезапному отключению питания/отказу накопителя не заявляется без fsync/barrier для файлов и родительского каталога.
- Obsidian Desktop/Android, Reading View/Live Preview на реальных устройствах и performance measurements требуют ручной приёмки.
- Dependency advisories перечислены выше и требуют отдельного исправления.

## Итог

Десятый кодовый аудит импортёра усилил fail-closed поведение при внешнем изменении файлов во время подготовки транзакции. Исправление подтверждено двумя новыми регрессионными тестами; 102/102 теста, Node.js 20/22 build/lint и ZIP packaging прошли.

Это **не** означает, что весь проект полностью готов к эксплуатации: dependency vulnerabilities, ручная приёмка Obsidian и физическая power-loss durability остаются открытыми. Draft PR #12 открыт, merge не выполнялся.
