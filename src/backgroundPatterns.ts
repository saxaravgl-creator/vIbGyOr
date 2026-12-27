/**
 * Single source of truth for selectable VIBGYOR background patterns.
 * Add a pattern here and its CSS renderer in styles.css; do not maintain
 * separate ID allowlists in lifecycle code or modal dropdowns.
 */
export type BackgroundPatternId =
    | "lined" | "dotted" | "grid" | "cornell" | "blueprint"
    | "woven" | "hexagonal" | "cosmos" | "stars" | "waves"
    | "maze" | "circuit" | "checkerboard"
    | "paper-grain" | "notebook-dots" | "graph-paper-fine" | "margin-lines"
    | "diagonal-stripes" | "pinstripe" | "crosshatch" | "scanlines"
    | "polka-dots" | "halftone" | "diamonds" | "triangles" | "chevrons"
    | "concentric-circles" | "isometric" | "honeycomb"
    | "herringbone" | "basket-weave" | "brick" | "plaid" | "scales"
    | "topographic" | "wave-lines" | "ripple" | "concentric-arcs"
    | "mesh-glow" | "aurora" | "soft-blobs" | "radial-light" | "subtle-noise"
    | "network-nodes" | "constellation" | "starfield-dense";

export type BackgroundPatternFamily =
    | "paper" | "lines" | "geometry" | "ornament"
    | "contours" | "atmosphere" | "technical";

export interface BackgroundPatternDefinition {
    id: BackgroundPatternId;
    name: string;
    family: BackgroundPatternFamily;
    description: string;
    renderer: "legacy-svg" | "css";
}

export const BACKGROUND_PATTERNS: readonly BackgroundPatternDefinition[] = [
    {id:"lined",name:"Линейка",family:"paper",description:"Горизонтальные линии",renderer:"css"},
    {id:"dotted",name:"Точки",family:"paper",description:"Равномерные точки",renderer:"css"},
    {id:"grid",name:"Сетка",family:"paper",description:"Квадратная сетка",renderer:"css"},
    {id:"cornell",name:"Cornell",family:"paper",description:"Разметка конспекта Cornell",renderer:"css"},
    {id:"blueprint",name:"Чертёж",family:"technical",description:"Техническая сетка",renderer:"css"},
    {id:"woven",name:"Плетение",family:"geometry",description:"Перекрёстная текстура",renderer:"css"},
    {id:"hexagonal",name:"Шестиугольники",family:"geometry",description:"Сотовая геометрия",renderer:"css"},
    {id:"cosmos",name:"Космос",family:"atmosphere",description:"Редкие звёзды и искры",renderer:"legacy-svg"},
    {id:"stars",name:"Звёзды",family:"atmosphere",description:"Звёздное поле",renderer:"legacy-svg"},
    {id:"waves",name:"Волны",family:"contours",description:"Концентрические волны",renderer:"legacy-svg"},
    {id:"maze",name:"Лабиринт",family:"technical",description:"Ломаные маршруты",renderer:"legacy-svg"},
    {id:"circuit",name:"Микросхемы",family:"technical",description:"Дорожки и узлы",renderer:"legacy-svg"},
    {id:"checkerboard",name:"Шахматный",family:"geometry",description:"Шахматная плитка",renderer:"css"},
    {id:"paper-grain",name:"Бумажное зерно",family:"paper",description:"Ненавязчивая бумажная фактура",renderer:"css"},
    {id:"notebook-dots",name:"Точечный блокнот",family:"paper",description:"Мягкая разметка точками",renderer:"css"},
    {id:"graph-paper-fine",name:"Тонкая миллиметровка",family:"paper",description:"Мелкая графическая сетка",renderer:"css"},
    {id:"margin-lines",name:"Поля тетради",family:"paper",description:"Линии и боковое поле",renderer:"css"},
    {id:"diagonal-stripes",name:"Диагональные полосы",family:"lines",description:"Наклонные параллельные линии",renderer:"css"},
    {id:"pinstripe",name:"Тонкие полосы",family:"lines",description:"Частая тонкая штриховка",renderer:"css"},
    {id:"crosshatch",name:"Перекрёстная штриховка",family:"lines",description:"Два направления линий",renderer:"css"},
    {id:"scanlines",name:"Скан-линии",family:"lines",description:"Мягкие горизонтальные полосы",renderer:"css"},
    {id:"polka-dots",name:"Горох",family:"geometry",description:"Крупные равномерные круги",renderer:"css"},
    {id:"halftone",name:"Полутон",family:"geometry",description:"Точечный градиент",renderer:"css"},
    {id:"diamonds",name:"Ромбы",family:"geometry",description:"Повторяемые ромбовидные контуры",renderer:"css"},
    {id:"triangles",name:"Треугольники",family:"geometry",description:"Треугольная геометрия",renderer:"css"},
    {id:"chevrons",name:"Шевроны",family:"geometry",description:"V-образный орнамент",renderer:"css"},
    {id:"concentric-circles",name:"Концентрические круги",family:"geometry",description:"Круговые контуры",renderer:"css"},
    {id:"isometric",name:"Изометрия",family:"geometry",description:"Изометрическая сетка",renderer:"css"},
    {id:"honeycomb",name:"Соты",family:"geometry",description:"Сотовая сетка",renderer:"css"},
    {id:"herringbone",name:"Ёлочка",family:"ornament",description:"Орнамент herringbone",renderer:"css"},
    {id:"basket-weave",name:"Корзинное плетение",family:"ornament",description:"Переплетённые полосы",renderer:"css"},
    {id:"brick",name:"Кирпичная кладка",family:"ornament",description:"Смещённые горизонтальные ряды",renderer:"css"},
    {id:"plaid",name:"Клетка тартан",family:"ornament",description:"Пересекающиеся цветовые полосы",renderer:"css"},
    {id:"scales",name:"Чешуя",family:"ornament",description:"Повторяемые дуги-чешуйки",renderer:"css"},
    {id:"topographic",name:"Топография",family:"contours",description:"Контурные линии рельефа",renderer:"css"},
    {id:"wave-lines",name:"Линии волн",family:"contours",description:"Плавные параллельные волны",renderer:"css"},
    {id:"ripple",name:"Рябь",family:"contours",description:"Круговые расходящиеся волны",renderer:"css"},
    {id:"concentric-arcs",name:"Дуги",family:"contours",description:"Повторяющиеся дуги",renderer:"css"},
    {id:"mesh-glow",name:"Световая сетка",family:"atmosphere",description:"Мягкие цветовые поля",renderer:"css"},
    {id:"aurora",name:"Северное сияние",family:"atmosphere",description:"Плавные световые полосы",renderer:"css"},
    {id:"soft-blobs",name:"Мягкие формы",family:"atmosphere",description:"Органические размытые пятна",renderer:"css"},
    {id:"radial-light",name:"Рассеянный свет",family:"atmosphere",description:"Мягкое радиальное свечение",renderer:"css"},
    {id:"subtle-noise",name:"Мелкое зерно",family:"atmosphere",description:"Тонкая шумовая фактура",renderer:"css"},
    {id:"network-nodes",name:"Сеть узлов",family:"technical",description:"Соединённые точки",renderer:"css"},
    {id:"constellation",name:"Созвездия",family:"technical",description:"Звёзды с соединительными линиями",renderer:"css"},
    {id:"starfield-dense",name:"Плотное звёздное поле",family:"atmosphere",description:"Многоуровневое звёздное поле",renderer:"css"}
] as const;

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
