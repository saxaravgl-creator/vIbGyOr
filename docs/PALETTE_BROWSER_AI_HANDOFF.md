# VIBGYOR — AI handoff: расширяемый каталог и многослойный движок фонов

> **Документ обновлён:** 2026-12-27  
> **Ветка документа:** [feat/palette-browser](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/palette-browser)  
> **Актуальная ветка финальных исправлений:** [fix/background-engine-final-hardening](https://github.com/saxaravgl-creator/vIbGyOr/tree/fix/background-engine-final-hardening)  
> **PR финальных исправлений:** [#7 — final background engine hardening](https://github.com/saxaravgl-creator/vIbGyOr/pull/7) — Draft, не слит; основан на ветке PR #6.  
> **Предыдущие этапы:** PR [#3](https://github.com/saxaravgl-creator/vIbGyOr/pull/3), [#4](https://github.com/saxaravgl-creator/vIbGyOr/pull/4), [#5](https://github.com/saxaravgl-creator/vIbGyOr/pull/5), [#6](https://github.com/saxaravgl-creator/vIbGyOr/pull/6). Не считать их автоматически слитыми.  
> **Финальный commit PR #7:** `992033650b3fabda64b26bff873164482eac2ed2`  
> **CI:** [Run #740](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52145177366) — SUCCESS.  
> **ТЗ:** [EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md](./EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md)  
> **Отчёт о реализации:** [BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md](./BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md)  
> **Финальный отчёт исправлений и аудита:** [FINAL_BACKGROUND_ENGINE_REMEDIATION_AUDIT_2026-12-27.md](https://github.com/saxaravgl-creator/vIbGyOr/blob/fix/background-engine-final-hardening/docs/FINAL_BACKGROUND_ENGINE_REMEDIATION_AUDIT_2026-12-27.md)  
> **Состояние проекта:** [CURRENT_PROJECT_STATE.md](./CURRENT_PROJECT_STATE.md)  
> **Каталог рецептов:** [PALETTE_CATALOG.md](./PALETTE_CATALOG.md)  
> **Единый CSS-snippet:** [vibgyor-universal-notes.css](../snippets/vibgyor-universal-notes.css)

## 1. Важное изменение прежних ограничений

Ранний handoff запрещал любые runtime-изменения. Пользователь пересмотрел это правило 2026-12-27 и разрешил минимальные изменения, необходимые для современного расширяемого движка фонов.

Правила работы:
- менять только код фоновой подсистемы и связанные тесты/документацию;
- не затрагивать несвязанные функции VIBGYOR;
- не менять `main` в рамках этой работы;
- не выполнять merge PR без отдельного решения пользователя;
- не считать успешный CI заменой визуальной проверки в Obsidian;
- при продолжении работы использовать ветку `fix/background-engine-final-hardening` как актуальную ветку исправлений, а не создавать параллельную реализацию.

## 2. Продуктовые правила — обязательны

- «Фоны» — единственное место выбора, применения, создания, редактирования и удаления фоновых записей и категорий.
- Категории произвольные: «Молоко», «Космос», «Лес», «Бумага» и т. п.
- Не создавать отдельные верхнеуровневые сущности или кнопки «Темы», «Узоры», «Эффекты».
- VIBGYOR управляет только фоном заметки. Он не задаёт цвета текста, заголовков, ссылок, Callouts, таблиц, границ и прочих компонентов.
- Выбранный фон не должен зависеть от глобального Light/Dark режима Obsidian.
- Не создавать второй пользовательский CSS-snippet. `snippets/vibgyor-universal-notes.css` остаётся единственным.
- Количество слоёв не ограничивается фиксированным числом.
- Сохранять совместимость со старыми заметками, YAML и стабильными ID.
- Не удалять legacy-ветви рендеринга только ради архитектурной унификации, если это меняет вид уже существующих заметок.

## 3. Реестр узоров

Файл `src/backgroundPatterns.ts` — единый источник метаданных паттернов.

- Реестр содержит 46 стабильных ID: 13 legacy + 33 новых.
- Записи содержат имя, семейство, описание и тип renderer.
- Новые варианты используют общий CSS renderer и доступны в существующем редакторе «Фоны».
- В финальной ветке hardening `ThemeModal` переведён с отдельного жёстко заданного списка из 12 узоров на общий `BACKGROUND_PATTERNS`.
- Для UI применяется адаптация семейств реестра к существующим категориям редактора; отдельный параллельный каталог узоров не создавать.
- Пять исходных legacy SVG-ветвей в `main.ts` сохранены намеренно как compatibility adapter. Это не вторая система для новых композиций: они продолжают обрабатываться общим движком.

## 4. Многослойный движок

Файл `src/backgroundComposition.ts` содержит типы, нормализацию/валидацию и общий CSS renderer.

Поддерживаемые типы слоёв:
- `pattern` — зарегистрированный узор;
- `linear-gradient` — линейный градиент;
- `radial-gradient` — радиальный градиент/световое поле.

Слой может хранить:
- `id`;
- `kind`;
- `patternId` для узора;
- `color`;
- `opacity` (0–100);
- `scale`;
- `angle` (0–360);
- `positionX` / `positionY` (0–100);
- `blendMode`;
- `enabled`.

Blend modes ограничены разрешённым набором: `normal`, `multiply`, `screen`, `overlay`, `soft-light`.

Важные детали совместимости, проверенные в PR #7:
- Legacy scale сохраняет допустимый минимум `0.1`; нельзя без миграции повышать его до `0.2`.
- Некорректные YAML-значения `null`, `true`, `false` не должны превращаться в числа; допустимые numeric strings поддерживаются нормализацией.
- Позиция X/Y доступна линейным градиентам так же, как радиальным градиентам и `radial-light`.
- Валидатор принимает только допустимые значения и известные типы/ID; произвольные CSS, JS, HTML и URL не должны попадать в renderer.
- Неизвестная или повреждённая схема не должна молча перезаписываться.
- Количество слоёв не ограничивается фиксированным числом. При большом количестве слоёв интерфейс может предупреждать о нагрузке на мобильных устройствах, но не должен искусственно запрещать добавление.

## 5. UI и применение

В существующем окне «Фоны» предусмотрены:
- добавление слоёв;
- выбор типа слоя/узора;
- изменение цвета, непрозрачности, масштаба, угла, позиции и смешивания;
- включение/выключение;
- перемещение вверх/вниз;
- дублирование/удаление;
- редактирование сохранённой записи.

Карточка preview и применение к заметке должны использовать один renderer из `backgroundComposition.ts`. Не вводить отдельную упрощённую логику предпросмотра.

В PR #7 дополнительно исправлено:
- при переходе из композиционного фона на legacy-тему очищаются оба принадлежащих плагину поля: `vibgyor-background` и `vibgyor-background-only`;
- очистка вынесена в тестируемую функцию `clearBackgroundCompositionFrontmatter(frontmatter)`;
- функция удаляет только эти два поля и сохраняет остальные пользовательские поля frontmatter;
- список узоров в `ThemeModal` берётся из общего реестра, а не из локального списка;
- настройки позиции линейного градиента доступны в интерфейсе.

## 6. Формат frontmatter и legacy-совместимость

Основные поля:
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
- при явной записи композиции legacy `page-pattern` удаляется в соответствии с текущей логикой записи;
- при применении однотонного/legacy-фона очищаются принадлежащие композиции поля;
- очистка композиции удаляет `vibgyor-background` и `vibgyor-background-only`, но не посторонние пользовательские поля;
- неизвестная/повреждённая схема не должна молча затираться;
- сохранять старые допустимые значения масштаба, включая `0.1`.

## 7. Основные файлы реализации

- `src/backgroundPatterns.ts` — единый реестр узоров.
- `src/backgroundComposition.ts` — схема, нормализация, валидация, renderer и чистая функция очистки frontmatter.
- `src/main.ts` — интеграция в lifecycle заметок и сохранённые legacy SVG compatibility branches.
- `src/ThemeModal.ts` — существующий редактор/применение тем и использование общего реестра.
- `src/PaletteBrowserModal.ts` — конструктор в существующем UI.
- `src/paletteCatalog.ts` — запись композиции в frontmatter и каталог.
- `src/settings.ts` — типы записей фоновой композиции.
- `styles.css` — renderer и стили редактора.
- `test/paletteCatalog.test.mjs` — тесты каталога и regression-проверки.
- `docs/EXTENSIBLE_BACKGROUND_ENGINE_SPEC.md` — полное ТЗ.
- `docs/BACKGROUND_ENGINE_IMPLEMENTATION_STATUS.md` — отчёт реализации.
- `docs/FINAL_BACKGROUND_ENGINE_REMEDIATION_AUDIT_2026-12-27.md` — финальный отчёт исправлений и аудита в ветке PR #7.

## 8. Результат последней программной проверки

Последняя версия финальной ветки исправлений:
- branch: `fix/background-engine-final-hardening`;
- PR: [#7](https://github.com/saxaravgl-creator/vIbGyOr/pull/7);
- HEAD: `992033650b3fabda64b26bff873164482eac2ed2`;
- PR #7 остаётся Draft и не слит;
- base PR #7 — ветка `fix/background-engine-hardening-audit` (PR #6);
- `main` не менялся этой работой.

CI [Run #740](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52145177366) завершился SUCCESS:
- Node.js 20: Build, Tests, Lint — PASS;
- Node.js 22: Build, Tests, Lint — PASS;
- ZIP Packaging — PASS;
- Artifact Upload — PASS;
- Node.js 22: 61 тест, 61 pass, 0 fail;
- artifact digest: `e3cecf8d3a9d3a1132d7b4c8aad432b63506beea8a0a5d1b6bbd0e75457e1bce`.

CI подтверждает успешную программную сборку и автоматические проверки на указанном commit. Он не подтверждает визуальную корректность в реальном Obsidian.

## 9. Что ещё НЕ завершено

Обязательная ручная приёмка в Obsidian Desktop и Android не выполнена. Нельзя объявлять движок полностью принятым или готовым к безусловному merge до этой проверки.

Проверить:
1. Reading View и Live Preview.
2. Прокрутку длинных заметок и корректность закрепления/повторения фона.
3. Callouts, таблицы, изображения, списки и вложенные блоки.
4. Переключение глобальной Light/Dark темы Obsidian — фон заметки должен оставаться прежним.
5. Старые заметки с legacy-паттернами и старыми значениями scale.
6. Применение нового фона, редактирование, смену на legacy/однотонный фон, очистку и повторное применение.
7. Поведение на Android, включая производительность при нескольких слоях.

Также до общей интеграции нужно отдельно проверить родительскую цепочку PR #3–#7: PR #7 stacked поверх PR #6; нельзя делать опасный rebase или массовое слияние цепочки без проверки зависимостей и отдельного решения пользователя.

## 10. Как продолжать работу

1. Сначала изучить актуальный diff PR #7 относительно его base, не смешивая новые изменения с ранее существовавшим кодом.
2. При аудите проверить затронутые функции, обратную совместимость YAML/frontmatter, регрессии, тесты, lint, build, packaging и CI.
3. Исправлять подтверждённые проблемы в текущей рабочей ветке, не дублировать уже исправленную функциональность.
4. После изменений повторно выполнить полный релевантный аудит и автоматические проверки.
5. Сохранить PR #7 Draft до ручной приёмки. Не выполнять merge без явного согласия пользователя.
6. Для скачивания проверенной сборки merge не нужен: можно использовать ZIP artifact из успешного GitHub Actions run, если артефакт ещё доступен.

## 11. Источники технических решений

- [MDN — multiple CSS backgrounds](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Backgrounds_and_borders/Using_multiple_backgrounds)
- [MDN — CSS gradients](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Images/Using_gradients)
- [Obsidian CSS snippets](https://help.obsidian.md/snippets)
- [Obsidian CSS variables](https://docs.obsidian.md/Reference/CSS+variables/CSS+variables)
