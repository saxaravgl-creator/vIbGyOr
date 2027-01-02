# VIBGYOR — первые 18 прототипов фоновых композиций

**Дата:** 2026-12-28  
**Статус:** проектные рецепты; структурная проверка выполнена, визуальная приёмка в Obsidian не выполнена.  
**Целевая ветка документа:** `feat/palette-browser`  
**Совместимый renderer:** `fix/background-engine-final-hardening` (Draft PR #7; не слит в целевую ветку).

## Архитектурная граница

Это не изменение плагина. Прототипы используют только существующую схему `BackgroundComposition` v1: три вида слоёв (`pattern`, `linear-gradient`, `radial-gradient`), 46 зарегистрированных pattern ID, существующие числовые параметры и пять поддерживаемых blend modes. Базовый цвет задаётся отдельно через `page-color`. Никаких новых CSS/SVG-функций, слоёв, renderer-кода, ресурсов или Snippet-правок.

Важное ограничение фактического renderer: `angle` работает для линейного градиента; координаты X/Y задают положение линейного изображения или hotspot радиального градиента, а у паттернов положение/масштаб применяются согласно реализации конкретного паттерна. `angle` не создаёт произвольный поворот любого pattern. Неиспользуемые renderer-параметры не следует трактовать как дополнительные художественные возможности.

## Структурная проверка

- 18 уникальных ID прототипов.
- 18 корректных HEX-основ.
- Все layer IDs уникальны внутри композиции.
- Дополнительно повторно сверено с фактическим `normalizeBackgroundComposition()` и renderer из `fix/background-engine-final-hardening`: неизвестных полей, типов, pattern ID, blend mode или недопустимых значений нет; все 18 рецептов проходят структурные условия нормализатора.
- Уточнено описание BG-P11: `wave-lines` в текущем renderer — горизонтальные повторяющиеся линии, а не кривые волны; художественное описание приведено к реальному эффекту.
- Все типы слоёв, pattern IDs и blend modes сверены с реестром/схемой финальной ветки renderer.
- Числовые значения находятся в допустимых диапазонах: opacity 0–100, scale 0.2–5, angle 0–360, position X/Y 0–100.
- Количество слоёв свободное: в этом наборе используются 2–3 слоя, но это не лимит.
- Это структурная проверка рецептов, не запуск TypeScript-тестов и не визуальная проверка Obsidian.

## Рецепты

Каждый блок — данные одной фоновой записи. Для применения в существующем каталоге запись должна содержать `pageColor` и `backgroundComposition`; runtime-frontmatter использует `page-color`, `vibgyor-background-only: true` и `vibgyor-background`.

### BG-P01 — Фарфоровое утро

Светлый фарфор, мягкий боковой свет и едва заметное бумажное зерно.

Базовый цвет: `#F2EDE3` · Слоёв: 3

```json
{
  "pageColor": "#F2EDE3",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p01-l1",
        "kind": "radial-gradient",
        "color": "#D8A66C",
        "opacity": 22,
        "scale": 1.6,
        "angle": 45,
        "positionX": 15,
        "positionY": 12,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p01-l2",
        "kind": "linear-gradient",
        "color": "#FFF9EF",
        "opacity": 15,
        "scale": 1.4,
        "angle": 125,
        "positionX": 50,
        "positionY": 55,
        "blendMode": "normal",
        "enabled": true
      },
      {
        "id": "p01-l3",
        "kind": "pattern",
        "patternId": "paper-grain",
        "color": "#7A6554",
        "opacity": 8,
        "scale": 1.5,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P02 — Сапфировая глубина

Глубокая синяя поверхность с холодным световым объёмом и редкими созвездиями.

Базовый цвет: `#101E36` · Слоёв: 3

```json
{
  "pageColor": "#101E36",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p02-l1",
        "kind": "pattern",
        "patternId": "constellation",
        "color": "#A7C9E8",
        "opacity": 18,
        "scale": 1.1,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "overlay",
        "enabled": true
      },
      {
        "id": "p02-l2",
        "kind": "radial-gradient",
        "color": "#4279A8",
        "opacity": 28,
        "scale": 1.8,
        "angle": 45,
        "positionX": 78,
        "positionY": 18,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p02-l3",
        "kind": "linear-gradient",
        "color": "#1B365B",
        "opacity": 20,
        "scale": 1.2,
        "angle": 145,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "multiply",
        "enabled": true
      }
    ]
  }
}
```

### BG-P03 — Завеса сияния

Атмосферные диагональные полосы aurora с двумя разнесёнными цветовыми источниками.

Базовый цвет: `#101D2A` · Слоёв: 3

```json
{
  "pageColor": "#101D2A",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p03-l1",
        "kind": "pattern",
        "patternId": "aurora",
        "color": "#4FAE9C",
        "opacity": 32,
        "scale": 1,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p03-l2",
        "kind": "radial-gradient",
        "color": "#9B78C6",
        "opacity": 25,
        "scale": 1.6,
        "angle": 45,
        "positionX": 82,
        "positionY": 72,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p03-l3",
        "kind": "linear-gradient",
        "color": "#4F8EAB",
        "opacity": 12,
        "scale": 1.3,
        "angle": 15,
        "positionX": 35,
        "positionY": 30,
        "blendMode": "screen",
        "enabled": true
      }
    ]
  }
}
```

### BG-P04 — Бархатная роза

Тёмная ягодная основа, мягкие органические поля и очень тонкая вертикальная ритмика.

Базовый цвет: `#351B2A` · Слоёв: 3

```json
{
  "pageColor": "#351B2A",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p04-l1",
        "kind": "pattern",
        "patternId": "soft-blobs",
        "color": "#B95F80",
        "opacity": 24,
        "scale": 1.2,
        "angle": 45,
        "positionX": 20,
        "positionY": 30,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p04-l2",
        "kind": "radial-gradient",
        "color": "#D49B75",
        "opacity": 15,
        "scale": 1.3,
        "angle": 45,
        "positionX": 80,
        "positionY": 10,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p04-l3",
        "kind": "pattern",
        "patternId": "pinstripe",
        "color": "#F0C6D1",
        "opacity": 5,
        "scale": 2.2,
        "angle": 50,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P05 — Нефритовая топография

Природный тёмный нефрит, рельефные контуры и рассеянный верхний свет.

Базовый цвет: `#102D2A` · Слоёв: 3

```json
{
  "pageColor": "#102D2A",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p05-l1",
        "kind": "pattern",
        "patternId": "topographic",
        "color": "#6FAE92",
        "opacity": 16,
        "scale": 1.4,
        "angle": 45,
        "positionX": 35,
        "positionY": 45,
        "blendMode": "overlay",
        "enabled": true
      },
      {
        "id": "p05-l2",
        "kind": "radial-gradient",
        "color": "#B6C58A",
        "opacity": 19,
        "scale": 1.5,
        "angle": 45,
        "positionX": 20,
        "positionY": 15,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p05-l3",
        "kind": "linear-gradient",
        "color": "#0D4940",
        "opacity": 18,
        "scale": 1.2,
        "angle": 135,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "multiply",
        "enabled": true
      }
    ]
  }
}
```

### BG-P06 — Песчаные дюны

Тёплая охра, дугообразный ритм волн и солнечная подсветка верхнего края.

Базовый цвет: `#D5B58D` · Слоёв: 3

```json
{
  "pageColor": "#D5B58D",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p06-l1",
        "kind": "pattern",
        "patternId": "waves",
        "color": "#76543D",
        "opacity": 12,
        "scale": 1.7,
        "angle": 45,
        "positionX": 25,
        "positionY": 70,
        "blendMode": "normal",
        "enabled": true
      },
      {
        "id": "p06-l2",
        "kind": "radial-gradient",
        "color": "#F7DDAA",
        "opacity": 45,
        "scale": 1.4,
        "angle": 45,
        "positionX": 20,
        "positionY": 10,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p06-l3",
        "kind": "linear-gradient",
        "color": "#B9784D",
        "opacity": 14,
        "scale": 1.1,
        "angle": 25,
        "positionX": 50,
        "positionY": 75,
        "blendMode": "multiply",
        "enabled": true
      }
    ]
  }
}
```

### BG-P07 — Чернильная бумага

Спокойная тёплая бумажная поверхность с почти невидимым зерном и разреженными точками.

Базовый цвет: `#E9E2D3` · Слоёв: 3

```json
{
  "pageColor": "#E9E2D3",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p07-l1",
        "kind": "pattern",
        "patternId": "subtle-noise",
        "color": "#4A4034",
        "opacity": 10,
        "scale": 1.4,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      },
      {
        "id": "p07-l2",
        "kind": "linear-gradient",
        "color": "#A8A093",
        "opacity": 13,
        "scale": 1.2,
        "angle": 90,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "normal",
        "enabled": true
      },
      {
        "id": "p07-l3",
        "kind": "pattern",
        "patternId": "dotted",
        "color": "#3D4A51",
        "opacity": 7,
        "scale": 2.3,
        "angle": 50,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "normal",
        "enabled": true
      }
    ]
  }
}
```

### BG-P08 — Медная геометрия

Графитово-медная глубина с крупной сотовой геометрией и тёплым локальным бликом.

Базовый цвет: `#231B18` · Слоёв: 3

```json
{
  "pageColor": "#231B18",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p08-l1",
        "kind": "pattern",
        "patternId": "hexagonal",
        "color": "#D38A54",
        "opacity": 13,
        "scale": 1.6,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      },
      {
        "id": "p08-l2",
        "kind": "radial-gradient",
        "color": "#F2B26C",
        "opacity": 20,
        "scale": 1.5,
        "angle": 45,
        "positionX": 75,
        "positionY": 15,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p08-l3",
        "kind": "linear-gradient",
        "color": "#693F2D",
        "opacity": 20,
        "scale": 1.2,
        "angle": 140,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "multiply",
        "enabled": true
      }
    ]
  }
}
```

### BG-P09 — Океанская глубина

Холодная морская глубина, крупная рябь и свет из нижней правой части.

Базовый цвет: `#092B3A` · Слоёв: 3

```json
{
  "pageColor": "#092B3A",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p09-l1",
        "kind": "pattern",
        "patternId": "ripple",
        "color": "#4C9CA6",
        "opacity": 14,
        "scale": 1.5,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      },
      {
        "id": "p09-l2",
        "kind": "radial-gradient",
        "color": "#3FABB9",
        "opacity": 23,
        "scale": 1.4,
        "angle": 45,
        "positionX": 80,
        "positionY": 70,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p09-l3",
        "kind": "linear-gradient",
        "color": "#0D5061",
        "opacity": 18,
        "scale": 1.2,
        "angle": 180,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "multiply",
        "enabled": true
      }
    ]
  }
}
```

### BG-P10 — Графитовая схема

Техническая графитовая поверхность с тонкими дорожками и локальным бирюзовым свечением.

Базовый цвет: `#151B21` · Слоёв: 3

```json
{
  "pageColor": "#151B21",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p10-l1",
        "kind": "pattern",
        "patternId": "circuit",
        "color": "#70A7A5",
        "opacity": 15,
        "scale": 1.3,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      },
      {
        "id": "p10-l2",
        "kind": "radial-gradient",
        "color": "#4DA7B2",
        "opacity": 16,
        "scale": 1.3,
        "angle": 45,
        "positionX": 85,
        "positionY": 15,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p10-l3",
        "kind": "linear-gradient",
        "color": "#304858",
        "opacity": 16,
        "scale": 1.1,
        "angle": 135,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P11 — Орхидейная дымка

Сливово-фиолетовая основа, мягкие цветовые облака и редкие тонкие горизонтальные линии.

Базовый цвет: `#2C1F3C` · Слоёв: 3

```json
{
  "pageColor": "#2C1F3C",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p11-l1",
        "kind": "pattern",
        "patternId": "soft-blobs",
        "color": "#A68BD2",
        "opacity": 28,
        "scale": 1.4,
        "angle": 45,
        "positionX": 20,
        "positionY": 20,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p11-l2",
        "kind": "radial-gradient",
        "color": "#D28AAE",
        "opacity": 18,
        "scale": 1.5,
        "angle": 45,
        "positionX": 85,
        "positionY": 70,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p11-l3",
        "kind": "pattern",
        "patternId": "wave-lines",
        "color": "#8B75AD",
        "opacity": 8,
        "scale": 2.2,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P12 — Льняной минимализм

Минималистичная светлая композиция: два градиентных слоя без декоративного узора.

Базовый цвет: `#E8DFCF` · Слоёв: 2

```json
{
  "pageColor": "#E8DFCF",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p12-l1",
        "kind": "linear-gradient",
        "color": "#B9A58B",
        "opacity": 18,
        "scale": 1.4,
        "angle": 12,
        "positionX": 50,
        "positionY": 70,
        "blendMode": "normal",
        "enabled": true
      },
      {
        "id": "p12-l2",
        "kind": "radial-gradient",
        "color": "#FFF6E7",
        "opacity": 22,
        "scale": 1.1,
        "angle": 45,
        "positionX": 15,
        "positionY": 10,
        "blendMode": "screen",
        "enabled": true
      }
    ]
  }
}
```

### BG-P13 — Архитектурный монохром

Сдержанная графитовая поверхность с диагональной штриховкой и холодным верхним светом.

Базовый цвет: `#24272B` · Слоёв: 3

```json
{
  "pageColor": "#24272B",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p13-l1",
        "kind": "pattern",
        "patternId": "diagonal-stripes",
        "color": "#B6BCC4",
        "opacity": 9,
        "scale": 1.5,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      },
      {
        "id": "p13-l2",
        "kind": "linear-gradient",
        "color": "#59636F",
        "opacity": 22,
        "scale": 1.2,
        "angle": 315,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p13-l3",
        "kind": "radial-gradient",
        "color": "#A3ADB8",
        "opacity": 12,
        "scale": 1.2,
        "angle": 45,
        "positionX": 80,
        "positionY": 20,
        "blendMode": "screen",
        "enabled": true
      }
    ]
  }
}
```

### BG-P14 — Цитрусовая тень

Тёмная оливково-зелёная основа с двумя разными световыми зонами и едва заметной фактурой.

Базовый цвет: `#26352B` · Слоёв: 3

```json
{
  "pageColor": "#26352B",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p14-l1",
        "kind": "radial-gradient",
        "color": "#C6B65B",
        "opacity": 26,
        "scale": 1.7,
        "angle": 45,
        "positionX": 12,
        "positionY": 20,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p14-l2",
        "kind": "radial-gradient",
        "color": "#7EAA62",
        "opacity": 18,
        "scale": 1.2,
        "angle": 45,
        "positionX": 80,
        "positionY": 75,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p14-l3",
        "kind": "pattern",
        "patternId": "paper-grain",
        "color": "#C6C09A",
        "opacity": 6,
        "scale": 1.3,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P15 — Звёздный атлас

Ночное индиго, созвездия разной плотности и фиолетовая глубина.

Базовый цвет: `#11152C` · Слоёв: 3

```json
{
  "pageColor": "#11152C",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p15-l1",
        "kind": "pattern",
        "patternId": "constellation",
        "color": "#B7C7F0",
        "opacity": 20,
        "scale": 1.2,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p15-l2",
        "kind": "pattern",
        "patternId": "starfield-dense",
        "color": "#F0D8A8",
        "opacity": 10,
        "scale": 0.9,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p15-l3",
        "kind": "radial-gradient",
        "color": "#695DA8",
        "opacity": 22,
        "scale": 1.6,
        "angle": 45,
        "positionX": 80,
        "positionY": 20,
        "blendMode": "screen",
        "enabled": true
      }
    ]
  }
}
```

### BG-P16 — Спокойный чертёж

Светлая инженерная бумага с крупной координатной сеткой и мягким холодным светом.

Базовый цвет: `#D8E2E8` · Слоёв: 3

```json
{
  "pageColor": "#D8E2E8",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p16-l1",
        "kind": "pattern",
        "patternId": "blueprint",
        "color": "#52748B",
        "opacity": 11,
        "scale": 1.2,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "normal",
        "enabled": true
      },
      {
        "id": "p16-l2",
        "kind": "radial-gradient",
        "color": "#FFFFFF",
        "opacity": 30,
        "scale": 1.4,
        "angle": 45,
        "positionX": 20,
        "positionY": 20,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p16-l3",
        "kind": "linear-gradient",
        "color": "#9CB5C4",
        "opacity": 18,
        "scale": 1.3,
        "angle": 135,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P17 — Цветение рассвета

Пудровая цветовая атмосфера с тёплым персиковым светом и почти незаметным зерном.

Базовый цвет: `#F0DCE2` · Слоёв: 3

```json
{
  "pageColor": "#F0DCE2",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p17-l1",
        "kind": "pattern",
        "patternId": "soft-blobs",
        "color": "#D47F91",
        "opacity": 18,
        "scale": 1.2,
        "angle": 45,
        "positionX": 18,
        "positionY": 30,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p17-l2",
        "kind": "radial-gradient",
        "color": "#F3C28F",
        "opacity": 22,
        "scale": 1.4,
        "angle": 45,
        "positionX": 85,
        "positionY": 10,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p17-l3",
        "kind": "pattern",
        "patternId": "subtle-noise",
        "color": "#875C68",
        "opacity": 5,
        "scale": 1.3,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      }
    ]
  }
}
```

### BG-P18 — Полуночная слива

Тёмная сливовая композиция с дуговым ритмом и локальным верхним свечением.

Базовый цвет: `#21172B` · Слоёв: 3

```json
{
  "pageColor": "#21172B",
  "backgroundComposition": {
    "version": 1,
    "layers": [
      {
        "id": "p18-l1",
        "kind": "pattern",
        "patternId": "concentric-arcs",
        "color": "#9D7BB7",
        "opacity": 11,
        "scale": 1.2,
        "angle": 45,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "soft-light",
        "enabled": true
      },
      {
        "id": "p18-l2",
        "kind": "radial-gradient",
        "color": "#B38ABF",
        "opacity": 18,
        "scale": 1.2,
        "angle": 45,
        "positionX": 50,
        "positionY": 18,
        "blendMode": "screen",
        "enabled": true
      },
      {
        "id": "p18-l3",
        "kind": "linear-gradient",
        "color": "#54345C",
        "opacity": 16,
        "scale": 1.2,
        "angle": 270,
        "positionX": 50,
        "positionY": 50,
        "blendMode": "multiply",
        "enabled": true
      }
    ]
  }
}
```

## Следующая проверка

1. Перенести эти рецепты в preview через тот же renderer, который применяет фон к заметке.
2. Сравнить фон на большой и узкой заметке, в Reading View и Live Preview, в Light/Dark Obsidian.
3. Проверить прокрутку и читаемость содержимого; цвета текста и компонентов не менять.
4. Провести ручную приёмку на Desktop и Android. Только после этого зафиксировать, какие прототипы становятся эталонами для 695 новых композиций.

## Граница Snippet

`vibgyor-universal-notes.css` остаётся отдельной библиотекой оформления содержимого заметок. Он не участвует в создании или применении фоновых композиций и в рамках прототипов не изменяется.
