# VIBGYOR — актуальное состояние проекта

**Актуализация:** 2026-12-28  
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

## 5.1 Отдельная библиотека из 695 новых фоновых рецептов — источник данных

Для дальнейшей работы с новыми фонами использовать **четыре исходных файла каталога** в корне репозитория `saxaravgl-creator/vIbGyOr`, ветка `Vlogen`. Это четыре части одной библиотеки, охватывающие рецепты № 1–695:

1. [PALETTE_CATALOG_NEW_PART1_1-174.md — рецепты 1–174](https://github.com/saxaravgl-creator/vIbGyOr/blob/Vlogen/PALETTE_CATALOG_NEW_PART1_1-174.md)
2. [PALETTE_CATALOG_NEW_PART2_175-348.md — рецепты 175–348](https://github.com/saxaravgl-creator/vIbGyOr/blob/Vlogen/PALETTE_CATALOG_NEW_PART2_175-348.md)
3. [PALETTE_CATALOG_NEW_PART3_349-522.md — рецепты 349–522](https://github.com/saxaravgl-creator/vIbGyOr/blob/Vlogen/PALETTE_CATALOG_NEW_PART3_349-522.md)
4. [PALETTE_CATALOG_NEW_PART4_523-695.md — рецепты 523–695](https://github.com/saxaravgl-creator/vIbGyOr/blob/Vlogen/PALETTE_CATALOG_NEW_PART4_523-695.md)

**Как использовать эти источники:**
- Это четыре части именно библиотеки из 695 новых фоновых рецептов; читать их как единый набор, учитывая диапазон номеров каждой части.
- Ветка расположения файлов — `Vlogen`; все четыре файла находятся в корне репозитория, не в `docs/`.
- Не подменять эти файлы старым сводным каталогом из 695 фонов и не редактировать старый файл в рамках работы с четырьмя частями.
- Для требований к обработке палитр/фонов использовать отдельную спецификацию [BACKGROUND_AWARE_COLOR_SYSTEM_SPEC.md](https://github.com/saxaravgl-creator/vIbGyOr/blob/docs/background-aware-color-system-spec/docs/BACKGROUND_AWARE_COLOR_SYSTEM_SPEC.md), ветка `docs/background-aware-color-system-spec`.
- Для архитектуры плагина и проверки реально поддерживаемых движком возможностей использовать [PALETTE_BROWSER_AI_HANDOFF.md](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/palette-browser/docs/PALETTE_BROWSER_AI_HANDOFF.md), ветка `feat/palette-browser`.
- Не считать наличие рецепта доказательством его визуальной приёмки или наличия в runtime: при реализации соблюдать ограничения renderer, зафиксированные в handoff и технической спецификации.

## 6. Проверки и ограничения

- Сборка TypeScript/production build ранее прошла для нового движка; автоматические тесты выявили и помогли исправить несовпадение старых статических ожиданий с registry-driven UI.
- GitHub Actions для последнего commit с изменениями кода `9d29c8383038ce4561fa99f5277bfda13eaa0afd`: build, tests и lint прошли на Node.js 20 и 22; packaging install bundle прошёл на Node.js 22.
- Обязательна отдельная ручная визуальная проверка Obsidian Desktop и Android: Reading View, Live Preview, прокрутка, длинные заметки, Callouts/таблицы/изображения, Light/Dark.
- До ручной проверки не объявлять визуальную приёмку завершённой.
- Не создавать второй CSS-snippet; `snippets/vibgyor-universal-notes.css` не менялся в рамках движка.
