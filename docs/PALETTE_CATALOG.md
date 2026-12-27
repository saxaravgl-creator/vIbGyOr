# PALETTE_CATALOG.md — каталог фоновых палитр VIBGYOR

> **Версия:** 3.0 · 2026-12-27  
> **Статус:** 280 дизайн-рецептов; реальный рендер в Obsidian ещё требует приёмки.  
> **Назначение:** единый каталог фоновых композиций VIBGYOR.  
> **Область:** только фон заметки. Цвета текста, заголовков, ссылок, Callouts, границ и прочих компонентов здесь не задаются.

## 1. Направления

| ID | Направление | Характер |
|---|---|---|
| VEL | **Velvet — Бархат** | винные, ягодные, сливовые, древесные и глубокие розовые оттенки |
| SIL | **Silk — Шёлк** | молочные, жемчужные, льняные, пудровые и светлые нейтрали |
| BLO | **Bloom — Цветение** | цветочные, персиковые, коралловые, сиреневые и природные тона |
| OPU | **Opulence — Роскошь** | изумрудные, сапфировые, бирюзовые, пурпурные, рубиновые и бронзовые тона |

Каждое направление содержит 70 самостоятельных рецептов. Категории — только группировка фоновых записей внутри существующего каталога «Фоны». Не создавать отдельные сущности или кнопки «Темы» и «Узоры».

## 2. Модель композиции — без фиксированного количества слоёв

У фоновой композиции **нет обязательного или максимального количества слоёв/эффектов**. Не вводить лимиты «4 слоя», требования «ровно 5 слоёв» или правило «обычно 1–2 слоя». Эти числа не являются архитектурным ограничением.

Композиция может содержать базовую поверхность, несколько градиентов, световые поля, один или несколько паттернов, орнаменты, микрофактуру и другие совместимые эффекты. Это примеры, а не обязательный список. Конкретный рецепт включает только то, что необходимо его визуальной задаче. Эффекты независимы: их можно добавлять, отключать, удалять и комбинировать. Неиспользуемые эффекты не имитируются пустыми слоями.

## 3. Критерии качества

**Цвет:** использовать продуманную цветовую гармонию; различать не только оттенок, но и светлоту, насыщенность, температуру и распределение тонов. Аналоговые сочетания подходят для цельных спокойных композиций; комплементарные и split-complementary акценты использовать дозированно. Доминирующий тон не должен теряться среди акцентов.

**Свет:** варьировать направление, размер, положение и интенсивность свечения. Использовать боковое, диагональное, нижнее, орбитальное и двухполюсное освещение. Избегать одинакового центрального свечения в каждой записи и резких переходов.

**Узоры:** разнообразить геометрию, ритм, масштаб, плотность и расположение. Паттерн поддерживает фон, а не становится главным содержанием. Не допускать муара, чрезмерно частых линий, ряби и конкурирующих рисунков.

**Фактура:** необязательна. Добавлять её только если она улучшает ощущение поверхности; не добавлять декоративный шум по инерции.

**Мобильность:** узор должен оставаться спокойным на узком экране, не создавать мелкую сетку и не зависеть от ширины текста. Проверять Desktop и Android, Reading View и Live Preview.

**Граница:** никакой рецепт не меняет цвет текста, заголовков, ссылок, Callouts, границ или других компонентов заметки.

## 4. Формат и техническая нотация

Каждая запись задаёт базовый HEX, дополнительные цвета, градиент, световую геометрию, паттерн и его параметры, а также фактуру/дополнительные эффекты, если они нужны. Цвета в CSS-формулах ниже конкретные RGBA, а не псевдопеременные. Формулы — проектные рецепты, не утверждение, что runtime API уже реализован. Верхний фон в CSS-списке указывается первым; цвет фона остаётся нижней основой. Значения background-size и background-position должны соответствовать своим background-image.

## 5. Библиотека конструкций

Используются разные семейства: точки, смещённые точки, полутон, кольца, координатная и изометрическая сетки, диагонали, шевроны, шахматная геометрия, соты, волны, топографические контуры, радиальные лучи и переплетения. Список открыт для расширения.

## 6. Исследовательские основания

- MDN — множественные фоновые изображения, порядок наложения и CSS-градиенты: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Backgrounds_and_borders/Using_multiple_backgrounds и https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Images/Using_gradients
- Adobe — цветовые гармонии, роль оттенка, насыщенности и светлоты: https://www.adobe.com/uk/creativecloud/design/discover/analogous-colours.html и https://www.adobe.com/uk/creativecloud/design/discover/color-wheel.html
- University of Kentucky — паттерн не должен доминировать; цвет и контраст текстуры согласуются с основой: https://brand.uky.edu/sites/default/files/2025-04/uky-006-guidelines-new-april-8.pdf
- Clay — сдержанное применение фоновых текстур, масштаба и контраста: https://clay.global/blog/web-design-guide/website-texture и https://clay.global/blog/web-design-guide/website-design-background
- Источники задают принципы, но не заменяют визуальную проверку конкретных рецептов в Obsidian.

## 7. Полный каталог — 280 композиций


## Velvet — Бархат — 70 композиций

