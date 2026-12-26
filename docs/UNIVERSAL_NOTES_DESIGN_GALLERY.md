---
title: Universal Notes Design — Gallery
cssclasses:
  - note-design
  - nd-editorial
---

# Галерея компонентов

> Тестовая заметка для визуальной проверки сниппета в Obsidian Reading View. Она показывает компоненты и варианты оформления, а не задаёт обязательный шаблон конспекта.

## 1. Типографика

### H3 — Подраздел

#### H4 — Вложенный раздел

##### H5 — Малый заголовок

###### H6 — Минимальный уровень

Обычный абзац с **жирным**, *курсивом*, ~~зачёркиванием~~, ==нативным выделением==, `inline code`, [[внутренней ссылкой]] и [внешней ссылкой](https://obsidian.md).

<span class="nd-lead">Вводный абзац: коротко обозначает тему и помогает читателю понять, о чём раздел.</span>

<span class="nd-eyebrow">МЕТКА РАЗДЕЛА</span>

<span class="nd-caption">Подпись или второстепенное пояснение.</span>

## 2. Inline-компоненты

<span class="nd-chip">Термин</span>
<span class="nd-chip nd-chip--outline">Outlined</span>
<span class="nd-chip nd-chip--square">Square</span>
<span class="nd-chip nd-chip--mono">API</span>

<span class="nd-badge nd-badge--accent">Важно</span>
<span class="nd-badge nd-badge--success">Готово</span>
<span class="nd-badge nd-badge--warning">Проверить</span>
<span class="nd-badge nd-badge--danger">Ошибка</span>

<span class="nd-highlight">Мягкая подсветка</span>
<span class="nd-highlight nd-highlight--soft">Нежный акцент</span>
<span class="nd-highlight nd-highlight--underline">Подсветка-маркер</span>

<span class="nd-underline">Обычное подчёркивание</span>,
<span class="nd-underline nd-underline--double">двойное</span>,
<span class="nd-underline nd-underline--dashed">пунктирное</span>,
<span class="nd-underline nd-underline--wavy">волнистое</span>,
<span class="nd-overline nd-overline--accent">верхняя линия</span>,
<span class="nd-outline">рамка</span>,
<span class="nd-handdrawn">неровная обводка</span>.

<span class="nd-role nd-role--info">Информация</span> ·
<span class="nd-role nd-role--success">Успех</span> ·
<span class="nd-role nd-role--warning">Предупреждение</span> ·
<span class="nd-role nd-role--danger">Ошибка</span> ·
<span class="nd-role nd-role--important">Важно</span> ·
<span class="nd-role nd-role--answer">Ответ</span>

Самопроверка: <span class="nd-blur" tabindex="0">скрытый ответ — наведи или сфокусируй</span>. Для touch-проверки используйте также раскрываемый `details/summary` ниже.

Ruby: <ruby>漢字<rt>かんじ</rt></ruby>.

Клавиши: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>.

## 3. Цитаты

> Обычная цитата. Подходит для дословной выдержки или формулировки автора.
>
> > Вложенная цитата с дополнительным уровнем отступа.

<span class="nd-pull-quote">«Короткая ключевая фраза, которую важно визуально отделить от основного текста».</span>

<span class="nd-attribution">— Автор или источник цитаты</span>

## 4. Смысловые Callouts

> [!note] Примечание
> Дополнительная информация.

> [!info] Информация
> Нейтральное пояснение.

> [!tip] Совет
> Практическая рекомендация.

> [!success] Успех
> Подтверждённый результат.

> [!warning] Предупреждение
> Возможный риск или ограничение.

> [!danger] Опасность
> Критичная ошибка или опасное действие.

> [!question] Вопрос
> Вопрос для самопроверки.

> [!example] Пример
> Конкретный пример применения.

> [!definition] Определение
> Точное значение термина.

> [!key-point] Главное
> Самая важная мысль.

> [!explanation] Объяснение
> Причина или механизм.

> [!source] Источник
> Ссылка или указание происхождения сведений.

> [!exception] Исключение
> Условие, при котором правило не действует.

> [!comparison] Сравнение
> Сопоставление вариантов.

> [!remember] Запомнить
> Факт для повторения.

> [!answer] Ответ
> Краткий ответ на вопрос.

> [!todo] Задача
> Проверка alias и отображения task-callout.

> [!bug] Ошибка
> Проверка error-role.

> [!quote] Цитата
> Проверка quote-role.

## 5. Геометрические Callouts

> [!card] Card
> Мягкая карточная поверхность.

> [!panel] Panel
> Выраженная боковая граница.

> [!phrase] Phrase
> Компактный блок фразы или перевода.

> [!step] Step
> Один шаг инструкции. Для последовательности действий используйте нативный нумерованный список, если отдельная панель не нужна.

> [!bare] Bare
> Минимальная геометрия без плотной заливки.

> [!rail-top] Top rail
> Акцентная верхняя линия.

> [!outline] Outline
> Тонкий контур.

> [!strong-outline] Strong outline
> Усиленный контур.

> [!double] Double
> Двойная рамка.

> [!dashed] Dashed
> Штриховая рамка.

> [!dotted] Dotted
> Точечная рамка.

> [!soft] Soft
> Мягкая поверхность.

> [!split] Split title
> Разделённая область заголовка и содержимого.

> [!compact] Compact
> Компактные отступы.

> [!spacious] Spacious
> Увеличенные отступы.

> [!capsule] Capsule
> Скруглённая форма.

> [!iconless] Iconless
> Без иконки.

> [!nested] Nested
> Ослабленная геометрия для вложенного блока.

## 6. Списки и задачи

- Первый пункт
- Второй пункт
  - Вложенный пункт
  - Ещё один вложенный пункт

1. Первый шаг
2. Второй шаг
3. Третий шаг

- [ ] Незавершённая задача
- [x] Выполненная задача

## 7. Таблицы

| Вариант | Назначение | Статус |
|---|---|---|
| Minimal | Минимум линий | Проверить |
| Striped | Чередование строк | Проверить |
| Academic | Строгая таблица | Проверить |
| Comparison | Сравнение колонок | Проверить |

Для проверки вариантов добавляйте к `cssclasses` заметки один из классов: `nd-table-minimal`, `nd-table-striped`, `nd-table-compact`, `nd-table-academic`, `nd-table-comparison`.

## 8. Код и формулы

Inline-команда: `npm run build`.

```ts
type PaletteRole = "info" | "success" | "warning" | "danger";

function resolveRole(role: PaletteRole): string {
  return role;
}
```

Inline math: $a^2 + b^2 = c^2$.

Block math:

$$
E = mc^2
$$

## 9. Разделители

Обычный Markdown-разделитель:

---

HTML-варианты:

<span class="nd-divider nd-divider--double"></span>
<span class="nd-divider nd-divider--dashed"></span>
<span class="nd-divider nd-divider--dotted"></span>
<span class="nd-divider nd-divider--accent"></span>
<span class="nd-divider nd-divider--short"></span>
<span class="nd-divider" data-label="НОВЫЙ РАЗДЕЛ"></span>

## 10. Скрываемые подробности

<details>
  <summary>Открыть дополнительные сведения</summary>
  <p>Это нативный HTML details/summary. Внутри используйте самодостаточный HTML; Markdown внутри HTML-контейнера может не обрабатываться как обычный Markdown.</p>
</details>

## 11. Медиа и embeds

Ниже — проверочный список. Добавьте в тестовую заметку реальные локальные файлы, чтобы проверить отображение на своём устройстве:

- изображение;
- аудиофайл;
- видео;
- PDF;
- embed другой заметки.


## Проверка состояний и ограничений

Состояния ссылок для ручной проверки: обычная, посещённая, hover, active и keyboard focus. Для visited-состояния откройте ссылку, вернитесь в заметку и проверьте её оформление.

Проверка сворачивания Callout:

> [!definition]- Свернутый блок
> Откройте блок и убедитесь, что содержимое появляется, а заголовок остаётся доступным.

Проверка раскрытия на сенсорном экране:

<details>
  <summary>Нажмите, чтобы открыть подробности</summary>
  <p>Это нативный HTML details/summary; его следует предпочитать hover-only спойлерам.</p>
</details>

**Ограничение:** геометрические типы (`card`, `panel`, `outline` и другие) и смысловые типы (`definition`, `source`, `warning` и другие) используют один атрибут Obsidian `data-callout`. Один Callout не может одновременно иметь оба типа без дополнительного plugin/DOM bridge. Галерея не утверждает обратное.

## 13. Тестовые пресеты

Проверяйте по одному классу за раз:

- `nd-minimal`
- `nd-editorial`
- `nd-academic`
- `nd-soft`
- `nd-technical`
- `nd-notebook`
- `nd-high-contrast`
- `nd-compact`
- `nd-spacious`
- `nd-narrow`
- `nd-wide`
- `nd-full-width`
- `nd-list-compact`
- `nd-list-spacious`
- `nd-list-separated`
- `nd-hr-double`
- `nd-hr-dashed`
- `nd-hr-dotted`
- `nd-hr-accent`
- `nd-hr-short`

## Примечание

Галерея предназначена для ручной проверки в Reading View. Сама по себе она не подтверждает совместимость Android/Desktop. Вкладки и flip cards не входят в CSS-only реализацию.


- 2026-12-26 — v0.4.0: галерея использует цвето-нейтральные fallback сниппета; цвета темы Obsidian не подставляются как палитра.
- 2026-12-26 — v0.3.0: добавлены проверки состояний ссылок, сворачивания Callout и touch-friendly details; зафиксировано ограничение совмещения роли и геометрии.
