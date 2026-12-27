/**
 * Single source of truth for selectable VIBGYOR background patterns.
 * This registry owns pattern IDs and metadata. The composition renderer is
 * compile-time exhaustive: adding an ID without an implementation fails the build.
 */
export type BackgroundPatternFamily =
    | "paper" | "lines" | "geometry" | "ornament"
    | "contours" | "atmosphere" | "technical";

export interface BackgroundPatternDefinition {
    id: string;
    name: string;
    family: BackgroundPatternFamily;
    description: string;
}

export const BACKGROUND_PATTERNS: readonly BackgroundPatternDefinition[] = [
    {id:"lined",name:"Линейка",family:"paper",description:"Горизонтальные линии"},
    {id:"dotted",name:"Точки",family:"paper",description:"Равномерные точки"},
    {id:"grid",name:"Сетка",family:"paper",description:"Квадратная сетка"},
    {id:"cornell",name:"Cornell",family:"paper",description:"Разметка конспекта Cornell"},
    {id:"blueprint",name:"Чертёж",family:"technical",description:"Техническая сетка"},
    {id:"woven",name:"Плетение",family:"geometry",description:"Перекрёстная текстура"},
    {id:"hexagonal",name:"Шестиугольники",family:"geometry",description:"Сотовая геометрия"},
    {id:"cosmos",name:"Космос",family:"atmosphere",description:"Редкие звёзды и искры"},
    {id:"stars",name:"Звёзды",family:"atmosphere",description:"Звёздное поле"},
    {id:"waves",name:"Волны",family:"contours",description:"Концентрические волны"},
    {id:"maze",name:"Лабиринт",family:"technical",description:"Ломаные маршруты"},
    {id:"circuit",name:"Микросхемы",family:"technical",description:"Дорожки и узлы"},
    {id:"checkerboard",name:"Шахматный",family:"geometry",description:"Шахматная плитка"},
    {id:"paper-grain",name:"Бумажное зерно",family:"paper",description:"Ненавязчивая бумажная фактура"},
    {id:"notebook-dots",name:"Точечный блокнот",family:"paper",description:"Мягкая разметка точками"},
    {id:"graph-paper-fine",name:"Тонкая миллиметровка",family:"paper",description:"Мелкая графическая сетка"},
    {id:"margin-lines",name:"Поля тетради",family:"paper",description:"Линии и боковое поле"},
    {id:"diagonal-stripes",name:"Диагональные полосы",family:"lines",description:"Наклонные параллельные линии"},
    {id:"pinstripe",name:"Тонкие полосы",family:"lines",description:"Частая тонкая штриховка"},
    {id:"crosshatch",name:"Перекрёстная штриховка",family:"lines",description:"Два направления линий"},
    {id:"scanlines",name:"Скан-линии",family:"lines",description:"Мягкие горизонтальные полосы"},
    {id:"polka-dots",name:"Горох",family:"geometry",description:"Крупные равномерные круги"},
    {id:"halftone",name:"Полутон",family:"geometry",description:"Точечный градиент"},
    {id:"diamonds",name:"Ромбы",family:"geometry",description:"Повторяемые ромбовидные контуры"},
    {id:"triangles",name:"Треугольники",family:"geometry",description:"Треугольная геометрия"},
    {id:"chevrons",name:"Шевроны",family:"geometry",description:"V-образный орнамент"},
    {id:"concentric-circles",name:"Концентрические круги",family:"geometry",description:"Круговые контуры"},
    {id:"isometric",name:"Изометрия",family:"geometry",description:"Изометрическая сетка"},
    {id:"honeycomb",name:"Соты",family:"geometry",description:"Сотовая сетка"},
    {id:"herringbone",name:"Ёлочка",family:"ornament",description:"Орнамент herringbone"},
    {id:"basket-weave",name:"Корзинное плетение",family:"ornament",description:"Переплетённые полосы"},
    {id:"brick",name:"Кирпичная кладка",family:"ornament",description:"Смещённые горизонтальные ряды"},
    {id:"plaid",name:"Клетка тартан",family:"ornament",description:"Пересекающиеся цветовые полосы"},
    {id:"scales",name:"Чешуя",family:"ornament",description:"Повторяемые дуги-чешуйки"},
    {id:"topographic",name:"Топография",family:"contours",description:"Контурные линии рельефа"},
    {id:"wave-lines",name:"Линии волн",family:"contours",description:"Плавные параллельные волны"},
    {id:"ripple",name:"Рябь",family:"contours",description:"Круговые расходящиеся волны"},
    {id:"concentric-arcs",name:"Дуги",family:"contours",description:"Повторяющиеся дуги"},
    {id:"mesh-glow",name:"Световая сетка",family:"atmosphere",description:"Мягкие цветовые поля"},
    {id:"aurora",name:"Северное сияние",family:"atmosphere",description:"Плавные световые полосы"},
    {id:"soft-blobs",name:"Мягкие формы",family:"atmosphere",description:"Органические размытые пятна"},
    {id:"radial-light",name:"Рассеянный свет",family:"atmosphere",description:"Мягкое радиальное свечение"},
    {id:"subtle-noise",name:"Мелкое зерно",family:"atmosphere",description:"Тонкая шумовая фактура"},
    {id:"network-nodes",name:"Сеть узлов",family:"technical",description:"Соединённые точки"},
    {id:"constellation",name:"Созвездия",family:"technical",description:"Звёзды с соединительными линиями"},
    {id:"starfield-dense",name:"Плотное звёздное поле",family:"atmosphere",description:"Многоуровневое звёздное поле"}
] as const satisfies readonly BackgroundPatternDefinition[];

export type BackgroundPatternId = typeof BACKGROUND_PATTERNS[number]["id"];

export const BACKGROUND_PATTERN_IDS: readonly BackgroundPatternId[] =
    BACKGROUND_PATTERNS.map(pattern => pattern.id);

export function isBackgroundPatternId(value: string): value is BackgroundPatternId {
    return BACKGROUND_PATTERN_IDS.includes(value as BackgroundPatternId);
}

export const BACKGROUND_PATTERN_FAMILY_LABELS: Record<BackgroundPatternFamily, string> = {
    paper: "Бумага",
    lines: "Линии",
    geometry: "Геометрия",
    ornament: "Орнаменты",
    contours: "Контуры и волны",
    atmosphere: "Атмосфера",
    technical: "Технические и космос"
};