### VEL-001 · Гранатовый шёлк — тихий
- **Основа:** #3B181E.
- **Поддерживающие цвета:** #582D3B, #773E38; световой акцент #864C50; цвет узора #241019.
- **Градиент:** linear-gradient(118deg, rgba(88, 45, 59, 0.28) 0%, rgba(119, 62, 56, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(134, 76, 80, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(36, 16, 25, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(0deg, rgba(100, 65, 64, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-002 · Гранатовый шёлк — дымчатый
- **Основа:** #3E191F.
- **Поддерживающие цвета:** #5B2F2F, #7A3957; световой акцент #89524D; цвет узора #271214.
- **Градиент:** linear-gradient(205deg, rgba(91, 47, 47, 0.19) 0%, rgba(122, 57, 87, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(137, 82, 77, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(39, 18, 20, 0.075) 25%, transparent 0 50%, rgba(39, 18, 20, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(46deg, rgba(103, 67, 66, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-003 · Гранатовый шёлк — сатиновый
- **Основа:** #411B21.
- **Поддерживающие цвета:** #5E313F, #7D413B; световой акцент #8C5D4F; цвет узора #2A1913.
- **Градиент:** linear-gradient(148deg, rgba(94, 49, 63, 0.22) 0%, rgba(125, 65, 59, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(140, 93, 79, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(42, 25, 19, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(92deg, rgba(106, 69, 68, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-004 · Гранатовый шёлк — глубокий
- **Основа:** #441C23.
- **Поддерживающие цвета:** #613232, #803C5C; световой акцент #8F6951; цвет узора #2D141B.
- **Градиент:** linear-gradient(318deg, rgba(97, 50, 50, 0.26) 0%, rgba(128, 60, 92, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(143, 105, 81, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(45, 20, 27, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(138deg, rgba(109, 71, 69, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-005 · Гранатовый шёлк — сумеречный
- **Основа:** #481D24.
- **Поддерживающие цвета:** #643443, #83453E; световой акцент #927452; цвет узора #311816.
- **Градиент:** linear-gradient(28deg, rgba(100, 52, 67, 0.24) 0%, rgba(131, 69, 62, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(146, 116, 82, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(49, 24, 22, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(49, 24, 22, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(4deg, rgba(111, 73, 71, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-006 · Чёрная вишня — тихий
- **Основа:** #32121B.
- **Поддерживающие цвета:** #522539, #712E30; световой акцент #83404E; цвет узора #1D0B0B.
- **Градиент:** linear-gradient(118deg, rgba(82, 37, 57, 0.28) 0%, rgba(113, 46, 48, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(131, 64, 78, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(29, 11, 11, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-007 · Чёрная вишня — дымчатый
- **Основа:** #35131D.
- **Поддерживающие цвета:** #55262C, #742F59; световой акцент #864245; цвет узора #1E0C15.
- **Градиент:** linear-gradient(205deg, rgba(85, 38, 44, 0.19) 0%, rgba(116, 47, 89, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(134, 66, 69, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(30, 12, 21, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(30, 12, 21, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(30, 12, 21, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(131deg, rgba(98, 55, 60, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-008 · Чёрная вишня — сатиновый
- **Основа:** #39141F.
- **Поддерживающие цвета:** #58283D, #773133; световой акцент #894A43; цвет узора #210D10.
- **Градиент:** linear-gradient(148deg, rgba(88, 40, 61, 0.22) 0%, rgba(119, 49, 51, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(137, 74, 67, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(33, 13, 16, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-009 · Чёрная вишня — глубокий
- **Основа:** #3C1521.
- **Поддерживающие цвета:** #5B2930, #7B325E; световой акцент #8C5745; цвет узора #24130E.
- **Градиент:** linear-gradient(318deg, rgba(91, 41, 48, 0.26) 0%, rgba(123, 50, 94, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(140, 87, 69, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(36, 19, 14, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(43deg, rgba(104, 59, 63, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-010 · Чёрная вишня — сумеречный
- **Основа:** #3F1623.
- **Поддерживающие цвета:** #5E2A42, #7E3336; световой акцент #8F6346; цвет узора #280F18.
- **Градиент:** linear-gradient(28deg, rgba(94, 42, 66, 0.24) 0%, rgba(126, 51, 54, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(143, 99, 70, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(40, 15, 24, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(40, 15, 24, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-011 · Сливовый дым — тихий
- **Основа:** #38233F.
- **Поддерживающие цвета:** #4E3D58, #744A72; световой акцент #7C6180; цвет узора #261A2A.
- **Градиент:** linear-gradient(118deg, rgba(78, 61, 88, 0.28) 0%, rgba(116, 74, 114, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(124, 97, 128, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(38, 26, 42, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-012 · Сливовый дым — дымчатый
- **Основа:** #3B2542.
- **Поддерживающие цвета:** #593F5B, #604C77; световой акцент #836383; цвет узора #2D1B2A.
- **Градиент:** linear-gradient(205deg, rgba(89, 63, 91, 0.19) 0%, rgba(96, 76, 119, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(131, 99, 131, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(45, 27, 42, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(36deg, rgba(99, 85, 99, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-013 · Сливовый дым — сатиновый
- **Основа:** #3E2745.
- **Поддерживающие цвета:** #52415D, #794E78; световой акцент #866580; цвет узора #281D2F.
- **Градиент:** linear-gradient(148deg, rgba(82, 65, 93, 0.22) 0%, rgba(121, 78, 120, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(134, 101, 128, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(40, 29, 47, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(40, 29, 47, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-014 · Сливовый дым — глубокий
- **Основа:** #402847.
- **Поддерживающие цвета:** #5E4360, #644F7C; световой акцент #88677E; цвет узора #321F32.
- **Градиент:** linear-gradient(318deg, rgba(94, 67, 96, 0.26) 0%, rgba(100, 79, 124, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(136, 103, 126, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(50, 31, 50, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(128deg, rgba(104, 89, 104, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-015 · Сливовый дым — сумеречный
- **Основа:** #432A4A.
- **Поддерживающие цвета:** #574563, #7F517D; световой акцент #8B697B; цвет узора #35212E.
- **Градиент:** linear-gradient(28deg, rgba(87, 69, 99, 0.24) 0%, rgba(127, 81, 125, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(139, 105, 123, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(53, 33, 46, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-016 · Малиновый бархат — тихий
- **Основа:** #4A1D2F.
- **Поддерживающие цвета:** #673350, #863C46; световой акцент #965165; цвет узора #33162A.
- **Градиент:** linear-gradient(118deg, rgba(103, 51, 80, 0.28) 0%, rgba(134, 60, 70, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(150, 81, 101, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(51, 22, 42, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-017 · Малиновый бархат — дымчатый
- **Основа:** #4D1E31.
- **Поддерживающие цвета:** #6A3441, #8A3E73; световой акцент #99525D; цвет узора #361721.
- **Градиент:** linear-gradient(205deg, rgba(106, 52, 65, 0.19) 0%, rgba(138, 62, 115, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(153, 82, 93, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(54, 23, 33, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(121deg, rgba(117, 72, 81, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-018 · Малиновый бархат — сатиновый
- **Основа:** #511F33.
- **Поддерживающие цвета:** #6D3654, #8D3F4A; световой акцент #9C5454; цвет узора #391A18.
- **Градиент:** linear-gradient(148deg, rgba(109, 54, 84, 0.22) 0%, rgba(141, 63, 74, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(156, 84, 84, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(57, 26, 24, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(57, 26, 24, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-019 · Малиновый бархат — глубокий
- **Основа:** #542135.
- **Поддерживающие цвета:** #703745, #904178; световой акцент #9F6056; цвет узора #3C1A2B.
- **Градиент:** linear-gradient(318deg, rgba(112, 55, 69, 0.26) 0%, rgba(144, 65, 120, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(159, 96, 86, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(60, 26, 43, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(60, 26, 43, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(33deg, rgba(123, 75, 85, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-020 · Малиновый бархат — сумеречный
- **Основа:** #572237.
- **Поддерживающие цвета:** #733959, #93424D; световой акцент #A26E57; цвет узора #401B20.
- **Градиент:** linear-gradient(28deg, rgba(115, 57, 89, 0.24) 0%, rgba(147, 66, 77, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(162, 110, 87, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(64, 27, 32, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(64, 27, 32, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-021 · Каштановая роза — тихий
- **Основа:** #482924.
- **Поддерживающие цвета:** #633C3D, #805E48; световой акцент #8D695E; цвет узора #32251B.
- **Градиент:** linear-gradient(118deg, rgba(99, 60, 61, 0.28) 0%, rgba(128, 94, 72, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(141, 105, 94, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(50, 37, 27, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(50, 37, 27, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(160deg, rgba(108, 90, 82, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-022 · Каштановая роза — дымчатый
- **Основа:** #4C2A25.
- **Поддерживающие цвета:** #664A3E, #834A53; световой акцент #907360; цвет узора #351D1F.
- **Градиент:** linear-gradient(205deg, rgba(102, 74, 62, 0.19) 0%, rgba(131, 74, 83, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(144, 115, 96, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(53, 29, 31, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(26deg, rgba(111, 93, 84, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-023 · Каштановая роза — сатиновый
- **Основа:** #4F2C27.
- **Поддерживающие цвета:** #684041, #86634B; световой акцент #937C62; цвет узора #38251E.
- **Градиент:** linear-gradient(148deg, rgba(104, 64, 65, 0.22) 0%, rgba(134, 99, 75, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(147, 124, 98, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(56, 37, 30, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(72deg, rgba(113, 95, 86, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-024 · Каштановая роза — глубокий
- **Основа:** #522E28.
- **Поддерживающие цвета:** #6B4E42, #894D57; световой акцент #968664; цвет узора #3B3120.
- **Градиент:** linear-gradient(318deg, rgba(107, 78, 66, 0.26) 0%, rgba(137, 77, 87, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(150, 134, 100, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(59, 49, 32, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(118deg, rgba(116, 97, 88, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-025 · Каштановая роза — сумеречный
- **Основа:** #552F2A.
- **Поддерживающие цвета:** #6E4344, #8C674F; световой акцент #989066; цвет узора #3E2422.
- **Градиент:** linear-gradient(28deg, rgba(110, 67, 68, 0.24) 0%, rgba(140, 103, 79, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(152, 144, 102, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(62, 36, 34, 0.075) 25%, transparent 0 50%, rgba(62, 36, 34, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(164deg, rgba(119, 99, 89, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-026 · Инжир и какао — тихий
- **Основа:** #3A261E.
- **Поддерживающие цвета:** #553B36, #715D42; световой акцент #7F6858; цвет узора #251915.
- **Градиент:** linear-gradient(118deg, rgba(85, 59, 54, 0.28) 0%, rgba(113, 93, 66, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(127, 104, 88, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(37, 25, 21, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(37, 25, 21, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-027 · Инжир и какао — дымчатый
- **Основа:** #3D281F.
- **Поддерживающие цвета:** #574738, #744444; световой акцент #82705A; цвет узора #272216.
- **Градиент:** linear-gradient(205deg, rgba(87, 71, 56, 0.19) 0%, rgba(116, 68, 68, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(130, 112, 90, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(39, 34, 22, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(39, 34, 22, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(111deg, rgba(97, 87, 77, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-028 · Инжир и какао — сатиновый
- **Основа:** #402A21.
- **Поддерживающие цвета:** #5A3F3A, #776246; световой акцент #84785C; цвет узора #2A1A18.
- **Градиент:** linear-gradient(148deg, rgba(90, 63, 58, 0.22) 0%, rgba(119, 98, 70, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(132, 120, 92, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(42, 26, 24, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(42, 26, 24, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-029 · Инжир и какао — глубокий
- **Основа:** #432C23.
- **Поддерживающие цвета:** #5D4B3B, #7A4848; световой акцент #87815E; цвет узора #2D231A.
- **Градиент:** linear-gradient(318deg, rgba(93, 75, 59, 0.26) 0%, rgba(122, 72, 72, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(135, 129, 94, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(45, 35, 26, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(23deg, rgba(103, 92, 81, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-030 · Инжир и какао — сумеречный
- **Основа:** #462E24.
- **Поддерживающие цвета:** #60423D, #7D6649; световой акцент #8A8A60; цвет узора #302D1B.
- **Градиент:** linear-gradient(28deg, rgba(96, 66, 61, 0.24) 0%, rgba(125, 102, 73, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(138, 138, 96, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(48, 45, 27, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(48, 45, 27, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(48, 45, 27, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-031 · Бордовый аметист — тихий
- **Основа:** #3E1F35.
- **Поддерживающие цвета:** #593754, #764259; световой акцент #845873; цвет узора #281628.
- **Градиент:** linear-gradient(118deg, rgba(89, 55, 84, 0.28) 0%, rgba(118, 66, 89, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(132, 88, 115, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(40, 22, 40, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-032 · Бордовый аметист — дымчатый
- **Основа:** #412037.
- **Поддерживающие цвета:** #5C384B, #794479; световой акцент #875A6E; цвет узора #2B1724.
- **Градиент:** linear-gradient(205deg, rgba(92, 56, 75, 0.19) 0%, rgba(121, 68, 121, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(135, 90, 110, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(43, 23, 36, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(16deg, rgba(102, 77, 90, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-033 · Бордовый аметист — сатиновый
- **Основа:** #44223A.
- **Поддерживающие цвета:** #5F3A59, #7C465D; световой акцент #8A5C6A; цвет узора #2E191F.
- **Градиент:** linear-gradient(148deg, rgba(95, 58, 89, 0.22) 0%, rgba(124, 70, 93, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(138, 92, 106, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(46, 25, 31, 0.075) 25%, transparent 0 50%, rgba(46, 25, 31, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-034 · Бордовый аметист — глубокий
- **Основа:** #47233D.
- **Поддерживающие цвета:** #623C50, #7F477F; световой акцент #8C5E65; цвет узора #311B2D.
- **Градиент:** linear-gradient(318deg, rgba(98, 60, 80, 0.26) 0%, rgba(127, 71, 127, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(140, 94, 101, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(49, 27, 45, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(108deg, rgba(107, 81, 94, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-035 · Бордовый аметист — сумеречный
- **Основа:** #4A253F.
- **Поддерживающие цвета:** #653E5F, #824962; световой акцент #8F5F5F; цвет узора #341C27.
- **Градиент:** linear-gradient(28deg, rgba(101, 62, 95, 0.24) 0%, rgba(130, 73, 98, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(143, 95, 95, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(52, 28, 39, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-036 · Клюквенный сумрак — тихий
- **Основа:** #471620.
- **Поддерживающие цвета:** #662A3F, #873832; световой акцент #98444D; цвет узора #2E1310.
- **Градиент:** linear-gradient(118deg, rgba(102, 42, 63, 0.28) 0%, rgba(135, 56, 50, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(152, 68, 77, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(46, 19, 16, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(46, 19, 16, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-037 · Клюквенный сумрак — дымчатый
- **Основа:** #4A1722.
- **Поддерживающие цвета:** #692B2D, #8A335F; световой акцент #9B4A46; цвет узора #31111F.
- **Градиент:** linear-gradient(205deg, rgba(105, 43, 45, 0.19) 0%, rgba(138, 51, 95, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(155, 74, 70, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(49, 17, 31, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(101deg, rgba(118, 61, 61, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-038 · Клюквенный сумрак — сатиновый
- **Основа:** #4E1823.
- **Поддерживающие цвета:** #6D2C43, #8D3A34; световой акцент #9E5947; цвет узора #351315.
- **Градиент:** linear-gradient(148deg, rgba(109, 44, 67, 0.22) 0%, rgba(141, 58, 52, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(158, 89, 71, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(53, 19, 21, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(53, 19, 21, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(53, 19, 21, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-039 · Клюквенный сумрак — глубокий
- **Основа:** #511A25.
- **Поддерживающие цвета:** #702E30, #913663; световой акцент #A26849; цвет узора #381F14.
- **Градиент:** linear-gradient(318deg, rgba(112, 46, 48, 0.26) 0%, rgba(145, 54, 99, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(162, 104, 73, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(56, 31, 20, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(13deg, rgba(124, 64, 64, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-040 · Клюквенный сумрак — сумеречный
- **Основа:** #541B26.
- **Поддерживающие цвета:** #732F47, #943D37; световой акцент #A5774A; цвет узора #3C151E.
- **Градиент:** linear-gradient(28deg, rgba(115, 47, 71, 0.24) 0%, rgba(148, 61, 55, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(165, 119, 74, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(60, 21, 30, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-041 · Сухая роза — тихий
- **Основа:** #503136.
- **Поддерживающие цвета:** #664D55, #825E5A; световой акцент #8D7375; цвет узора #3B272A.
- **Градиент:** linear-gradient(118deg, rgba(102, 77, 85, 0.28) 0%, rgba(130, 94, 90, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(141, 115, 117, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(59, 39, 42, 0.075) 25%, transparent 0 50%, rgba(59, 39, 42, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(140deg, rgba(113, 97, 97, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-042 · Сухая роза — дымчатый
- **Основа:** #533338.
- **Поддерживающие цвета:** #694F4F, #855C6F; световой акцент #8F7876; цвет узора #3E2D29.
- **Градиент:** linear-gradient(205deg, rgba(105, 79, 79, 0.19) 0%, rgba(133, 92, 111, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(143, 120, 118, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(62, 45, 41, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(6deg, rgba(116, 99, 99, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-043 · Сухая роза — сатиновый
- **Основа:** #55343A.
- **Поддерживающие цвета:** #6C515A, #87625E; световой акцент #917E78; цвет узора #402B32.
- **Градиент:** linear-gradient(148deg, rgba(108, 81, 90, 0.22) 0%, rgba(135, 98, 94, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(145, 126, 120, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(64, 43, 50, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(52deg, rgba(118, 101, 101, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-044 · Сухая роза — глубокий
- **Основа:** #58363C.
- **Поддерживающие цвета:** #6E5353, #8A6074; световой акцент #93847B; цвет узора #432D2D.
- **Градиент:** linear-gradient(318deg, rgba(110, 83, 83, 0.26) 0%, rgba(138, 96, 116, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(147, 132, 123, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(67, 45, 45, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(67, 45, 45, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(98deg, rgba(121, 104, 103, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-045 · Сухая роза — сумеречный
- **Основа:** #5B383E.
- **Поддерживающие цвета:** #71555E, #8D6662; световой акцент #958A7D; цвет узора #46382F.
- **Градиент:** linear-gradient(28deg, rgba(113, 85, 94, 0.24) 0%, rgba(141, 102, 98, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(149, 138, 125, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(70, 56, 47, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(144deg, rgba(123, 106, 105, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-046 · Махагон — тихий
- **Основа:** #3A1F19.
- **Поддерживающие цвета:** #57312F, #75553A; световой акцент #845E4E; цвет узора #231113.
- **Градиент:** linear-gradient(118deg, rgba(87, 49, 47, 0.28) 0%, rgba(117, 85, 58, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(132, 94, 78, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(35, 17, 19, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(35, 17, 19, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(35, 17, 19, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-047 · Махагон — дымчатый
- **Основа:** #3D211A.
- **Поддерживающие цвета:** #5A4030, #783B41; световой акцент #87694F; цвет узора #261812.
- **Градиент:** linear-gradient(205deg, rgba(90, 64, 48, 0.19) 0%, rgba(120, 59, 65, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(135, 105, 79, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(38, 24, 18, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(91deg, rgba(101, 81, 68, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-048 · Махагон — сатиновый
- **Основа:** #40231C.
- **Поддерживающие цвета:** #5D3432, #7B5A3D; световой акцент #8A7351; цвет узора #2A2214.
- **Градиент:** linear-gradient(148deg, rgba(93, 52, 50, 0.22) 0%, rgba(123, 90, 61, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(138, 115, 81, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(42, 34, 20, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-049 · Махагон — глубокий
- **Основа:** #43251D.
- **Поддерживающие цвета:** #604434, #7E3E45; световой акцент #8D7E53; цвет узора #2D1715.
- **Градиент:** linear-gradient(318deg, rgba(96, 68, 52, 0.26) 0%, rgba(126, 62, 69, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(141, 126, 83, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(45, 23, 21, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(45, 23, 21, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(3deg, rgba(107, 85, 71, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-050 · Махагон — сумеречный
- **Основа:** #47261E.
- **Поддерживающие цвета:** #633735, #815E40; световой акцент #908A55; цвет узора #302217.
- **Градиент:** linear-gradient(28deg, rgba(99, 55, 53, 0.24) 0%, rgba(129, 94, 64, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(144, 138, 85, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(48, 34, 23, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(48, 34, 23, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-051 · Ежевичный мох — тихий
- **Основа:** #2D1D36.
- **Поддерживающие цвета:** #423550, #68426C; световой акцент #71587A; цвет узора #201321.
- **Градиент:** linear-gradient(118deg, rgba(66, 53, 80, 0.28) 0%, rgba(104, 66, 108, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(113, 88, 122, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(32, 19, 33, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-052 · Ежевичный мох — дымчатый
- **Основа:** #2F1F39.
- **Поддерживающие цвета:** #4D3753, #52446F; световой акцент #795A7D; цвет узора #1B1524.
- **Градиент:** linear-gradient(205deg, rgba(77, 55, 83, 0.19) 0%, rgba(82, 68, 111, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(121, 90, 125, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(27, 21, 36, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(27, 21, 36, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(176deg, rgba(90, 76, 93, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-053 · Ежевичный мох — сатиновый
- **Основа:** #32203C.
- **Поддерживающие цвета:** #473956, #6D4672; световой акцент #7F5C7E; цвет узора #231727.
- **Градиент:** linear-gradient(148deg, rgba(71, 57, 86, 0.22) 0%, rgba(109, 70, 114, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(127, 92, 126, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(35, 23, 39, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-054 · Ежевичный мох — глубокий
- **Основа:** #34223F.
- **Поддерживающие цвета:** #533B58, #574875; световой акцент #825E7B; цвет узора #291827.
- **Градиент:** linear-gradient(318deg, rgba(83, 59, 88, 0.26) 0%, rgba(87, 72, 117, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(130, 94, 123, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(41, 24, 39, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(88deg, rgba(95, 80, 98, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-055 · Ежевичный мох — сумеречный
- **Основа:** #372342.
- **Поддерживающие цвета:** #4B3D5B, #734978; световой акцент #856078; цвет узора #251A2C.
- **Градиент:** linear-gradient(28deg, rgba(75, 61, 91, 0.24) 0%, rgba(115, 73, 120, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(133, 96, 120, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(37, 26, 44, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-056 · Тёмная слива — тихий
- **Основа:** #321835.
- **Поддерживающие цвета:** #482E52, #703A69; световой акцент #7D4E7F; цвет узора #1D0F1F.
- **Градиент:** linear-gradient(118deg, rgba(72, 46, 82, 0.28) 0%, rgba(112, 58, 105, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(125, 78, 127, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(29, 15, 31, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-057 · Тёмная слива — дымчатый
- **Основа:** #341939.
- **Поддерживающие цвета:** #553054, #5B3B73; световой акцент #82507C; цвет узора #23111E.
- **Градиент:** linear-gradient(205deg, rgba(85, 48, 84, 0.19) 0%, rgba(91, 59, 115, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(130, 80, 124, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(35, 17, 30, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(35, 17, 30, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(81deg, rgba(97, 67, 95, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-058 · Тёмная слива — сатиновый
- **Основа:** #371B3C.
- **Поддерживающие цвета:** #4D3258, #763D6E; световой акцент #855177; цвет узора #201326.
- **Градиент:** linear-gradient(148deg, rgba(77, 50, 88, 0.22) 0%, rgba(118, 61, 110, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(133, 81, 119, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(32, 19, 38, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(32, 19, 38, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-059 · Тёмная слива — глубокий
- **Основа:** #3A1C3F.
- **Поддерживающие цвета:** #5B335A, #5F3E79; световой акцент #885372; цвет узора #291427.
- **Градиент:** linear-gradient(318deg, rgba(91, 51, 90, 0.26) 0%, rgba(95, 62, 121, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(136, 83, 114, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(41, 20, 39, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(41, 20, 39, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(173deg, rgba(102, 71, 100, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-060 · Тёмная слива — сумеречный
- **Основа:** #3D1E42.
- **Поддерживающие цвета:** #52355E, #7C4074; световой акцент #8A556C; цвет узора #2C1622.
- **Градиент:** linear-gradient(28deg, rgba(82, 53, 94, 0.24) 0%, rgba(124, 64, 116, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(138, 85, 108, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(44, 22, 34, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-061 · Рубиновая пыль — тихий
- **Основа:** #531F27.
- **Поддерживающие цвета:** #703547, #90463E; световой акцент #9F5257; цвет узора #3B1828.
- **Градиент:** linear-gradient(118deg, rgba(112, 53, 71, 0.28) 0%, rgba(144, 70, 62, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(159, 82, 87, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(59, 24, 40, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(120deg, rgba(123, 74, 72, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-062 · Рубиновая пыль — дымчатый
- **Основа:** #562029.
- **Поддерживающие цвета:** #733636, #933F66; световой акцент #A25A53; цвет узора #3E191D.
- **Градиент:** linear-gradient(205deg, rgba(115, 54, 54, 0.19) 0%, rgba(147, 63, 102, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(162, 90, 83, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(62, 25, 29, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(166deg, rgba(126, 76, 74, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-063 · Рубиновая пыль — сатиновый
- **Основа:** #59212A.
- **Поддерживающие цвета:** #76374B, #964940; световой акцент #A56855; цвет узора #41251B.
- **Градиент:** linear-gradient(148deg, rgba(118, 55, 75, 0.22) 0%, rgba(150, 73, 64, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(165, 104, 85, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(65, 37, 27, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(32deg, rgba(129, 77, 75, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-064 · Рубиновая пыль — глубокий
- **Основа:** #5D222C.
- **Поддерживающие цвета:** #793939, #99426A; световой акцент #A87657; цвет узора #441C27.
- **Градиент:** linear-gradient(318deg, rgba(121, 57, 57, 0.26) 0%, rgba(153, 66, 106, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(168, 118, 87, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(68, 28, 39, 0.075) 25%, transparent 0 50%, rgba(68, 28, 39, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(78deg, rgba(131, 79, 77, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-065 · Рубиновая пыль — сумеречный
- **Основа:** #60242E.
- **Поддерживающие цвета:** #7C3A4F, #9C4C43; световой акцент #AA8459; цвет узора #48221D.
- **Градиент:** linear-gradient(28deg, rgba(124, 58, 79, 0.24) 0%, rgba(156, 76, 67, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(170, 132, 89, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(72, 34, 29, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(124deg, rgba(134, 81, 79, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### VEL-066 · Кофейная ягода — тихий
- **Основа:** #3C2320.
- **Поддерживающие цвета:** #563A3B, #725646; световой акцент #80645D; цвет узора #271D17.
- **Градиент:** linear-gradient(118deg, rgba(86, 58, 59, 0.28) 0%, rgba(114, 86, 70, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(128, 100, 93, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(39, 29, 23, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(39, 29, 23, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### VEL-067 · Кофейная ягода — дымчатый
- **Основа:** #3F2522.
- **Поддерживающие цвета:** #59433B, #754851; световой акцент #826B5E; цвет узора #2A191B.
- **Градиент:** linear-gradient(205deg, rgba(89, 67, 59, 0.19) 0%, rgba(117, 72, 81, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(130, 107, 94, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(42, 25, 27, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(42, 25, 27, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(71deg, rgba(98, 86, 81, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### VEL-068 · Кофейная ягода — сатиновый
- **Основа:** #422724.
- **Поддерживающие цвета:** #5C3D3F, #785B4A; световой акцент #857360; цвет узора #2D1F1A.
- **Градиент:** linear-gradient(148deg, rgba(92, 61, 63, 0.22) 0%, rgba(120, 91, 74, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(133, 115, 96, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(45, 31, 26, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### VEL-069 · Кофейная ягода — глубокий
- **Основа:** #452925.
- **Поддерживающие цвета:** #5F473F, #7B4B55; световой акцент #887B62; цвет узора #30281C.
- **Градиент:** linear-gradient(318deg, rgba(95, 71, 63, 0.26) 0%, rgba(123, 75, 85, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(136, 123, 98, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(48, 40, 28, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(48, 40, 28, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(48, 40, 28, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(163deg, rgba(104, 90, 85, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### VEL-070 · Кофейная ягода — сумеречный
- **Основа:** #482A27.
- **Поддерживающие цвета:** #614142, #7E5F4D; световой акцент #8A8364; цвет узора #331F1E.
- **Градиент:** linear-gradient(28deg, rgba(97, 65, 66, 0.24) 0%, rgba(126, 95, 77, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(138, 131, 100, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(51, 31, 30, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.


## Silk — Шёлк — 70 композиций

### SIL-001 · Сливочная пена — тихий
- **Основа:** #EAE4DA.
- **Поддерживающие цвета:** #CEC3B9, #E0DFCF; световой акцент #F5F5F2; цвет узора #B39282.
- **Градиент:** linear-gradient(118deg, rgba(206, 195, 185, 0.28) 0%, rgba(224, 223, 207, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(245, 245, 242, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(179, 146, 130, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(0deg, rgba(186, 184, 174, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-002 · Сливочная пена — дымчатый
- **Основа:** #ECE7DE.
- **Поддерживающие цвета:** #D1CDBC, #E3D8D3; световой акцент #F6F6F3; цвет узора #B5A786.
- **Градиент:** linear-gradient(205deg, rgba(209, 205, 188, 0.19) 0%, rgba(227, 216, 211, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(246, 246, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(181, 167, 134, 0.065) 25%, transparent 0 50%, rgba(181, 167, 134, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(46deg, rgba(189, 187, 177, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-003 · Сливочная пена — сатиновый
- **Основа:** #EEEAE2.
- **Поддерживающие цвета:** #D3C9C0, #E5E4D7; световой акцент #F6F6F3; цвет узора #B4B78A.
- **Градиент:** linear-gradient(148deg, rgba(211, 201, 192, 0.22) 0%, rgba(229, 228, 215, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(246, 246, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(180, 183, 138, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(92deg, rgba(192, 190, 181, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-004 · Сливочная пена — глубокий
- **Основа:** #F1EDE6.
- **Поддерживающие цвета:** #D6D2C3, #E8DFDA; световой акцент #F6F6F3; цвет узора #BAA58E.
- **Градиент:** linear-gradient(318deg, rgba(214, 210, 195, 0.26) 0%, rgba(232, 223, 218, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(246, 246, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(186, 165, 142, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(138deg, rgba(194, 193, 184, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-005 · Сливочная пена — сумеречный
- **Основа:** #F3EFE9.
- **Поддерживающие цвета:** #D8CFC7, #EAE9DE; световой акцент #F5F6F3; цвет узора #BCB892.
- **Градиент:** linear-gradient(28deg, rgba(216, 207, 199, 0.24) 0%, rgba(234, 233, 222, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(245, 246, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(188, 184, 146, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(188, 184, 146, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(4deg, rgba(197, 196, 187, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-006 · Жемчужный иней — тихий
- **Основа:** #D4DAE1.
- **Поддерживающие цвета:** #B4BEC4, #CACDD6; световой акцент #EAECEE; цвет узора #848AA2.
- **Градиент:** linear-gradient(118deg, rgba(180, 190, 196, 0.28) 0%, rgba(202, 205, 214, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(234, 236, 238, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(132, 138, 162, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-007 · Жемчужный иней — дымчатый
- **Основа:** #D7DDE3.
- **Поддерживающие цвета:** #B7BCC6, #CED6D8; световой акцент #EEEEF1; цвет узора #879DA5.
- **Градиент:** linear-gradient(205deg, rgba(183, 188, 198, 0.19) 0%, rgba(206, 214, 216, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(238, 238, 241, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(135, 157, 165, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(135, 157, 165, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(135, 157, 165, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(131deg, rgba(169, 173, 182, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-008 · Жемчужный иней — сатиновый
- **Основа:** #DBE0E6.
- **Поддерживающие цвета:** #BAC4C9, #D1D4DB; световой акцент #F1F1F4; цвет узора #8B95A7.
- **Градиент:** linear-gradient(148deg, rgba(186, 196, 201, 0.22) 0%, rgba(209, 212, 219, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(241, 241, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(139, 149, 167, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-009 · Жемчужный иней — глубокий
- **Основа:** #DFE3E8.
- **Поддерживающие цвета:** #BEC3CC, #D5DCDE; световой акцент #F4F4F6; цвет узора #8E8EAA.
- **Градиент:** linear-gradient(318deg, rgba(190, 195, 204, 0.26) 0%, rgba(213, 220, 222, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(244, 244, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(142, 142, 170, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(43deg, rgba(176, 179, 187, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-010 · Жемчужный иней — сумеречный
- **Основа:** #E2E7EB.
- **Поддерживающие цвета:** #C1CACF, #D8DAE0; световой акцент #F4F4F6; цвет узора #92A0AD.
- **Градиент:** linear-gradient(28deg, rgba(193, 202, 207, 0.24) 0%, rgba(216, 218, 224, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(244, 244, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(146, 160, 173, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(146, 160, 173, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-011 · Розовый фарфор — тихий
- **Основа:** #E4D1D4.
- **Поддерживающие цвета:** #C6B1B8, #D9C9C7; световой акцент #EEEAEA; цвет узора #AB7B83.
- **Градиент:** linear-gradient(118deg, rgba(198, 177, 184, 0.28) 0%, rgba(217, 201, 199, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(238, 234, 234, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(171, 123, 131, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-012 · Розовый фарфор — дымчатый
- **Основа:** #E6D5D8.
- **Поддерживающие цвета:** #C9B4B4, #DCCAD3; световой акцент #F1EEED; цвет узора #AD887F.
- **Градиент:** linear-gradient(205deg, rgba(201, 180, 180, 0.19) 0%, rgba(220, 202, 211, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(241, 238, 237, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(173, 136, 127, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(36deg, rgba(182, 169, 169, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-013 · Розовый фарфор — сатиновый
- **Основа:** #E8D8DB.
- **Поддерживающие цвета:** #CCB8BE, #DED0CE; световой акцент #F4F1F1; цвет узора #AF8392.
- **Градиент:** linear-gradient(148deg, rgba(204, 184, 190, 0.22) 0%, rgba(222, 208, 206, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(244, 241, 241, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(175, 131, 146, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(175, 131, 146, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-014 · Розовый фарфор — глубокий
- **Основа:** #EBDCDF.
- **Поддерживающие цвета:** #CEBCBC, #E1D2D9; световой акцент #F6F5F4; цвет узора #B28886.
- **Градиент:** linear-gradient(318deg, rgba(206, 188, 188, 0.26) 0%, rgba(225, 210, 217, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(246, 245, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(178, 136, 134, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(128deg, rgba(187, 176, 176, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-015 · Розовый фарфор — сумеречный
- **Основа:** #EDE0E2.
- **Поддерживающие цвета:** #D1BFC5, #E3D7D5; световой акцент #F6F5F4; цвет узора #B49B8A.
- **Градиент:** linear-gradient(28deg, rgba(209, 191, 197, 0.24) 0%, rgba(227, 215, 213, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(246, 245, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(180, 155, 138, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-016 · Льняной шёлк — тихий
- **Основа:** #DCD2C4.
- **Поддерживающие цвета:** #BDB0A6, #D1CDBB; световой акцент #E5E3DF; цвет узора #A27D70.
- **Градиент:** linear-gradient(118deg, rgba(189, 176, 166, 0.28) 0%, rgba(209, 205, 187, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(229, 227, 223, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(162, 125, 112, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-017 · Льняной шёлк — дымчатый
- **Основа:** #DED5C8.
- **Поддерживающие цвета:** #C0BAA9, #D3C4BF; световой акцент #E8E7E2; цвет узора #A49274.
- **Градиент:** linear-gradient(205deg, rgba(192, 186, 169, 0.19) 0%, rgba(211, 196, 191, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(232, 231, 226, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(164, 146, 116, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(121deg, rgba(172, 169, 158, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-018 · Льняной шёлк — сатиновый
- **Основа:** #E0D8CC.
- **Поддерживающие цвета:** #C2B6AD, #D6D2C2; световой акцент #EBEAE6; цвет узора #A6A677.
- **Градиент:** linear-gradient(148deg, rgba(194, 182, 173, 0.22) 0%, rgba(214, 210, 194, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(235, 234, 230, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(166, 166, 119, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(166, 166, 119, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-019 · Льняной шёлк — глубокий
- **Основа:** #E3DBD0.
- **Поддерживающие цвета:** #C5BFB0, #D8CBC6; световой акцент #EDEDE9; цвет узора #A9907B.
- **Градиент:** linear-gradient(318deg, rgba(197, 191, 176, 0.26) 0%, rgba(216, 203, 198, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(237, 237, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(169, 144, 123, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(169, 144, 123, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(33deg, rgba(178, 175, 165, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-020 · Льняной шёлк — сумеречный
- **Основа:** #E5DDD4.
- **Поддерживающие цвета:** #C8BCB4, #DBD8CA; световой акцент #EFF0EC; цвет узора #ABA47F.
- **Градиент:** linear-gradient(28deg, rgba(200, 188, 180, 0.24) 0%, rgba(219, 216, 202, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(239, 240, 236, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(171, 164, 127, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(171, 164, 127, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-021 · Лунный опал — тихий
- **Основа:** #DCDEE8.
- **Поддерживающие цвета:** #BCC1CA, #D3D2DD; световой акцент #F3F3F5; цвет узора #8E8AAB.
- **Градиент:** linear-gradient(118deg, rgba(188, 193, 202, 0.28) 0%, rgba(211, 210, 221, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(243, 243, 245, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(142, 138, 171, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(142, 138, 171, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(160deg, rgba(174, 174, 186, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-022 · Лунный опал — дымчатый
- **Основа:** #E0E2EA.
- **Поддерживающие цвета:** #C0C0CD, #D6DBE0; световой акцент #F4F4F6; цвет узора #8E9CAD.
- **Градиент:** linear-gradient(205deg, rgba(192, 192, 205, 0.19) 0%, rgba(214, 219, 224, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(244, 244, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(142, 156, 173, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(26deg, rgba(177, 177, 189, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-023 · Лунный опал — сатиновый
- **Основа:** #E3E5ED.
- **Поддерживающие цвета:** #C3C8D0, #DAD9E2; световой акцент #F4F4F6; цвет узора #9294B0.
- **Градиент:** linear-gradient(148deg, rgba(195, 200, 208, 0.22) 0%, rgba(218, 217, 226, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(244, 244, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(146, 148, 176, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(72deg, rgba(181, 181, 192, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-024 · Лунный опал — глубокий
- **Основа:** #E7E9EF.
- **Поддерживающие цвета:** #C6C7D3, #DDE1E5; световой акцент #F4F4F6; цвет узора #9E95B2.
- **Градиент:** linear-gradient(318deg, rgba(198, 199, 211, 0.26) 0%, rgba(221, 225, 229, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(244, 244, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(158, 149, 178, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(118deg, rgba(184, 184, 194, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-025 · Лунный опал — сумеречный
- **Основа:** #EBECF2.
- **Поддерживающие цвета:** #CACED5, #E1E0E8; световой акцент #F5F4F6; цвет узора #999FB5.
- **Градиент:** linear-gradient(28deg, rgba(202, 206, 213, 0.24) 0%, rgba(225, 224, 232, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(245, 244, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(153, 159, 181, 0.065) 25%, transparent 0 50%, rgba(153, 159, 181, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(164deg, rgba(187, 187, 197, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-026 · Миндальное молоко — тихий
- **Основа:** #E5D7CA.
- **Поддерживающие цвета:** #CAB3A8, #DBD4C0; световой акцент #EEEAE5; цвет узора #B28E6F.
- **Градиент:** linear-gradient(118deg, rgba(202, 179, 168, 0.28) 0%, rgba(219, 212, 192, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(238, 234, 229, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(178, 142, 111, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(178, 142, 111, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-027 · Миндальное молоко — дымчатый
- **Основа:** #E7DACE.
- **Поддерживающие цвета:** #CCC0AC, #DEC8C4; световой акцент #F0EEE9; цвет узора #B4A973.
- **Градиент:** linear-gradient(205deg, rgba(204, 192, 172, 0.19) 0%, rgba(222, 200, 196, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(240, 238, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(180, 169, 115, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(180, 169, 115, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(111deg, rgba(184, 177, 161, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-028 · Миндальное молоко — сатиновый
- **Основа:** #E9DDD3.
- **Поддерживающие цвета:** #CFBAB0, #E0D9C8; световой акцент #F3F2ED; цвет узора #B68A77.
- **Градиент:** linear-gradient(148deg, rgba(207, 186, 176, 0.22) 0%, rgba(224, 217, 200, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(243, 242, 237, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(182, 138, 119, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(182, 138, 119, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-029 · Миндальное молоко — глубокий
- **Основа:** #EBE0D7.
- **Поддерживающие цвета:** #D1C6B4, #E2CFCB; световой акцент #F5F5F0; цвет узора #B8A47B.
- **Градиент:** linear-gradient(318deg, rgba(209, 198, 180, 0.26) 0%, rgba(226, 207, 203, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(245, 245, 240, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(184, 164, 123, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(23deg, rgba(190, 183, 168, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-030 · Миндальное молоко — сумеречный
- **Основа:** #EDE3DB.
- **Поддерживающие цвета:** #D3C0B8, #E4DFCF; световой акцент #F6F7F3; цвет узора #B8BA7F.
- **Градиент:** linear-gradient(28deg, rgba(211, 192, 184, 0.24) 0%, rgba(228, 223, 207, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(246, 247, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(184, 186, 127, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(184, 186, 127, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(184, 186, 127, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-031 · Пудровый кварц — тихий
- **Основа:** #DFCBD6.
- **Поддерживающие цвета:** #C1ACBA, #D4C2C7; световой акцент #E9E5E7; цвет узора #A4779D.
- **Градиент:** linear-gradient(118deg, rgba(193, 172, 186, 0.28) 0%, rgba(212, 194, 199, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(233, 229, 231, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(164, 119, 157, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-032 · Пудровый кварц — дымчатый
- **Основа:** #E2CFD9.
- **Поддерживающие цвета:** #C3B0B7, #D7C5D4; световой акцент #ECE8E9; цвет узора #A77B8F.
- **Градиент:** linear-gradient(205deg, rgba(195, 176, 183, 0.19) 0%, rgba(215, 197, 212, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(236, 232, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(167, 123, 143, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(16deg, rgba(177, 164, 168, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-033 · Пудровый кварц — сатиновый
- **Основа:** #E4D3DC.
- **Поддерживающие цвета:** #C6B3C0, #D9C9CD; световой акцент #EFEBEC; цвет узора #A97E83.
- **Градиент:** linear-gradient(148deg, rgba(198, 179, 192, 0.22) 0%, rgba(217, 201, 205, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(239, 235, 236, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(169, 126, 131, 0.065) 25%, transparent 0 50%, rgba(169, 126, 131, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-034 · Пудровый кварц — глубокий
- **Основа:** #E6D7DF.
- **Поддерживающие цвета:** #C9B7BD, #DCCCD9; световой акцент #F2EFEF; цвет узора #AC829D.
- **Градиент:** linear-gradient(318deg, rgba(201, 183, 189, 0.26) 0%, rgba(220, 204, 217, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(242, 239, 239, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(172, 130, 157, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(108deg, rgba(183, 170, 174, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-035 · Пудровый кварц — сумеречный
- **Основа:** #E9DAE2.
- **Поддерживающие цвета:** #CBBAC6, #DED0D4; световой акцент #F4F2F2; цвет узора #AE8691.
- **Градиент:** linear-gradient(28deg, rgba(203, 186, 198, 0.24) 0%, rgba(222, 208, 212, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(244, 242, 242, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(174, 134, 145, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-036 · Тёплый мел — тихий
- **Основа:** #E4E0D6.
- **Поддерживающие цвета:** #C6BFB6, #D9D8CC; световой акцент #F0F0ED; цвет узора #A6A685.
- **Градиент:** linear-gradient(118deg, rgba(198, 191, 182, 0.28) 0%, rgba(217, 216, 204, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(240, 240, 237, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(166, 166, 133, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(166, 166, 133, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-037 · Тёплый мел — дымчатый
- **Основа:** #E6E2DA.
- **Поддерживающие цвета:** #C9C7BA, #DBD5D0; световой акцент #F3F3F0; цвет узора #A99788.
- **Градиент:** linear-gradient(205deg, rgba(201, 199, 186, 0.19) 0%, rgba(219, 213, 208, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(243, 243, 240, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(169, 151, 136, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(101deg, rgba(184, 183, 172, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-038 · Тёплый мел — сатиновый
- **Основа:** #E9E5DD.
- **Поддерживающие цвета:** #CBC5BD, #DEDED3; световой акцент #F6F6F4; цвет узора #ABA68C.
- **Градиент:** linear-gradient(148deg, rgba(203, 197, 189, 0.22) 0%, rgba(222, 222, 211, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(246, 246, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(171, 166, 140, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(171, 166, 140, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(171, 166, 140, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-039 · Тёплый мел — глубокий
- **Основа:** #EBE8E1.
- **Поддерживающие цвета:** #CECCC1, #E1DBD7; световой акцент #F5F6F4; цвет узора #A8AE8F.
- **Градиент:** linear-gradient(318deg, rgba(206, 204, 193, 0.26) 0%, rgba(225, 219, 215, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(245, 246, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(168, 174, 143, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(13deg, rgba(190, 189, 178, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-040 · Тёплый мел — сумеречный
- **Основа:** #EDEBE5.
- **Поддерживающие цвета:** #D1CBC4, #E3E3DA; световой акцент #F5F6F4; цвет узора #B1A793.
- **Градиент:** linear-gradient(28deg, rgba(209, 203, 196, 0.24) 0%, rgba(227, 227, 218, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(245, 246, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(177, 167, 147, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-041 · Серебряный туман — тихий
- **Основа:** #D0D4DA.
- **Поддерживающие цвета:** #AEB6BF, #C6C6D0; световой акцент #E5E6E9; цвет узора #828A99.
- **Градиент:** linear-gradient(118deg, rgba(174, 182, 191, 0.28) 0%, rgba(198, 198, 208, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(229, 230, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(130, 138, 153, 0.065) 25%, transparent 0 50%, rgba(130, 138, 153, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(140deg, rgba(160, 162, 174, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-042 · Серебряный туман — дымчатый
- **Основа:** #D4D7DD.
- **Поддерживающие цвета:** #B1B4C2, #C9CFD3; световой акцент #E8E8EC; цвет узора #87869C.
- **Градиент:** linear-gradient(205deg, rgba(177, 180, 194, 0.19) 0%, rgba(201, 207, 211, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(232, 232, 236, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(135, 134, 156, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(6deg, rgba(164, 165, 177, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-043 · Серебряный туман — сатиновый
- **Основа:** #D7DAE0.
- **Поддерживающие цвета:** #B5BCC5, #CDCDD6; световой акцент #ECEBEF; цвет узора #89949F.
- **Градиент:** linear-gradient(148deg, rgba(181, 188, 197, 0.22) 0%, rgba(205, 205, 214, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(236, 235, 239, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(137, 148, 159, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(52deg, rgba(167, 169, 180, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-044 · Серебряный туман — глубокий
- **Основа:** #DADDE2.
- **Поддерживающие цвета:** #B8BBC7, #D0D5D8; световой акцент #EFEFF2; цвет узора #8D8FA1.
- **Градиент:** linear-gradient(318deg, rgba(184, 187, 199, 0.26) 0%, rgba(208, 213, 216, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(239, 239, 242, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(141, 143, 161, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(141, 143, 161, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(98deg, rgba(170, 172, 183, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-045 · Серебряный туман — сумеречный
- **Основа:** #DEE0E5.
- **Поддерживающие цвета:** #BCC3CA, #D3D4DB; световой акцент #F3F2F4; цвет узора #9590A4.
- **Градиент:** linear-gradient(28deg, rgba(188, 195, 202, 0.24) 0%, rgba(211, 212, 219, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(243, 242, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(149, 144, 164, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(144deg, rgba(173, 175, 186, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-046 · Ванильная вуаль — тихий
- **Основа:** #E9E4D1.
- **Поддерживающие цвета:** #CFC3AD, #DEE0C5; световой акцент #F2F2EB; цвет узора #B79574.
- **Градиент:** linear-gradient(118deg, rgba(207, 195, 173, 0.28) 0%, rgba(222, 224, 197, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(242, 242, 235, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(183, 149, 116, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(183, 149, 116, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(183, 149, 116, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-047 · Ванильная вуаль — дымчатый
- **Основа:** #EBE7D5.
- **Поддерживающие цвета:** #D1D0B1, #E2D6C9; световой акцент #F4F5EF; цвет узора #B9B178.
- **Градиент:** linear-gradient(205deg, rgba(209, 208, 177, 0.19) 0%, rgba(226, 214, 201, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(244, 245, 239, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(185, 177, 120, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(91deg, rgba(190, 190, 166, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-048 · Ванильная вуаль — сатиновый
- **Основа:** #EDE9D9.
- **Поддерживающие цвета:** #D4C9B5, #E3E4CD; световой акцент #F6F7F3; цвет узора #ADBB7C.
- **Градиент:** linear-gradient(148deg, rgba(212, 201, 181, 0.22) 0%, rgba(227, 228, 205, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(246, 247, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(173, 187, 124, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-049 · Ванильная вуаль — глубокий
- **Основа:** #EFEBDD.
- **Поддерживающие цвета:** #D6D5B9, #E6DCD1; световой акцент #F5F7F3; цвет узора #BDAB80.
- **Градиент:** linear-gradient(318deg, rgba(214, 213, 185, 0.26) 0%, rgba(230, 220, 209, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(245, 247, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(189, 171, 128, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(189, 171, 128, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(3deg, rgba(195, 195, 173, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-050 · Ванильная вуаль — сумеречный
- **Основа:** #F1EEE1.
- **Поддерживающие цвета:** #D8CFBD, #E7E9D5; световой акцент #F5F7F3; цвет узора #BCC084.
- **Градиент:** linear-gradient(28deg, rgba(216, 207, 189, 0.24) 0%, rgba(231, 233, 213, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(245, 247, 243, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(188, 192, 132, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(188, 192, 132, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-051 · Светлый шалфей — тихий
- **Основа:** #C7D9CE.
- **Поддерживающие цвета:** #A8BBAC, #BECEC8; световой акцент #DFE5E2; цвет узора #769C8F.
- **Градиент:** linear-gradient(118deg, rgba(168, 187, 172, 0.28) 0%, rgba(190, 206, 200, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(223, 229, 226, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(118, 156, 143, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-052 · Светлый шалфей — дымчатый
- **Основа:** #CADCD1.
- **Поддерживающие цвета:** #ACBDB5, #C1D1C2; световой акцент #E2E8E6; цвет узора #799E7E.
- **Градиент:** linear-gradient(205deg, rgba(172, 189, 181, 0.19) 0%, rgba(193, 209, 194, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(226, 232, 230, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(121, 158, 126, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(121, 158, 126, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(176deg, rgba(158, 172, 166, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-053 · Светлый шалфей — сатиновый
- **Основа:** #CEDED4.
- **Поддерживающие цвета:** #AFC0B3, #C5D3CE; световой акцент #E6EAE9; цвет узора #7DA18F.
- **Градиент:** linear-gradient(148deg, rgba(175, 192, 179, 0.22) 0%, rgba(197, 211, 206, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(230, 234, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(125, 161, 143, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-054 · Светлый шалфей — глубокий
- **Основа:** #D2E1D7.
- **Поддерживающие цвета:** #B2C3BB, #C8D6C9; световой акцент #E9EDED; цвет узора #80A39F.
- **Градиент:** linear-gradient(318deg, rgba(178, 195, 187, 0.26) 0%, rgba(200, 214, 201, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(233, 237, 237, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(128, 163, 159, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(88deg, rgba(165, 178, 172, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-055 · Светлый шалфей — сумеречный
- **Основа:** #D5E3DA.
- **Поддерживающие цвета:** #B6C6B9, #CCD8D4; световой акцент #ECF0F0; цвет узора #84A68F.
- **Градиент:** linear-gradient(28deg, rgba(182, 198, 185, 0.24) 0%, rgba(204, 216, 212, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(236, 240, 240, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(132, 166, 143, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-056 · Голубой фарфор — тихий
- **Основа:** #CCDBE4.
- **Поддерживающие цвета:** #ABC1C7, #C2CAD9; световой акцент #E6EAED; цвет узора #7498AD.
- **Градиент:** linear-gradient(118deg, rgba(171, 193, 199, 0.28) 0%, rgba(194, 202, 217, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(230, 234, 237, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(116, 152, 173, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-057 · Голубой фарфор — дымчатый
- **Основа:** #D0DEE6.
- **Поддерживающие цвета:** #AFBBCA, #C5DADC; световой акцент #EAECF0; цвет узора #7786AF.
- **Градиент:** linear-gradient(205deg, rgba(175, 187, 202, 0.19) 0%, rgba(197, 218, 220, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(234, 236, 240, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(119, 134, 175, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(119, 134, 175, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(81deg, rgba(165, 172, 181, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-058 · Голубой фарфор — сатиновый
- **Основа:** #D4E1E8.
- **Поддерживающие цвета:** #B3C6CC, #C9D1DE; световой акцент #EDEEF2; цвет узора #7BA7B2.
- **Градиент:** linear-gradient(148deg, rgba(179, 198, 204, 0.22) 0%, rgba(201, 209, 222, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(237, 238, 242, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(123, 167, 178, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(123, 167, 178, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-059 · Голубой фарфор — глубокий
- **Основа:** #D8E3EA.
- **Поддерживающие цвета:** #B6C2CE, #CDDFE0; световой акцент #F1F1F5; цвет узора #7F96B4.
- **Градиент:** linear-gradient(318deg, rgba(182, 194, 206, 0.26) 0%, rgba(205, 223, 224, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(241, 241, 245, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(127, 150, 180, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(127, 150, 180, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(173deg, rgba(171, 178, 187, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-060 · Голубой фарфор — сумеречный
- **Основа:** #DCE6EC.
- **Поддерживающие цвета:** #BACCD1, #D1D7E3; световой акцент #F3F3F6; цвет узора #8386B6.
- **Градиент:** linear-gradient(28deg, rgba(186, 204, 209, 0.24) 0%, rgba(209, 215, 227, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(243, 243, 246, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(131, 134, 182, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-061 · Перламутр — тихий
- **Основа:** #E7DDE5.
- **Поддерживающие цвета:** #CABCCA, #DCD4D8; световой акцент #F5F3F4; цвет узора #A38EA7.
- **Градиент:** linear-gradient(118deg, rgba(202, 188, 202, 0.28) 0%, rgba(220, 212, 216, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(245, 243, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(163, 142, 167, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(120deg, rgba(186, 174, 182, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-062 · Перламутр — дымчатый
- **Основа:** #E9E1E8.
- **Поддерживающие цвета:** #CDC0C9, #DDD7DE; световой акцент #F6F4F5; цвет узора #A992A4.
- **Градиент:** linear-gradient(205deg, rgba(205, 192, 201, 0.19) 0%, rgba(221, 215, 222, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(246, 244, 245, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(169, 146, 164, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(166deg, rgba(189, 177, 185, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-063 · Перламутр — сатиновый
- **Основа:** #ECE4EA.
- **Поддерживающие цвета:** #D0C3D0, #E1DBDE; световой акцент #F6F4F5; цвет узора #AC959E.
- **Градиент:** linear-gradient(148deg, rgba(208, 195, 208, 0.22) 0%, rgba(225, 219, 222, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(246, 244, 245, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(172, 149, 158, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(32deg, rgba(192, 181, 188, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-064 · Перламутр — глубокий
- **Основа:** #EEE8ED.
- **Поддерживающие цвета:** #D3C6CF, #E3DEE4; световой акцент #F6F4F4; цвет узора #AF99AD.
- **Градиент:** linear-gradient(318deg, rgba(211, 198, 207, 0.26) 0%, rgba(227, 222, 228, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(246, 244, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(175, 153, 173, 0.065) 25%, transparent 0 50%, rgba(175, 153, 173, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(78deg, rgba(194, 184, 191, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-065 · Перламутр — сумеречный
- **Основа:** #F1EBF0.
- **Поддерживающие цвета:** #D5CAD5, #E7E1E4; световой акцент #F6F4F4; цвет узора #B19CA8.
- **Градиент:** linear-gradient(28deg, rgba(213, 202, 213, 0.24) 0%, rgba(231, 225, 228, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(246, 244, 244, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(177, 156, 168, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(124deg, rgba(197, 187, 194, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### SIL-066 · Песочная органза — тихий
- **Основа:** #DCCFBF.
- **Поддерживающие цвета:** #BFAB9F, #D2CCB5; световой акцент #E4E1DA; цвет узора #A69B67.
- **Градиент:** linear-gradient(118deg, rgba(191, 171, 159, 0.28) 0%, rgba(210, 204, 181, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(228, 225, 218, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(166, 155, 103, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(166, 155, 103, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### SIL-067 · Песочная органза — дымчатый
- **Основа:** #DFD2C3.
- **Поддерживающие цвета:** #C1B8A3, #D4BFB9; световой акцент #E7E5DE; цвет узора #A87D6B.
- **Градиент:** linear-gradient(205deg, rgba(193, 184, 163, 0.19) 0%, rgba(212, 191, 185, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(231, 229, 222, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(168, 125, 107, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(168, 125, 107, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(71deg, rgba(172, 167, 153, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### SIL-068 · Песочная органза — сатиновый
- **Основа:** #E1D5C7.
- **Поддерживающие цвета:** #C4B2A6, #D6D1BD; световой акцент #EAE9E1; цвет узора #AA966E.
- **Градиент:** linear-gradient(148deg, rgba(196, 178, 166, 0.22) 0%, rgba(214, 209, 189, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(234, 233, 225, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(170, 150, 110, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### SIL-069 · Песочная органза — глубокий
- **Основа:** #E3D8CB.
- **Поддерживающие цвета:** #C6BEAA, #D9C6C0; световой акцент #ECECE5; цвет узора #AAAC72.
- **Градиент:** linear-gradient(318deg, rgba(198, 190, 170, 0.26) 0%, rgba(217, 198, 192, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(236, 236, 229, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(170, 172, 114, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(170, 172, 114, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(170, 172, 114, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(163deg, rgba(177, 173, 160, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### SIL-070 · Песочная органза — сумеречный
- **Основа:** #E5DBCF.
- **Поддерживающие цвета:** #C9B8AE, #DBD6C4; световой акцент #EDEFE9; цвет узора #AF9276.
- **Градиент:** linear-gradient(28deg, rgba(201, 184, 174, 0.24) 0%, rgba(219, 214, 196, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(237, 239, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(175, 146, 118, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.


## Bloom — Цветение — 70 композиций

### BLO-001 · Абрикосовый сад — тихий
- **Основа:** #EBB896.
- **Поддерживающие цвета:** #D8876C, #E3C68A; световой акцент #EBD3BB; цвет узора #C73B2C.
- **Градиент:** linear-gradient(118deg, rgba(216, 135, 108, 0.28) 0%, rgba(227, 198, 138, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(235, 211, 187, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(199, 59, 44, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(0deg, rgba(199, 157, 95, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-002 · Абрикосовый сад — дымчатый
- **Основа:** #ECBC9C.
- **Поддерживающие цвета:** #D9AC71, #E5978F; световой акцент #ECDCBF; цвет узора #CC772D.
- **Градиент:** linear-gradient(205deg, rgba(217, 172, 113, 0.19) 0%, rgba(229, 151, 143, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(236, 220, 191, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(204, 119, 45, 0.065) 25%, transparent 0 50%, rgba(204, 119, 45, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(46deg, rgba(200, 160, 100, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-003 · Абрикосовый сад — сатиновый
- **Основа:** #EDBFA1.
- **Поддерживающие цвета:** #DB8F76, #E6CA94; световой акцент #EDE5C4; цвет узора #D1B62E.
- **Градиент:** linear-gradient(148deg, rgba(219, 143, 118, 0.22) 0%, rgba(230, 202, 148, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(237, 229, 196, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(209, 182, 46, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(92deg, rgba(202, 163, 104, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-004 · Абрикосовый сад — глубокий
- **Основа:** #EEC3A6.
- **Поддерживающие цвета:** #DCB27B, #E7A099; световой акцент #EFEDC9; цвет узора #D26333.
- **Градиент:** linear-gradient(318deg, rgba(220, 178, 123, 0.26) 0%, rgba(231, 160, 153, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(239, 237, 201, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(210, 99, 51, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(138deg, rgba(204, 166, 109, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-005 · Абрикосовый сад — сумеречный
- **Основа:** #EFC6AB.
- **Поддерживающие цвета:** #DD9780, #E8CF9E; световой акцент #EDF0CE; цвет узора #D3A038.
- **Градиент:** linear-gradient(28deg, rgba(221, 151, 128, 0.24) 0%, rgba(232, 207, 158, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(237, 240, 206, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(211, 160, 56, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(211, 160, 56, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(4deg, rgba(205, 168, 113, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-006 · Пионовый рассвет — тихий
- **Основа:** #E39FB3.
- **Поддерживающие цвета:** #CC789E, #DA9395; световой акцент #E5C0C8; цвет узора #B73B3B.
- **Градиент:** linear-gradient(118deg, rgba(204, 120, 158, 0.28) 0%, rgba(218, 147, 149, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(229, 192, 200, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(183, 59, 59, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-007 · Пионовый рассвет — дымчатый
- **Основа:** #E4A3B7.
- **Поддерживающие цвета:** #CE7D88, #DC98C0; световой акцент #E7C5C6; цвет узора #BC3D81.
- **Градиент:** linear-gradient(205deg, rgba(206, 125, 136, 0.19) 0%, rgba(220, 152, 192, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(231, 197, 198, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(188, 61, 129, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(188, 61, 129, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(188, 61, 129, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(131deg, rgba(187, 113, 121, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-008 · Пионовый рассвет — сатиновый
- **Основа:** #E6A8BB.
- **Поддерживающие цвета:** #CF81A4, #DD9C9E; световой акцент #E8CCC9; цвет узора #C13E54.
- **Градиент:** linear-gradient(148deg, rgba(207, 129, 164, 0.22) 0%, rgba(221, 156, 158, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(232, 204, 201, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(193, 62, 84, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-009 · Пионовый рассвет — глубокий
- **Основа:** #E7ADBE.
- **Поддерживающие цвета:** #D18690, #DFA1C6; световой акцент #EAD5CD; цвет узора #C25C43.
- **Градиент:** linear-gradient(318deg, rgba(209, 134, 144, 0.26) 0%, rgba(223, 161, 198, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(234, 213, 205, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(194, 92, 67, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(43deg, rgba(191, 121, 128, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-010 · Пионовый рассвет — сумеречный
- **Основа:** #E9B2C2.
- **Поддерживающие цвета:** #D38AAB, #E0A5A7; световой акцент #ECDCD2; цвет узора #C44871.
- **Градиент:** linear-gradient(28deg, rgba(211, 138, 171, 0.24) 0%, rgba(224, 165, 167, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(236, 220, 210, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(196, 72, 113, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(196, 72, 113, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-011 · Сиреневый дождь — тихий
- **Основа:** #C6A2DB.
- **Поддерживающие цвета:** #9F7FC0, #CB98D1; световой акцент #D7C2DE; цвет узора #8447A6.
- **Градиент:** linear-gradient(118deg, rgba(159, 127, 192, 0.28) 0%, rgba(203, 152, 209, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(215, 194, 222, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(132, 71, 166, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-012 · Сиреневый дождь — дымчатый
- **Основа:** #C9A6DC.
- **Поддерживающие цвета:** #B683C2, #AE9CD2; световой акцент #DDC6E0; цвет узора #AB49AB.
- **Градиент:** linear-gradient(205deg, rgba(182, 131, 194, 0.19) 0%, rgba(174, 156, 210, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(221, 198, 224, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(171, 73, 171, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(36deg, rgba(165, 122, 173, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-013 · Сиреневый дождь — сатиновый
- **Основа:** #CBABDE.
- **Поддерживающие цвета:** #A587C4, #CFA0D4; световой акцент #E2CAE2; цвет узора #7A4BAF.
- **Градиент:** linear-gradient(148deg, rgba(165, 135, 196, 0.22) 0%, rgba(207, 160, 212, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(226, 202, 226, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(122, 75, 175, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(122, 75, 175, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-014 · Сиреневый дождь — глубокий
- **Основа:** #CEAFE0.
- **Поддерживающие цвета:** #BA8CC6, #B5A4D6; световой акцент #E5CEE0; цвет узора #A24DB3.
- **Градиент:** linear-gradient(318deg, rgba(186, 140, 198, 0.26) 0%, rgba(181, 164, 214, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(229, 206, 224, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(162, 77, 179, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(128deg, rgba(170, 129, 178, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-015 · Сиреневый дождь — сумеречный
- **Основа:** #D1B3E2.
- **Поддерживающие цвета:** #AB90C8, #D3A8D8; световой акцент #E7D2E0; цвет узора #B551A1.
- **Градиент:** linear-gradient(28deg, rgba(171, 144, 200, 0.24) 0%, rgba(211, 168, 216, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(231, 210, 224, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(181, 81, 161, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-016 · Коралловый лепесток — тихий
- **Основа:** #E39286.
- **Поддерживающие цвета:** #CC5F60, #DAA07A; световой акцент #E1B7AA; цвет узора #AC2E43.
- **Градиент:** linear-gradient(118deg, rgba(204, 95, 96, 0.28) 0%, rgba(218, 160, 122, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(225, 183, 170, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(172, 46, 67, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-017 · Коралловый лепесток — дымчатый
- **Основа:** #E4968B.
- **Поддерживающие цвета:** #CE8363, #DB7F8E; световой акцент #E3C3AF; цвет узора #B0492F.
- **Градиент:** linear-gradient(205deg, rgba(206, 131, 99, 0.19) 0%, rgba(219, 127, 142, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(227, 195, 175, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(176, 73, 47, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(121deg, rgba(187, 121, 88, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-018 · Коралловый лепесток — сатиновый
- **Основа:** #E59B8F.
- **Поддерживающие цвета:** #CF686A, #DCA784; световой акцент #E4CEB4; цвет узора #B57C30.
- **Градиент:** linear-gradient(148deg, rgba(207, 104, 106, 0.22) 0%, rgba(220, 167, 132, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(228, 206, 180, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(181, 124, 48, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(181, 124, 48, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-019 · Коралловый лепесток — глубокий
- **Основа:** #E69F94.
- **Поддерживающие цвета:** #D18B6C, #DE8897; световой акцент #E6D7B8; цвет узора #BA3631.
- **Градиент:** linear-gradient(318deg, rgba(209, 139, 108, 0.26) 0%, rgba(222, 136, 151, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(230, 215, 184, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(186, 54, 49, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(186, 54, 49, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(33deg, rgba(190, 128, 96, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-020 · Коралловый лепесток — сумеречный
- **Основа:** #E7A499.
- **Поддерживающие цвета:** #D27173, #DFAE8D; световой акцент #E8E0BD; цвет узора #BF6B33.
- **Градиент:** linear-gradient(28deg, rgba(210, 113, 115, 0.24) 0%, rgba(223, 174, 141, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(232, 224, 189, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(191, 107, 51, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(191, 107, 51, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-021 · Лавандовая дымка — тихий
- **Основа:** #C4B6E0.
- **Поддерживающие цвета:** #9D94C5, #C5ACD6; световой акцент #DCD4E6; цвет узора #8F57B0.
- **Градиент:** linear-gradient(118deg, rgba(157, 148, 197, 0.28) 0%, rgba(197, 172, 214, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(220, 212, 230, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(143, 87, 176, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(143, 87, 176, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(160deg, rgba(158, 137, 177, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-022 · Лавандовая дымка — дымчатый
- **Основа:** #C8BAE2.
- **Поддерживающие цвета:** #AF98C7, #B1B0D8; световой акцент #E1D8E8; цвет узора #645BB2.
- **Градиент:** linear-gradient(205deg, rgba(175, 152, 199, 0.19) 0%, rgba(177, 176, 216, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(225, 216, 232, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(100, 91, 178, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(26deg, rgba(161, 141, 179, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-023 · Лавандовая дымка — сатиновый
- **Основа:** #CBBFE3.
- **Поддерживающие цвета:** #A49CC9, #CBB4DA; световой акцент #E6DCEA; цвет узора #875FB4.
- **Градиент:** linear-gradient(148deg, rgba(164, 156, 201, 0.22) 0%, rgba(203, 180, 218, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(230, 220, 234, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(135, 95, 180, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(72deg, rgba(164, 145, 182, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-024 · Лавандовая дымка — глубокий
- **Основа:** #CEC3E5.
- **Поддерживающие цвета:** #B6A0CC, #B9B8DC; световой акцент #EBE0ED; цвет узора #A864B6.
- **Градиент:** linear-gradient(318deg, rgba(182, 160, 204, 0.26) 0%, rgba(185, 184, 220, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(235, 224, 237, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(168, 100, 182, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(118deg, rgba(167, 149, 184, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-025 · Лавандовая дымка — сумеречный
- **Основа:** #D2C7E7.
- **Поддерживающие цвета:** #ABA4CE, #D0BCDE; световой акцент #EFE3EE; цвет узора #8068B8.
- **Градиент:** linear-gradient(28deg, rgba(171, 164, 206, 0.24) 0%, rgba(208, 188, 222, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(239, 227, 238, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(128, 104, 184, 0.065) 25%, transparent 0 50%, rgba(128, 104, 184, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(164deg, rgba(170, 152, 186, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-026 · Малиновый нектар — тихий
- **Основа:** #DE85B1.
- **Поддерживающие цвета:** #C75FA2, #D57A8F; световой акцент #DEA9BE; цвет узора #A3316A.
- **Градиент:** linear-gradient(118deg, rgba(199, 95, 162, 0.28) 0%, rgba(213, 122, 143, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(222, 169, 190, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(163, 49, 106, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(163, 49, 106, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-027 · Малиновый нектар — дымчатый
- **Основа:** #E089B5.
- **Поддерживающие цвета:** #C86485, #D67EC5; световой акцент #DFADBA; цвет узора #A83242.
- **Градиент:** linear-gradient(205deg, rgba(200, 100, 133, 0.19) 0%, rgba(214, 126, 197, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(223, 173, 186, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(168, 50, 66, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(168, 50, 66, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(111deg, rgba(180, 89, 116, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-028 · Малиновый нектар — сатиновый
- **Основа:** #E18EB8.
- **Поддерживающие цвета:** #CA68A8, #D88397; световой акцент #E1B2B7; цвет узора #AD3484.
- **Градиент:** linear-gradient(148deg, rgba(202, 104, 168, 0.22) 0%, rgba(216, 131, 151, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(225, 178, 183, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(173, 52, 132, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(173, 52, 132, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-029 · Малиновый нектар — глубокий
- **Основа:** #E293BB.
- **Поддерживающие цвета:** #CC6D8C, #D988C9; световой акцент #E3B9B6; цвет узора #B2355A.
- **Градиент:** linear-gradient(318deg, rgba(204, 109, 140, 0.26) 0%, rgba(217, 136, 201, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(227, 185, 182, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(178, 53, 90, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(23deg, rgba(184, 97, 123, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-030 · Малиновый нектар — сумеречный
- **Основа:** #E498BE.
- **Поддерживающие цвета:** #CD71AD, #DB8C9F; световой акцент #E4C3BB; цвет узора #B63F36.
- **Градиент:** linear-gradient(28deg, rgba(205, 113, 173, 0.24) 0%, rgba(219, 140, 159, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(228, 195, 187, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(182, 63, 54, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(182, 63, 54, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(182, 63, 54, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-031 · Персиковый шёлк — тихий
- **Основа:** #EDBDA9.
- **Поддерживающие цвета:** #DB8C7E, #E6C69B; световой акцент #EFD9CB; цвет узора #D03737.
- **Градиент:** linear-gradient(118deg, rgba(219, 140, 126, 0.28) 0%, rgba(230, 198, 155, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(239, 217, 203, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(208, 55, 55, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-032 · Персиковый шёлк — дымчатый
- **Основа:** #EEC1AE.
- **Поддерживающие цвета:** #DCAC83, #E7A0A0; световой акцент #F0E2D0; цвет узора #D1733C.
- **Градиент:** linear-gradient(205deg, rgba(220, 172, 131, 0.19) 0%, rgba(231, 160, 160, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(240, 226, 208, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(209, 115, 60, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(16deg, rgba(204, 160, 117, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-033 · Персиковый шёлк — сатиновый
- **Основа:** #EFC5B3.
- **Поддерживающие цвета:** #DD9588, #E9CBA5; световой акцент #F2E9D4; цвет узора #D2AC41.
- **Градиент:** linear-gradient(148deg, rgba(221, 149, 136, 0.22) 0%, rgba(233, 203, 165, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(242, 233, 212, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(210, 172, 65, 0.065) 25%, transparent 0 50%, rgba(210, 172, 65, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-034 · Персиковый шёлк — глубокий
- **Основа:** #F0C9B8.
- **Поддерживающие цвета:** #DFB38C, #EAAAAA; световой акцент #F3EFD9; цвет узора #D46246.
- **Градиент:** linear-gradient(318deg, rgba(223, 179, 140, 0.26) 0%, rgba(234, 170, 170, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(243, 239, 217, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(212, 98, 70, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(108deg, rgba(207, 166, 125, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-035 · Персиковый шёлк — сумеречный
- **Основа:** #F1CDBD.
- **Поддерживающие цвета:** #E09D91, #EBD1AF; световой акцент #F4F4DE; цвет узора #D5994B.
- **Градиент:** linear-gradient(28deg, rgba(224, 157, 145, 0.24) 0%, rgba(235, 209, 175, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(244, 244, 222, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(213, 153, 75, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-036 · Мятное цветение — тихий
- **Основа:** #A8DAC4.
- **Поддерживающие цвета:** #86BE9E, #9ECFC7; световой акцент #C7DED6; цвет узора #4EA599.
- **Градиент:** linear-gradient(118deg, rgba(134, 190, 158, 0.28) 0%, rgba(158, 207, 199, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(199, 222, 214, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(78, 165, 153, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(78, 165, 153, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-037 · Мятное цветение — дымчатый
- **Основа:** #ACDCC7.
- **Поддерживающие цвета:** #8AC0B2, #A2D1AF; световой акцент #CBE0DC; цвет узора #50A96E.
- **Градиент:** linear-gradient(205deg, rgba(138, 192, 178, 0.19) 0%, rgba(162, 209, 175, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(203, 224, 220, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(80, 169, 110, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(101deg, rgba(129, 171, 161, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-038 · Мятное цветение — сатиновый
- **Основа:** #B0DDCA.
- **Поддерживающие цвета:** #8EC2A4, #A6D3CC; световой акцент #CFE3E2; цвет узора #52AD92.
- **Градиент:** linear-gradient(148deg, rgba(142, 194, 164, 0.22) 0%, rgba(166, 211, 204, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(207, 227, 226, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(82, 173, 146, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(82, 173, 146, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(82, 173, 146, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-039 · Мятное цветение — глубокий
- **Основа:** #B5DFCD.
- **Поддерживающие цвета:** #92C4B7, #AAD5B6; световой акцент #D3E3E5; цвет узора #56A9AF.
- **Градиент:** linear-gradient(318deg, rgba(146, 196, 183, 0.26) 0%, rgba(170, 213, 182, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(211, 227, 229, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(86, 169, 175, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(13deg, rgba(136, 176, 167, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-040 · Мятное цветение — сумеречный
- **Основа:** #B9E1D0.
- **Поддерживающие цвета:** #96C7AA, #AED7D0; световой акцент #D7E3E7; цвет узора #5AB189.
- **Градиент:** linear-gradient(28deg, rgba(150, 199, 170, 0.24) 0%, rgba(174, 215, 208, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(215, 227, 231, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(90, 177, 137, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-041 · Гортензия — тихий
- **Основа:** #99A4D9.
- **Поддерживающие цвета:** #768DBF, #958FCF; световой акцент #BABDDC; цвет узора #4252A1.
- **Градиент:** linear-gradient(118deg, rgba(118, 141, 191, 0.28) 0%, rgba(149, 143, 207, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(186, 189, 220, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(66, 82, 161, 0.065) 25%, transparent 0 50%, rgba(66, 82, 161, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(140deg, rgba(111, 109, 169, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-042 · Гортензия — дымчатый
- **Основа:** #9DA8DB.
- **Поддерживающие цвета:** #7B7BC1, #93B0D1; световой акцент #C1BEDE; цвет узора #5744A6.
- **Градиент:** linear-gradient(205deg, rgba(123, 123, 193, 0.19) 0%, rgba(147, 176, 209, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(193, 190, 222, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(87, 68, 166, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(6deg, rgba(115, 113, 172, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-043 · Гортензия — сатиновый
- **Основа:** #A2ACDD.
- **Поддерживающие цвета:** #7F94C3, #9D97D3; световой акцент #C9C2E0; цвет узора #4667AA.
- **Градиент:** linear-gradient(148deg, rgba(127, 148, 195, 0.22) 0%, rgba(157, 151, 211, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(201, 194, 224, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(70, 103, 170, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(52deg, rgba(119, 117, 174, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-044 · Гортензия — глубокий
- **Основа:** #A6B0DE.
- **Поддерживающие цвета:** #8383C5, #9CB6D4; световой акцент #D1C6E2; цвет узора #4B47AF.
- **Градиент:** linear-gradient(318deg, rgba(131, 131, 197, 0.26) 0%, rgba(156, 182, 212, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(209, 198, 226, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(75, 71, 175, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(75, 71, 175, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(98deg, rgba(123, 121, 176, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-045 · Гортензия — сумеречный
- **Основа:** #ABB4E0.
- **Поддерживающие цвета:** #879BC7, #A5A0D6; световой акцент #D8CAE4; цвет узора #7349B3.
- **Градиент:** linear-gradient(28deg, rgba(135, 155, 199, 0.24) 0%, rgba(165, 160, 214, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(216, 202, 228, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(115, 73, 179, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(144deg, rgba(126, 125, 178, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-046 · Розовый гранит — тихий
- **Основа:** #CD969F.
- **Поддерживающие цвета:** #AF7789, #C2928D; световой акцент #D0B6B8; цвет узора #8C4868.
- **Градиент:** linear-gradient(118deg, rgba(175, 119, 137, 0.28) 0%, rgba(194, 146, 141, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(208, 182, 184, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(140, 72, 104, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(140, 72, 104, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(140, 72, 104, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-047 · Розовый гранит — дымчатый
- **Основа:** #CF9AA3.
- **Поддерживающие цвета:** #B17B7B, #C491A9; световой акцент #D3BCBA; цвет узора #904A51.
- **Градиент:** linear-gradient(205deg, rgba(177, 123, 123, 0.19) 0%, rgba(196, 145, 169, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(211, 188, 186, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(144, 74, 81, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(91deg, rgba(154, 117, 115, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-048 · Розовый гранит — сатиновый
- **Основа:** #D19EA6.
- **Поддерживающие цвета:** #B47E8F, #C69A95; световой акцент #D5C3BE; цвет узора #945F4C.
- **Градиент:** linear-gradient(148deg, rgba(180, 126, 143, 0.22) 0%, rgba(198, 154, 149, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(213, 195, 190, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(148, 95, 76, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-049 · Розовый гранит — глубокий
- **Основа:** #D3A2AA.
- **Поддерживающие цвета:** #B68282, #C899AF; световой акцент #D8CAC1; цвет узора #984E62.
- **Градиент:** linear-gradient(318deg, rgba(182, 130, 130, 0.26) 0%, rgba(200, 153, 175, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(216, 202, 193, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(152, 78, 98, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(152, 78, 98, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(3deg, rgba(159, 124, 122, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-050 · Розовый гранит — сумеречный
- **Основа:** #D5A6AE.
- **Поддерживающие цвета:** #B88696, #CAA19D; световой акцент #DAD0C5; цвет узора #9C5850.
- **Градиент:** linear-gradient(28deg, rgba(184, 134, 150, 0.24) 0%, rgba(202, 161, 157, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(218, 208, 197, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(156, 88, 80, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(156, 88, 80, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-051 · Жёлтая акация — тихий
- **Основа:** #E7D39A.
- **Поддерживающие цвета:** #D2AA72, #DFDF8E; световой акцент #E8E1BD; цвет узора #BBC033.
- **Градиент:** linear-gradient(118deg, rgba(210, 170, 114, 0.28) 0%, rgba(223, 223, 142, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(232, 225, 189, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(187, 192, 51, 0.065) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-052 · Жёлтая акация — дымчатый
- **Основа:** #E9D59F.
- **Поддерживающие цвета:** #D4CB77, #E0B493; световой акцент #EAE9C2; цвет узора #C57C34.
- **Градиент:** linear-gradient(205deg, rgba(212, 203, 119, 0.19) 0%, rgba(224, 180, 147, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(234, 233, 194, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(197, 124, 52, 0.065) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(197, 124, 52, 0.065) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(176deg, rgba(194, 188, 106, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-053 · Жёлтая акация — сатиновый
- **Основа:** #EAD7A4.
- **Поддерживающие цвета:** #D5B07B, #E2E298; световой акцент #E6EBC6; цвет узора #C9B636.
- **Градиент:** linear-gradient(148deg, rgba(213, 176, 123, 0.22) 0%, rgba(226, 226, 152, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(230, 235, 198, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(201, 182, 54, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-054 · Жёлтая акация — глубокий
- **Основа:** #EBD9A9.
- **Поддерживающие цвета:** #D7CE80, #E3BB9C; световой акцент #E3EDCB; цвет узора #A9CB3A.
- **Градиент:** linear-gradient(318deg, rgba(215, 206, 128, 0.26) 0%, rgba(227, 187, 156, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(227, 237, 203, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(169, 203, 58, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(88deg, rgba(198, 192, 115, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-055 · Жёлтая акация — сумеречный
- **Основа:** #ECDBAE.
- **Поддерживающие цвета:** #D8B585, #E5E5A1; световой акцент #E1EECF; цвет узора #CCA23F.
- **Градиент:** linear-gradient(28deg, rgba(216, 181, 133, 0.24) 0%, rgba(229, 229, 161, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(225, 238, 207, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(204, 162, 63, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-056 · Лотос — тихий
- **Основа:** #E0ACD7.
- **Поддерживающие цвета:** #C788C6, #D7A1BF; световой акцент #E4CBDE; цвет узора #B449A2.
- **Градиент:** linear-gradient(118deg, rgba(199, 136, 198, 0.28) 0%, rgba(215, 161, 191, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(228, 203, 222, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(180, 73, 162, 0.065) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-057 · Лотос — дымчатый
- **Основа:** #E2B0DA.
- **Поддерживающие цвета:** #C98CB4, #D2A5D8; световой акцент #E6CFDD; цвет узора #B64D7E.
- **Градиент:** linear-gradient(205deg, rgba(201, 140, 180, 0.19) 0%, rgba(210, 165, 216, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(230, 207, 221, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(182, 77, 126, 0.065) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(182, 77, 126, 0.065) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(81deg, rgba(181, 129, 162, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-058 · Лотос — сатиновый
- **Основа:** #E3B5DC.
- **Поддерживающие цвета:** #CB90CA, #DAA9C5; световой акцент #E8D3DC; цвет узора #B851B8.
- **Градиент:** linear-gradient(148deg, rgba(203, 144, 202, 0.22) 0%, rgba(218, 169, 197, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(232, 211, 220, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(184, 81, 184, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(184, 81, 184, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-059 · Лотос — глубокий
- **Основа:** #E5B9DE.
- **Поддерживающие цвета:** #CD94BA, #D6AEDC; световой акцент #EBD7DD; цвет узора #BA5695.
- **Градиент:** linear-gradient(318deg, rgba(205, 148, 186, 0.26) 0%, rgba(214, 174, 220, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(235, 215, 221, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(186, 86, 149, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(186, 86, 149, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(173deg, rgba(186, 137, 168, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-060 · Лотос — сумеречный
- **Основа:** #E7BDE0.
- **Поддерживающие цвета:** #CF98CE, #DEB2CB; световой акцент #EDDBDE; цвет узора #BC5A74.
- **Градиент:** linear-gradient(28deg, rgba(207, 152, 206, 0.24) 0%, rgba(222, 178, 203, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(237, 219, 222, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(188, 90, 116, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-061 · Лист инжира — тихий
- **Основа:** #9DD495.
- **Поддерживающие цвета:** #87B774, #8BC893; световой акцент #B7D6B6; цвет узора #679643.
- **Градиент:** linear-gradient(118deg, rgba(135, 183, 116, 0.28) 0%, rgba(139, 200, 147, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(183, 214, 182, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(103, 150, 67, 0.065) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(120deg, rgba(108, 161, 111, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-062 · Лист инжира — дымчатый
- **Основа:** #A1D599.
- **Поддерживающие цвета:** #78B97A, #A9CA8F; световой акцент #BAD8BD; цвет узора #4B9A45.
- **Градиент:** linear-gradient(205deg, rgba(120, 185, 122, 0.19) 0%, rgba(169, 202, 143, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(186, 216, 189, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(75, 154, 69, 0.065) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(166deg, rgba(111, 163, 115, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-063 · Лист инжира — сатиновый
- **Основа:** #A5D79D.
- **Поддерживающие цвета:** #8EBB7C, #93CC9B; световой акцент #BEDAC5; цвет узора #479E61.
- **Градиент:** linear-gradient(148deg, rgba(142, 187, 124, 0.22) 0%, rgba(147, 204, 155, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(190, 218, 197, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(71, 158, 97, 0.065) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(32deg, rgba(115, 165, 118, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-064 · Лист инжира — глубокий
- **Основа:** #A9D9A2.
- **Поддерживающие цвета:** #80BD82, #AFCE98; световой акцент #C2DCCD; цвет узора #5EA349.
- **Градиент:** linear-gradient(318deg, rgba(128, 189, 130, 0.26) 0%, rgba(175, 206, 152, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(194, 220, 205, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(94, 163, 73, 0.065) 25%, transparent 0 50%, rgba(94, 163, 73, 0.065) 0 75%, transparent 0); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(78deg, rgba(119, 168, 122, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-065 · Лист инжира — сумеречный
- **Основа:** #ADDBA6.
- **Поддерживающие цвета:** #95C084, #9CD0A3; световой акцент #C6DFD4; цвет узора #4BA757.
- **Градиент:** linear-gradient(28deg, rgba(149, 192, 132, 0.24) 0%, rgba(156, 208, 163, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(198, 223, 212, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(75, 167, 87, 0.065) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(124deg, rgba(122, 170, 126, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### BLO-066 · Васильковый сад — тихий
- **Основа:** #97B2E0.
- **Поддерживающие цвета:** #729FC8, #8C94D7; световой акцент #BAC4E1; цвет узора #3A42AE.
- **Градиент:** linear-gradient(118deg, rgba(114, 159, 200, 0.28) 0%, rgba(140, 148, 215, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(186, 196, 225, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(58, 66, 174, 0.065) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(58, 66, 174, 0.065) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### BLO-067 · Васильковый сад — дымчатый
- **Основа:** #9CB5E1.
- **Поддерживающие цвета:** #7687CA, #91C0D8; световой акцент #BEC2E3; цвет узора #3C83B3.
- **Градиент:** linear-gradient(205deg, rgba(118, 135, 202, 0.19) 0%, rgba(145, 192, 216, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(190, 194, 227, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(60, 131, 179, 0.065) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(60, 131, 179, 0.065) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(71deg, rgba(107, 120, 182, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### BLO-068 · Васильковый сад — сатиновый
- **Основа:** #A1B9E3.
- **Поддерживающие цвета:** #7BA5CC, #959CDA; световой акцент #C3C2E5; цвет узора #3D5AB8.
- **Градиент:** linear-gradient(148deg, rgba(123, 165, 204, 0.22) 0%, rgba(149, 156, 218, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(195, 194, 229, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(61, 90, 184, 0.065) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### BLO-069 · Васильковый сад — глубокий
- **Основа:** #A5BCE4.
- **Поддерживающие цвета:** #7F8FCD, #9AC6DB; световой акцент #CDC7E7; цвет узора #4F3FBC.
- **Градиент:** linear-gradient(318deg, rgba(127, 143, 205, 0.26) 0%, rgba(154, 198, 219, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(205, 199, 231, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(79, 63, 188, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(79, 63, 188, 0.065) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(79, 63, 188, 0.065) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(163deg, rgba(116, 127, 186, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### BLO-070 · Васильковый сад — сумеречный
- **Основа:** #AAC0E6.
- **Поддерживающие цвета:** #84ABCF, #9EA5DD; световой акцент #D5CBE9; цвет узора #4174C0.
- **Градиент:** linear-gradient(28deg, rgba(132, 171, 207, 0.24) 0%, rgba(158, 165, 221, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(213, 203, 233, 0.19) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(65, 116, 192, 0.065) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.


## Opulence — Роскошь — 70 композиций

### OPU-001 · Изумрудная галерея — тихий
- **Основа:** #184F37.
- **Поддерживающие цвета:** #2B6F47, #339081; световой акцент #45A183; цвет узора #12361C.
- **Градиент:** linear-gradient(118deg, rgba(43, 111, 71, 0.28) 0%, rgba(51, 144, 129, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(69, 161, 131, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(18, 54, 28, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(0deg, rgba(61, 124, 109, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-002 · Изумрудная галерея — дымчатый
- **Основа:** #19533A.
- **Поддерживающие цвета:** #2C7260, #34944D; световой акцент #47A593; цвет узора #133A2C.
- **Градиент:** linear-gradient(205deg, rgba(44, 114, 96, 0.19) 0%, rgba(52, 148, 77, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(71, 165, 147, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(19, 58, 44, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(46deg, rgba(62, 127, 112, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-003 · Изумрудная галерея — сатиновый
- **Основа:** #1A563C.
- **Поддерживающие цвета:** #2E764C, #359787; световой акцент #48A8A5; цвет узора #143D3D.
- **Градиент:** linear-gradient(148deg, rgba(46, 118, 76, 0.22) 0%, rgba(53, 151, 135, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(72, 168, 165, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(20, 61, 61, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(20, 61, 61, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(92deg, rgba(64, 130, 114, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-004 · Изумрудная галерея — глубокий
- **Основа:** #1B5A3F.
- **Поддерживающие цвета:** #2F7965, #369A51; световой акцент #49A0AB; цвет узора #16412A.
- **Градиент:** linear-gradient(318deg, rgba(47, 121, 101, 0.26) 0%, rgba(54, 154, 81, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(73, 160, 171, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(22, 65, 42, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(138deg, rgba(65, 133, 117, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-005 · Изумрудная галерея — сумеречный
- **Основа:** #1C5D41.
- **Поддерживающие цвета:** #307C50, #379E8D; световой акцент #4B94AE; цвет узора #17443D.
- **Градиент:** linear-gradient(28deg, rgba(48, 124, 80, 0.24) 0%, rgba(55, 158, 141, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(75, 148, 174, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(23, 68, 61, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(4deg, rgba(67, 136, 120, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-006 · Сапфировый зал — тихий
- **Основа:** #132549.
- **Поддерживающие цвета:** #25476A, #2C338C; световой акцент #3E549F; цвет узора #0E0F30.
- **Градиент:** linear-gradient(118deg, rgba(37, 71, 106, 0.28) 0%, rgba(44, 51, 140, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(62, 84, 159, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(14, 15, 48, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-007 · Сапфировый зал — дымчатый
- **Основа:** #14274D.
- **Поддерживающие цвета:** #27326E, #2D6C90; световой акцент #3F47A2; цвет узора #0F2433.
- **Градиент:** linear-gradient(205deg, rgba(39, 50, 110, 0.19) 0%, rgba(45, 108, 144, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(63, 71, 162, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(15, 36, 51, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(131deg, rgba(55, 65, 124, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-008 · Сапфировый зал — сатиновый
- **Основа:** #152951.
- **Поддерживающие цвета:** #284B71, #2F3593; световой акцент #4740A5; цвет узора #101837.
- **Градиент:** linear-gradient(148deg, rgba(40, 75, 113, 0.22) 0%, rgba(47, 53, 147, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(71, 64, 165, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(16, 24, 55, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(16, 24, 55, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-009 · Сапфировый зал — глубокий
- **Основа:** #162B54.
- **Поддерживающие цвета:** #293675, #307197; световой акцент #5842A9; цвет узора #18113B.
- **Градиент:** linear-gradient(318deg, rgba(41, 54, 117, 0.26) 0%, rgba(48, 113, 151, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(88, 66, 169, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(24, 17, 59, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(24, 17, 59, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(43deg, rgba(58, 68, 130, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-010 · Сапфировый зал — сумеречный
- **Основа:** #172D58.
- **Поддерживающие цвета:** #2A5078, #31389A; световой акцент #6943AC; цвет узора #13223E.
- **Градиент:** linear-gradient(28deg, rgba(42, 80, 120, 0.24) 0%, rgba(49, 56, 154, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(105, 67, 172, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(19, 34, 62, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(19, 34, 62, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-011 · Бирюзовая патина — тихий
- **Основа:** #1D5452.
- **Поддерживающие цвета:** #337166, #3B7D92; световой акцент #4F9CA1; цвет узора #173B3A.
- **Градиент:** linear-gradient(118deg, rgba(51, 113, 102, 0.28) 0%, rgba(59, 125, 146, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(79, 156, 161, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(23, 59, 58, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(23, 59, 58, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-012 · Бирюзовая патина — дымчатый
- **Основа:** #1F5755.
- **Поддерживающие цвета:** #346C74, #3D9577; световой акцент #5192A4; цвет узора #18323F.
- **Градиент:** linear-gradient(205deg, rgba(52, 108, 116, 0.19) 0%, rgba(61, 149, 119, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(81, 146, 164, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(24, 50, 63, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(36deg, rgba(72, 118, 128, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-013 · Бирюзовая патина — сатиновый
- **Основа:** #205B59.
- **Поддерживающие цвета:** #36786C, #3E8398; световой акцент #5288A7; цвет узора #1A423A.
- **Градиент:** linear-gradient(148deg, rgba(54, 120, 108, 0.22) 0%, rgba(62, 131, 152, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(82, 136, 167, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(26, 66, 58, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-014 · Бирюзовая патина — глубокий
- **Основа:** #215E5C.
- **Поддерживающие цвета:** #37727B, #3F9B7D; световой акцент #547EAB; цвет узора #1B3E45.
- **Градиент:** linear-gradient(318deg, rgba(55, 114, 123, 0.26) 0%, rgba(63, 155, 125, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(84, 126, 171, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(27, 62, 69, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(128deg, rgba(75, 124, 133, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-015 · Бирюзовая патина — сумеречный
- **Основа:** #22615F.
- **Поддерживающие цвета:** #397E71, #41899F; световой акцент #5773AC; цвет узора #1C3149.
- **Градиент:** linear-gradient(28deg, rgba(57, 126, 113, 0.24) 0%, rgba(65, 137, 159, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(87, 115, 172, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(28, 49, 73, 0.075) 25%, transparent 0 50%, rgba(28, 49, 73, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-016 · Аметистовая ночь — тихий
- **Основа:** #371849.
- **Поддерживающие цвета:** #492D68, #803589; световой акцент #844899; цвет узора #1C1231.
- **Градиент:** linear-gradient(118deg, rgba(73, 45, 104, 0.28) 0%, rgba(128, 53, 137, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(132, 72, 153, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(28, 18, 49, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(28, 18, 49, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-017 · Аметистовая ночь — дымчатый
- **Основа:** #3A1A4D.
- **Поддерживающие цвета:** #5F2E6B, #53368C; световой акцент #934A9C; цвет узора #2B1334.
- **Градиент:** linear-gradient(205deg, rgba(95, 46, 107, 0.19) 0%, rgba(83, 54, 140, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(147, 74, 156, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(43, 19, 52, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(43, 19, 52, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(121deg, rgba(110, 64, 120, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-018 · Аметистовая ночь — сатиновый
- **Основа:** #3D1B50.
- **Поддерживающие цвета:** #4E2F6F, #86388F; световой акцент #A04B9D; цвет узора #381535.
- **Градиент:** linear-gradient(148deg, rgba(78, 47, 111, 0.22) 0%, rgba(134, 56, 143, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(160, 75, 157, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(56, 21, 53, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(56, 21, 53, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-019 · Аметистовая ночь — глубокий
- **Основа:** #3F1C54.
- **Поддерживающие цвета:** #653172, #573993; световой акцент #A34D93; цвет узора #2A163B.
- **Градиент:** linear-gradient(318deg, rgba(101, 49, 114, 0.26) 0%, rgba(87, 57, 147, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(163, 77, 147, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(42, 22, 59, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(33deg, rgba(116, 68, 126, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-020 · Аметистовая ночь — сумеречный
- **Основа:** #421D57.
- **Поддерживающие цвета:** #533275, #8D3A96; световой акцент #A64E89; цвет узора #3B173F.
- **Градиент:** linear-gradient(28deg, rgba(83, 50, 117, 0.24) 0%, rgba(141, 58, 150, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(166, 78, 137, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(59, 23, 63, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(59, 23, 63, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(59, 23, 63, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-021 · Рубиновый атлас — тихий
- **Основа:** #511620.
- **Поддерживающие цвета:** #72283F, #94392F; световой акцент #A64147; цвет узора #381611.
- **Градиент:** linear-gradient(118deg, rgba(114, 40, 63, 0.28) 0%, rgba(148, 57, 47, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(166, 65, 71, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(56, 22, 17, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(160deg, rgba(127, 60, 57, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-022 · Рубиновый атлас — дымчатый
- **Основа:** #551721.
- **Поддерживающие цвета:** #752929, #983060; световой акцент #A94A42; цвет узора #3B1222.
- **Градиент:** linear-gradient(205deg, rgba(117, 41, 41, 0.19) 0%, rgba(152, 48, 96, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(169, 74, 66, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(59, 18, 34, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(26deg, rgba(131, 61, 59, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-023 · Рубиновый атлас — сатиновый
- **Основа:** #591822.
- **Поддерживающие цвета:** #792A43, #9B3C31; световой акцент #AD5C43; цвет узора #3F1314.
- **Градиент:** linear-gradient(148deg, rgba(121, 42, 67, 0.22) 0%, rgba(155, 60, 49, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(173, 92, 67, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(63, 19, 20, 0.075) 25%, transparent 0 50%, rgba(63, 19, 20, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(72deg, rgba(134, 63, 60, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-024 · Рубиновый атлас — глубокий
- **Основа:** #5C1924.
- **Поддерживающие цвета:** #7C2C2C, #9F3265; световой акцент #B06E44; цвет узора #422314.
- **Градиент:** linear-gradient(318deg, rgba(124, 44, 44, 0.26) 0%, rgba(159, 50, 101, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(176, 110, 68, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(66, 35, 20, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(118deg, rgba(137, 64, 62, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-025 · Рубиновый атлас — сумеречный
- **Основа:** #601925.
- **Поддерживающие цвета:** #802D47, #A23E33; световой акцент #B38046; цвет узора #46151F.
- **Градиент:** linear-gradient(28deg, rgba(128, 45, 71, 0.24) 0%, rgba(162, 62, 51, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(179, 128, 70, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(70, 21, 31, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(164deg, rgba(140, 65, 63, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-026 · Бронзовый шёлк — тихий
- **Основа:** #54391D.
- **Поддерживающие цвета:** #714933, #927D3B; световой акцент #A1814F; цвет узора #3B2917.
- **Градиент:** linear-gradient(118deg, rgba(113, 73, 51, 0.28) 0%, rgba(146, 125, 59, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(161, 129, 79, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(59, 41, 23, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(59, 41, 23, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-027 · Бронзовый шёлк — дымчатый
- **Основа:** #573B1F.
- **Поддерживающие цвета:** #745F34, #954E3D; световой акцент #A49051; цвет узора #3F3A18.
- **Градиент:** linear-gradient(205deg, rgba(116, 95, 52, 0.19) 0%, rgba(149, 78, 61, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(164, 144, 81, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(63, 58, 24, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(111deg, rgba(128, 111, 72, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-028 · Бронзовый шёлк — сатиновый
- **Основа:** #5B3D20.
- **Поддерживающие цвета:** #784D36, #98833E; световой акцент #A79F52; цвет узора #42271A.
- **Градиент:** linear-gradient(148deg, rgba(120, 77, 54, 0.22) 0%, rgba(152, 131, 62, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(167, 159, 82, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(66, 39, 26, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(66, 39, 26, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(66, 39, 26, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-029 · Бронзовый шёлк — глубокий
- **Основа:** #5E3F21.
- **Поддерживающие цвета:** #7B6437, #9B523F; световой акцент #A6AB54; цвет узора #45391B.
- **Градиент:** linear-gradient(318deg, rgba(123, 100, 55, 0.26) 0%, rgba(155, 82, 63, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(166, 171, 84, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(69, 57, 27, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(23deg, rgba(133, 116, 75, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-030 · Бронзовый шёлк — сумеречный
- **Основа:** #614222.
- **Поддерживающие цвета:** #7E5139, #9F8941; световой акцент #9BAC57; цвет узора #46491C.
- **Градиент:** linear-gradient(28deg, rgba(126, 81, 57, 0.24) 0%, rgba(159, 137, 65, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(155, 172, 87, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(70, 73, 28, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-031 · Павлиний нефрит — тихий
- **Основа:** #144840.
- **Поддерживающие цвета:** #276954, #2E818A; световой акцент #409C96; цвет узора #0F2F20.
- **Градиент:** linear-gradient(118deg, rgba(39, 105, 84, 0.28) 0%, rgba(46, 129, 138, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(64, 156, 150, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(15, 47, 32, 0.075) 25%, transparent 0 50%, rgba(15, 47, 32, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-032 · Павлиний нефрит — дымчатый
- **Основа:** #154C43.
- **Поддерживающие цвета:** #286C6C, #2F8E62; световой акцент #4198A0; цвет узора #10332F.
- **Градиент:** linear-gradient(205deg, rgba(40, 108, 108, 0.19) 0%, rgba(47, 142, 98, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(65, 152, 160, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(16, 51, 47, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(16deg, rgba(57, 120, 122, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-033 · Павлиний нефрит — сатиновый
- **Основа:** #165046.
- **Поддерживающие цвета:** #297059, #308891; световой акцент #438CA3; цвет узора #112C36.
- **Градиент:** linear-gradient(148deg, rgba(41, 112, 89, 0.22) 0%, rgba(48, 136, 145, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(67, 140, 163, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(17, 44, 54, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-034 · Павлиний нефрит — глубокий
- **Основа:** #175349.
- **Поддерживающие цвета:** #2B7373, #329567; световой акцент #4481A6; цвет узора #123A2F.
- **Градиент:** linear-gradient(318deg, rgba(43, 115, 115, 0.26) 0%, rgba(50, 149, 103, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(68, 129, 166, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(18, 58, 47, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(18, 58, 47, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(108deg, rgba(60, 126, 128, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-035 · Павлиний нефрит — сумеречный
- **Основа:** #18574C.
- **Поддерживающие цвета:** #2C765F, #338E98; световой акцент #4574A9; цвет узора #13393D.
- **Градиент:** linear-gradient(28deg, rgba(44, 118, 95, 0.24) 0%, rgba(51, 142, 152, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(69, 116, 169, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(19, 57, 61, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-036 · Кобальтовый бархат — тихий
- **Основа:** #101843.
- **Поддерживающие цвета:** #203666, #302688; световой акцент #373D9B; цвет узора #0F0B29.
- **Градиент:** linear-gradient(118deg, rgba(32, 54, 102, 0.28) 0%, rgba(48, 38, 136, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(55, 61, 155, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(15, 11, 41, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(15, 11, 41, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(15, 11, 41, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-037 · Кобальтовый бархат — дымчатый
- **Основа:** #111A47.
- **Поддерживающие цвета:** #212169, #27568C; световой акцент #40389F; цвет узора #0C192D.
- **Градиент:** linear-gradient(205deg, rgba(33, 33, 105, 0.19) 0%, rgba(39, 86, 140, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(64, 56, 159, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(12, 25, 45, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(101deg, rgba(51, 49, 120, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-038 · Кобальтовый бархат — сатиновый
- **Основа:** #111B4A.
- **Поддерживающие цвета:** #223A6D, #33288F; световой акцент #5239A2; цвет узора #0D0E30.
- **Градиент:** linear-gradient(148deg, rgba(34, 58, 109, 0.22) 0%, rgba(51, 40, 143, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(82, 57, 162, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(13, 14, 48, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-039 · Кобальтовый бархат — глубокий
- **Основа:** #121C4E.
- **Поддерживающие цвета:** #232370, #295B93; световой акцент #633AA6; цвет узора #1B0E34.
- **Градиент:** linear-gradient(318deg, rgba(35, 35, 112, 0.26) 0%, rgba(41, 91, 147, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(99, 58, 166, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(27, 14, 52, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(27, 14, 52, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(13deg, rgba(54, 52, 126, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-040 · Кобальтовый бархат — сумеречный
- **Основа:** #131E52.
- **Поддерживающие цвета:** #243E74, #352A96; световой акцент #763BA9; цвет узора #0F1738.
- **Градиент:** linear-gradient(28deg, rgba(36, 62, 116, 0.24) 0%, rgba(53, 42, 150, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(118, 59, 169, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(15, 23, 56, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(15, 23, 56, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-041 · Малахитовая глубина — тихий
- **Основа:** #184528.
- **Поддерживающие цвета:** #2D6338, #368367; световой акцент #49946C; цвет узора #112D1B.
- **Градиент:** linear-gradient(118deg, rgba(45, 99, 56, 0.28) 0%, rgba(54, 131, 103, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(73, 148, 108, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(17, 45, 27, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(140deg, rgba(63, 112, 90, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-042 · Малахитовая глубина — дымчатый
- **Основа:** #19482A.
- **Поддерживающие цвета:** #2E664C, #37863C; световой акцент #4A9779; цвет узора #133028.
- **Градиент:** linear-gradient(205deg, rgba(46, 102, 76, 0.19) 0%, rgba(55, 134, 60, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(74, 151, 121, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(19, 48, 40, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(19, 48, 40, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(6deg, rgba(64, 115, 93, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-043 · Малахитовая глубина — сатиновый
- **Основа:** #1B4B2C.
- **Поддерживающие цвета:** #2F6A3C, #388A6C; световой акцент #4C9A88; цвет узора #14331A.
- **Градиент:** linear-gradient(148deg, rgba(47, 106, 60, 0.22) 0%, rgba(56, 138, 108, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(76, 154, 136, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(20, 51, 26, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(52deg, rgba(66, 118, 95, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-044 · Малахитовая глубина — глубокий
- **Основа:** #1C4F2E.
- **Поддерживающие цвета:** #316D51, #3A8D3F; световой акцент #4D9D96; цвет узора #153728.
- **Градиент:** linear-gradient(318deg, rgba(49, 109, 81, 0.26) 0%, rgba(58, 141, 63, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(77, 157, 150, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(21, 55, 40, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(98deg, rgba(68, 120, 98, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-045 · Малахитовая глубина — сумеречный
- **Основа:** #1D5230.
- **Поддерживающие цвета:** #327040, #3B9071; световой акцент #4F9BA0; цвет узора #173A38.
- **Градиент:** linear-gradient(28deg, rgba(50, 112, 64, 0.24) 0%, rgba(59, 144, 113, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(79, 155, 160, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(23, 58, 56, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(144deg, rgba(69, 123, 100, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-046 · Тёмный аквамарин — тихий
- **Основа:** #153B43.
- **Поддерживающие цвета:** #286262, #305F83; световой акцент #437F95; цвет узора #0F2A27.
- **Градиент:** linear-gradient(118deg, rgba(40, 98, 98, 0.28) 0%, rgba(48, 95, 131, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(67, 127, 149, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(15, 42, 39, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-047 · Тёмный аквамарин — дымчатый
- **Основа:** #163E46.
- **Поддерживающие цвета:** #2A5266, #32867B; световой акцент #447598; цвет узора #10272E.
- **Градиент:** linear-gradient(205deg, rgba(42, 82, 102, 0.19) 0%, rgba(50, 134, 123, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(68, 117, 152, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(16, 39, 46, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(16, 39, 46, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(91deg, rgba(59, 94, 115, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-048 · Тёмный аквамарин — сатиновый
- **Основа:** #17414A.
- **Поддерживающие цвета:** #2B6869, #33648A; световой акцент #466B9B; цвет узора #111E31.
- **Градиент:** linear-gradient(148deg, rgba(43, 104, 105, 0.22) 0%, rgba(51, 100, 138, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(70, 107, 155, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(17, 30, 49, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(17, 30, 49, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-049 · Тёмный аквамарин — глубокий
- **Основа:** #18444D.
- **Поддерживающие цвета:** #2C576C, #348D81; световой акцент #47609E; цвет узора #123234.
- **Градиент:** linear-gradient(318deg, rgba(44, 87, 108, 0.26) 0%, rgba(52, 141, 129, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(71, 96, 158, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(18, 50, 52, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(18, 50, 52, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(3deg, rgba(62, 99, 121, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-050 · Тёмный аквамарин — сумеречный
- **Основа:** #194751.
- **Поддерживающие цвета:** #2E6E70, #356990; световой акцент #4854A1; цвет узора #142838.
- **Градиент:** linear-gradient(28deg, rgba(46, 110, 112, 0.24) 0%, rgba(53, 105, 144, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(72, 84, 161, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(20, 40, 56, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-051 · Пурпурный обсидиан — тихий
- **Основа:** #37163C.
- **Поддерживающие цвета:** #4D2B5B, #7A3471; световой акцент #88478B; цвет узора #250F21.
- **Градиент:** linear-gradient(118deg, rgba(77, 43, 91, 0.28) 0%, rgba(122, 52, 113, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(136, 71, 139, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** радиальные лучи; repeating-conic-gradient(from 8deg at 50% 50%, rgba(37, 15, 33, 0.075) 0deg 0.6deg, transparent 0.6deg 15deg); background-size: 190px 190px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-052 · Пурпурный обсидиан — дымчатый
- **Основа:** #3A1840.
- **Поддерживающие цвета:** #5E2C5C, #5E367D; световой акцент #8E4986; цвет узора #1F1028.
- **Градиент:** linear-gradient(205deg, rgba(94, 44, 92, 0.19) 0%, rgba(94, 54, 125, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(142, 73, 134, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** диагональная вуаль; repeating-linear-gradient(135deg, rgba(31, 16, 40, 0.075) 0 1px, transparent 1px 17px); background-size: 17px 17px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(176deg, rgba(106, 62, 103, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-053 · Пурпурный обсидиан — сатиновый
- **Основа:** #3D1943.
- **Поддерживающие цвета:** #532E61, #813777; световой акцент #914B7E; цвет узора #2B122B.
- **Градиент:** linear-gradient(148deg, rgba(83, 46, 97, 0.22) 0%, rgba(129, 55, 119, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(145, 75, 126, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(43, 18, 43, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-054 · Пурпурный обсидиан — глубокий
- **Основа:** #401A46.
- **Поддерживающие цвета:** #642F62, #633884; световой акцент #944C76; цвет узора #2F1325.
- **Градиент:** linear-gradient(318deg, rgba(100, 47, 98, 0.26) 0%, rgba(99, 56, 132, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(148, 76, 118, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(47, 19, 37, 0.075) 25%, transparent 0 50%, rgba(47, 19, 37, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(88deg, rgba(112, 66, 109, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-055 · Пурпурный обсидиан — сумеречный
- **Основа:** #441B4A.
- **Поддерживающие цвета:** #583167, #873A7D; световой акцент #974E6D; цвет узора #2D1432.
- **Градиент:** linear-gradient(28deg, rgba(88, 49, 103, 0.24) 0%, rgba(135, 58, 125, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(151, 78, 109, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(45, 20, 50, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-056 · Старое золото — тихий
- **Основа:** #50401C.
- **Поддерживающие цвета:** #6E5331, #8E8B3A; световой акцент #9E8E4E; цвет узора #382E16.
- **Градиент:** linear-gradient(118deg, rgba(110, 83, 49, 0.28) 0%, rgba(142, 139, 58, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(158, 142, 78, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** переплетение; repeating-linear-gradient(45deg, rgba(56, 46, 22, 0.075) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(56, 46, 22, 0.075) 0 1px, transparent 1px 9px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-057 · Старое золото — дымчатый
- **Основа:** #53431D.
- **Поддерживающие цвета:** #716933, #915E3B; световой акцент #A19D4F; цвет узора #393B17.
- **Градиент:** linear-gradient(205deg, rgba(113, 105, 51, 0.19) 0%, rgba(145, 94, 59, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(161, 157, 79, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шевроны; repeating-linear-gradient(135deg, transparent 0 11px, rgba(57, 59, 23, 0.075) 11px 12px, transparent 12px 23px), repeating-linear-gradient(45deg, transparent 0 11px, rgba(57, 59, 23, 0.075) 11px 12px, transparent 12px 23px); background-size: 23px 23px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(81deg, rgba(124, 119, 70, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-058 · Старое золото — сатиновый
- **Основа:** #57461E.
- **Поддерживающие цвета:** #745734, #94923D; световой акцент #9CA451; цвет узора #3E2D18.
- **Градиент:** linear-gradient(148deg, rgba(116, 87, 52, 0.22) 0%, rgba(148, 146, 61, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(156, 164, 81, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(62, 45, 24, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-059 · Старое золото — глубокий
- **Основа:** #5A4920.
- **Поддерживающие цвета:** #776F36, #98623E; световой акцент #92A752; цвет узора #423E1A.
- **Градиент:** linear-gradient(318deg, rgba(119, 111, 54, 0.26) 0%, rgba(152, 98, 62, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(146, 167, 82, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(66, 62, 26, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(66, 62, 26, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(66, 62, 26, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(173deg, rgba(130, 125, 73, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-060 · Старое золото — сумеречный
- **Основа:** #5E4B21.
- **Поддерживающие цвета:** #7A5C37, #9B983F; световой акцент #88AA54; цвет узора #3A451B.
- **Градиент:** linear-gradient(28deg, rgba(122, 92, 55, 0.24) 0%, rgba(155, 152, 63, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(136, 170, 84, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(58, 69, 27, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-061 · Гранатовый лак — тихий
- **Основа:** #441714.
- **Поддерживающие цвета:** #64272C, #854B2F; световой акцент #974F41; цвет узора #2B0E15.
- **Градиент:** linear-gradient(118deg, rgba(100, 39, 44, 0.28) 0%, rgba(133, 75, 47, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(151, 79, 65, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** пыльца; radial-gradient(circle, rgba(43, 14, 21, 0.075) 0 1px, transparent 1.7px); background-size: 18px 18px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** repeating-linear-gradient(120deg, rgba(113, 71, 56, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-062 · Гранатовый лак — дымчатый
- **Основа:** #471915.
- **Поддерживающие цвета:** #673728, #883044; световой акцент #9A5E42; цвет узора #2E140F.
- **Градиент:** linear-gradient(205deg, rgba(103, 55, 40, 0.19) 0%, rgba(136, 48, 68, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(154, 94, 66, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** шахматная геометрия; conic-gradient(rgba(46, 20, 15, 0.075) 25%, transparent 0 50%, rgba(46, 20, 15, 0.075) 0 75%, transparent 0); background-size: 24px 24px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(166deg, rgba(117, 73, 57, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-063 · Гранатовый лак — сатиновый
- **Основа:** #4B1A16.
- **Поддерживающие цвета:** #6A292F, #8C4F31; световой акцент #9D6D43; цвет узора #322111.
- **Градиент:** linear-gradient(148deg, rgba(106, 41, 47, 0.22) 0%, rgba(140, 79, 49, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(157, 109, 67, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** полутон; radial-gradient(circle, rgba(50, 33, 17, 0.075) 0 1px, transparent 1.55px); background-size: 15px 15px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** repeating-linear-gradient(32deg, rgba(120, 75, 59, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-064 · Гранатовый лак — глубокий
- **Основа:** #4E1B17.
- **Поддерживающие цвета:** #6E3A2B, #8F3248; световой акцент #A07D45; цвет узора #351213.
- **Градиент:** linear-gradient(318deg, rgba(110, 58, 43, 0.26) 0%, rgba(143, 50, 72, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(160, 125, 69, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** тихие волны; repeating-linear-gradient(0deg, transparent 0 12px, rgba(53, 18, 19, 0.075) 12px 13px, transparent 13px 27px); background-size: 100% 27px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(78deg, rgba(123, 77, 60, 0.022) 0 1px, transparent 1px 6px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-065 · Гранатовый лак — сумеречный
- **Основа:** #521C18.
- **Поддерживающие цвета:** #712C32, #925333; световой акцент #A48E46; цвет узора #391F13.
- **Градиент:** linear-gradient(28deg, rgba(113, 44, 50, 0.24) 0%, rgba(146, 83, 51, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(164, 142, 70, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** координатная сетка; repeating-linear-gradient(0deg, rgba(57, 31, 19, 0.075) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(57, 31, 19, 0.075) 0 1px, transparent 1px 24px); background-size: 24px 24px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** repeating-linear-gradient(124deg, rgba(126, 79, 62, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** двухполюсное распределение света.

### OPU-066 · Лазурит и медь — тихий
- **Основа:** #18384F.
- **Поддерживающие цвета:** #2B5D6F, #335090; световой акцент #4572A1; цвет узора #121C36.
- **Градиент:** linear-gradient(118deg, rgba(43, 93, 111, 0.28) 0%, rgba(51, 80, 144, 0.15) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 12% 18%, rgba(69, 114, 161, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** смещённые точки; radial-gradient(circle, rgba(18, 28, 54, 0.075) 0 1.1px, transparent 1.8px); background-size: 22px 19px; background-position: 12% 18%; background-repeat: repeat; сценарий композиции — боковой свет.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** асимметричное боковое освещение.

### OPU-067 · Лазурит и медь — дымчатый
- **Основа:** #193B53.
- **Поддерживающие цвета:** #2C4972, #348894; световой акцент #4766A5; цвет узора #13333A.
- **Градиент:** linear-gradient(205deg, rgba(44, 73, 114, 0.19) 0%, rgba(52, 136, 148, 0.22) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 52% 42%, rgba(71, 102, 165, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** соты; repeating-linear-gradient(0deg, rgba(19, 51, 58, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(60deg, rgba(19, 51, 58, 0.075) 0 1px, transparent 1px 18px), repeating-linear-gradient(120deg, rgba(19, 51, 58, 0.075) 0 1px, transparent 1px 18px); background-size: 32px 32px; background-position: 52% 42%; background-repeat: repeat; сценарий композиции — орбитальный.
- **Фактура:** repeating-linear-gradient(71deg, rgba(62, 87, 127, 0.022) 0 1px, transparent 1px 8px).
- **Композиционный акцент:** направленная диагональная глубина.

### OPU-068 · Лазурит и медь — сатиновый
- **Основа:** #1A3D56.
- **Поддерживающие цвета:** #2E6276, #355497; световой акцент #4859A8; цвет узора #14273D.
- **Градиент:** linear-gradient(148deg, rgba(46, 98, 118, 0.22) 0%, rgba(53, 84, 151, 0.2) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 84% 14%, rgba(72, 89, 168, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** кольца; repeating-radial-gradient(circle, transparent 0 9px, rgba(20, 39, 61, 0.075) 9.5px 10.5px, transparent 11px 22px); background-size: 132px 132px; background-position: 84% 14%; background-repeat: repeat; сценарий композиции — диагональный.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** нижняя подсветка с открытой центральной зоной.

### OPU-069 · Лазурит и медь — глубокий
- **Основа:** #1B405A.
- **Поддерживающие цвета:** #2F4E79, #368F9A; световой акцент #494DAB; цвет узора #161941.
- **Градиент:** linear-gradient(318deg, rgba(47, 78, 121, 0.26) 0%, rgba(54, 143, 154, 0.14) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 18% 82%, rgba(73, 77, 171, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** топографические контуры; repeating-radial-gradient(ellipse at 50% 50%, transparent 0 13px, rgba(22, 25, 65, 0.075) 13.5px 14.5px, transparent 15px 29px); background-size: 148px 148px; background-position: 18% 82%; background-repeat: repeat; сценарий композиции — двухполюсный.
- **Фактура:** repeating-linear-gradient(163deg, rgba(65, 91, 133, 0.022) 0 1px, transparent 1px 11px).
- **Композиционный акцент:** орбитальный фокус вне геометрического центра.

### OPU-070 · Лазурит и медь — сумеречный
- **Основа:** #1C425D.
- **Поддерживающие цвета:** #30687C, #37589E; световой акцент #564BAE; цвет узора #173344.
- **Градиент:** linear-gradient(28deg, rgba(48, 104, 124, 0.24) 0%, rgba(55, 88, 158, 0.18) 58%, transparent 100%).
- **Свет:** radial-gradient(ellipse at 50% 105%, rgba(86, 75, 174, 0.24) 0%, transparent 68%); плавный спад к прозрачности.
- **Узор:** изометрия; repeating-linear-gradient(30deg, rgba(23, 51, 68, 0.075) 0 1px, transparent 1px 28px), repeating-linear-gradient(150deg, rgba(23, 51, 68, 0.075) 0 1px, transparent 1px 28px); background-size: 28px 28px; background-position: 50% 100%; background-repeat: repeat; сценарий композиции — нижний.
- **Фактура:** не добавляется — композиция намеренно оставлена чистой.
- **Композиционный акцент:** двухполюсное распределение света.

## 8. Критерии приёмки

- Ровно 280 записей: по 70 в VEL, SIL, BLO и OPU.
- У каждой записи есть уникальный ID, название, базовый HEX, поддерживающие цвета, градиентная композиция, световая геометрия и паттерн.
- Различия не сводятся к замене базового HEX: варьируются композиция, геометрия, масштаб, свет, ритм и фактура.
- Цветовые значения корректны; отсутствуют пустые параметры и неразрешённые обозначения вроде C4@8% или S.
- Нет фиксированного количества фоновых эффектов.
- Цвета компонентов содержимого не задаются.
- Ни одна запись не объявляется визуально проверенной без скриншота и протокола реального рендера в Obsidian.

## 9. История изменений

- **2026-12-27 · 3.0:** отменены фиксированная пятислойная модель и числовые ограничения; каталог пересобран как библиотека композиций с переменной структурой эффектов, расширенной геометрией, разными сценариями света и фактур.
- **2026-12-27 · 2.0:** прежняя пятислойная редакция; историческая, не нормативная.
