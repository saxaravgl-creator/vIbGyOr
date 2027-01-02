import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";

export type BackgroundLayerKind = "pattern" | "linear-gradient" | "radial-gradient" | "css";
export type BackgroundBlendMode = "normal" | "multiply" | "screen" | "overlay" | "soft-light";

export interface BackgroundLayer {
    id: string;
    kind: BackgroundLayerKind;
    patternId?: BackgroundPatternId;
    color: string;
    opacity: number;
    scale: number;
    angle: number;
    positionX: number;
    positionY: number;
    blendMode: BackgroundBlendMode;
    enabled: boolean;
    cssImage?: string;
    cssSize?: string;
    cssPosition?: string;
    cssRepeat?: string;
}

export interface BackgroundComposition {
    version: 1;
    layers: BackgroundLayer[];
}

export interface RenderedBackgroundComposition {
    image: string;
    size: string;
    position: string;
    repeat: string;
    blendMode: string;
}

const BLEND_MODES: readonly BackgroundBlendMode[] = [
    "normal", "multiply", "screen", "overlay", "soft-light"
];

// Bound persisted composition payload size without imposing a fixed layer-count ceiling.
const MAX_BACKGROUND_COMPOSITION_SERIALIZED_BYTES = 4_000_000;


const clamp = (value: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, value));

const isRecord = (value: unknown): value is Record<string, unknown> =>
    !!value && typeof value === "object" && !Array.isArray(value);

const LEGACY_CSS_MAX_IMAGE_LENGTH = 8000;
const LEGACY_CSS_MAX_METADATA_LENGTH = 128;
const LEGACY_SAFE_CSS_FUNCTIONS = new Set([
    "linear-gradient", "radial-gradient", "conic-gradient",
    "repeating-linear-gradient", "repeating-radial-gradient", "repeating-conic-gradient",
    "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix",
    "calc", "min", "max", "clamp", "var"
]);

function splitTopLevelCssList(value: string): string[] {
    if (typeof value !== "string" || !value.trim()) return [];
    const result: string[] = [];
    let depth = 0, start = 0, quote: "'" | '"' | null = null, escaped = false;
    for (let i = 0; i < value.length; i++) {
        const ch = value[i]!;
        if (escaped) { escaped = false; continue; }
        if (ch === "\\") { escaped = true; continue; }
        if (quote) {
            if (ch === quote) quote = null;
            continue;
        }
        if (ch === "'" || ch === '"') { quote = ch; continue; }
        if (ch === "(") depth++;
        else if (ch === ")") {
            depth--;
            if (depth < 0) return [];
        } else if (ch === "," && depth === 0) {
            const item = value.slice(start, i).trim();
            if (!item) return [];
            result.push(item);
            start = i + 1;
        }
    }
    if (escaped || quote || depth !== 0) return [];
    const finalItem = value.slice(start).trim();
    if (!finalItem) return [];
    result.push(finalItem);
    return result;
}

function hasOnlyAllowedGradientFunctions(image: string): boolean {
    // The browser parser owns CSS grammar when available. This scanner is only a
    // security boundary: allow safe color/math functions, never resource loaders.
    if (!image || image.length > LEGACY_CSS_MAX_IMAGE_LENGTH ||
        /(?:javascript|https?|file|data|blob|ftp):/i.test(image) ||
        /\b(?:url|image|image-set|cross-fade|element|paint)\s*\(/i.test(image) ||
        /[\\;<>"'{}]|\/\*|\*\//.test(image) ||
        Array.from(image).some(character => character.charCodeAt(0) < 32 ||
            (character.charCodeAt(0) >= 127 && character.charCodeAt(0) <= 159))) return false;

    const topLevelLayers = splitTopLevelCssList(image);
    if (!topLevelLayers.length || topLevelLayers.some(layer =>
        !/^(?:repeating-)?(?:linear|radial|conic)-gradient\(/i.test(layer)
    )) return false;

    let depth = 0;
    const functionPattern = /([a-z-]+)\s*\(/gi;
    for (const match of image.matchAll(functionPattern)) {
        if (!LEGACY_SAFE_CSS_FUNCTIONS.has(match[1]!.toLowerCase())) return false;
        depth++;
    }
    for (const character of image) {
        if (character === ")") depth--;
        if (depth < 0) return false;
    }
    if (depth !== 0) return false;

    return typeof CSS === "undefined" || typeof CSS.supports !== "function" ||
        CSS.supports("background-image", image);
}

const CSS_SIZE_LENGTH_TOKEN = /^(?:0|(?:\d+(?:\.\d*)?|\.\d+)(?:px|em|rem|vw|vh|vmin|vmax|%|cm|mm|q|in|pt|pc|ch|ex|cap|ic|lh|rlh|svw|svh|lvw|lvh|dvw|dvh))$/i;
const CSS_POSITION_LENGTH_TOKEN = /^(?:0|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:px|em|rem|vw|vh|vmin|vmax|%|cm|mm|q|in|pt|pc|ch|ex|cap|ic|lh|rlh|svw|svh|lvw|lvh|dvw|dvh))$/i;
const CSS_POSITION_TOKEN = /^(?:left|right|top|bottom|center)$/i;
const CSS_WIDE_KEYWORD = /^(?:initial|inherit|unset|revert|revert-layer)$/i;

function splitCssWhitespace(value: string): string[] {
    const tokens: string[] = [];
    let depth = 0, start = -1;
    for (let index = 0; index < value.length; index++) {
        const character = value[index]!;
        if (/\s/.test(character) && depth === 0) {
            if (start >= 0) tokens.push(value.slice(start, index));
            start = -1;
        } else {
            if (start < 0) start = index;
            if (character === "(") depth++;
            else if (character === ")") depth--;
            if (depth < 0) return [];
        }
    }
    if (depth !== 0) return [];
    if (start >= 0) tokens.push(value.slice(start));
    return tokens;
}

function isSafeCssMathToken(token: string): boolean {
    if (CSS_SIZE_LENGTH_TOKEN.test(token) || CSS_POSITION_LENGTH_TOKEN.test(token)) return true;
    return /^(?:calc|min|max|clamp|var)\([a-z0-9_\s.,%+*/-]+\)$/i.test(token) &&
        !/(?:url|javascript|https?|file|data|blob|ftp):/i.test(token);
}

function isValidCssSize(value: string): boolean {
    const layers = splitTopLevelCssList(value);
    if (layers.length === 1 && CSS_WIDE_KEYWORD.test(layers[0]!)) return true;
    return layers.length > 0 && layers.every(layer => {
        if (CSS_WIDE_KEYWORD.test(layer)) return false;
        const tokens = splitCssWhitespace(layer);
        if (tokens.length === 1 && /^(?:cover|contain)$/i.test(tokens[0]!)) return true;
        if (tokens.length < 1 || tokens.length > 2 ||
            tokens.some(token => /^(?:cover|contain)$/i.test(token))) return false;
        return tokens.every(token => token.toLowerCase() === "auto" || isSafeCssMathToken(token));
    });
}

function isHorizontalPositionToken(token: string): boolean {
    return /^(?:left|right|center)$/i.test(token) || isSafeCssMathToken(token);
}
function isVerticalPositionToken(token: string): boolean {
    return /^(?:top|bottom|center)$/i.test(token) || isSafeCssMathToken(token);
}

function isValidCssPositionLayer(layer: string): boolean {
    const tokens = splitCssWhitespace(layer);
    if (tokens.length < 1 || tokens.length > 4 ||
        !tokens.every(token => CSS_POSITION_TOKEN.test(token) || isSafeCssMathToken(token))) return false;
    if (tokens.length === 1) return true;
    if (tokens.length === 2) {
        const [first, second] = tokens;
        const firstIsVertical = /^(?:top|bottom)$/i.test(first!);
        const secondIsHorizontal = /^(?:left|right)$/i.test(second!);
        if (firstIsVertical || secondIsHorizontal) return false;
        return isHorizontalPositionToken(first!) && isVerticalPositionToken(second!);
    }
    const edgePair = (edge: string, offset: string, axis: "horizontal" | "vertical") =>
        (axis === "horizontal" ? /^(?:left|right)$/i : /^(?:top|bottom)$/i).test(edge) &&
        isSafeCssMathToken(offset);
    if (tokens.length === 3) {
        return (edgePair(tokens[0]!, tokens[1]!, "horizontal") && /^(?:top|bottom)$/i.test(tokens[2]!)) ||
            (edgePair(tokens[0]!, tokens[1]!, "vertical") && /^(?:left|right)$/i.test(tokens[2]!));
    }
    return (edgePair(tokens[0]!, tokens[1]!, "horizontal") && edgePair(tokens[2]!, tokens[3]!, "vertical")) ||
        (edgePair(tokens[0]!, tokens[1]!, "vertical") && edgePair(tokens[2]!, tokens[3]!, "horizontal"));
}

function isValidCssPosition(value: string): boolean {
    const layers = splitTopLevelCssList(value);
    if (layers.length === 1 && CSS_WIDE_KEYWORD.test(layers[0]!)) return true;
    return layers.length > 0 && layers.every(layer =>
        !CSS_WIDE_KEYWORD.test(layer) && isValidCssPositionLayer(layer)
    );
}

function hasSafeCssMetadata(value: string, maxLength: number): boolean {
    return value.length > 0 && value.length <= maxLength &&
        !/[\\;{}<>"']/u.test(value) &&
        !/\burl\s*\(/i.test(value) &&
        !/(?:javascript|https?|file|data|blob|ftp):/i.test(value) &&
        !Array.from(value).some(character => character.charCodeAt(0) < 32 || (character.charCodeAt(0) >= 127 && character.charCodeAt(0) <= 159));
}

function isSafeLegacyCssLayer(value: Record<string, unknown>): boolean {
    const image = value.cssImage;
    const size = value.cssSize;
    const position = value.cssPosition;
    const repeat = value.cssRepeat;
    if (typeof image !== "string" || !hasOnlyAllowedGradientFunctions(image) ||
        typeof size !== "string" || !hasSafeCssMetadata(size, LEGACY_CSS_MAX_METADATA_LENGTH) ||
        typeof position !== "string" || !hasSafeCssMetadata(position, LEGACY_CSS_MAX_METADATA_LENGTH) ||
        typeof repeat !== "string" || !hasSafeCssMetadata(repeat, 64)) return false;

    const imageCount = splitTopLevelCssList(image).length;
    const sizeCount = splitTopLevelCssList(size).length;
    const positionCount = splitTopLevelCssList(position).length;
    const repeats = splitTopLevelCssList(repeat);
    if (!repeats.length || !repeats.every(item => /^(?:repeat|no-repeat)$/i.test(item))) return false;
    const isAligned = (count: number): boolean => count === 1 || count === imageCount;
    if (!isAligned(sizeCount) || !isAligned(positionCount) || !isAligned(repeats.length)) return false;

    // Native CSS parsing owns grammar; this allowlist remains the security boundary.
    if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
        return CSS.supports("background-size", size) &&
            CSS.supports("background-position", position) &&
            CSS.supports("background-repeat", repeat);
    }
    return isValidCssSize(size) && isValidCssPosition(position);
}

/** Count JSON-compatible UTF-8 bytes without allocating a serialized copy. */
function jsonStringUtf8Bytes(value: string, limit: number): number | undefined {
    let bytes = 2; // surrounding quotes
    for (let index = 0; index < value.length; index++) {
        const code = value.charCodeAt(index);
        if (code === 34 || code === 92 || code === 8 || code === 9 || code === 10 || code === 12 || code === 13) {
            bytes += 2;
        } else if (code < 32) {
            bytes += 6;
        } else if (code >= 0xd800 && code <= 0xdbff) {
            const next = value.charCodeAt(index + 1);
            if (next >= 0xdc00 && next <= 0xdfff) {
                bytes += 4;
                index++;
            } else {
                bytes += 6;
            }
        } else if (code >= 0xdc00 && code <= 0xdfff) {
            bytes += 6;
        } else if (code <= 0x7f) {
            bytes += 1;
        } else if (code <= 0x7ff) {
            bytes += 2;
        } else {
            bytes += 3;
        }
        if (bytes > limit) return undefined;
    }
    return bytes;
}

function estimateCompositionJsonBytes(value: unknown, limit: number): number | undefined {
    if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.layers)) return undefined;
    const rootKeys = Object.keys(value);
    if (rootKeys.length !== 2 || !rootKeys.includes("version") || !rootKeys.includes("layers")) return undefined;

    let bytes = 2; // root object braces
    const add = (amount: number): boolean => {
        bytes += amount;
        return bytes <= limit;
    };
    const addString = (text: string): boolean => {
        const amount = jsonStringUtf8Bytes(text, limit - bytes);
        return amount !== undefined && add(amount);
    };
    const rootEntries: Array<[string, unknown]> = [["version", value.version], ["layers", value.layers]];
    for (let index = 0; index < rootEntries.length; index++) {
        const [key, entry] = rootEntries[index]!;
        if (index && !add(1)) return undefined;
        if (!addString(key) || !add(1)) return undefined;
        if (key === "version") {
            if (!add(1)) return undefined;
        } else {
            if (!add(2)) return undefined; // array brackets
            const layers = entry as unknown[];
            for (let layerIndex = 0; layerIndex < layers.length; layerIndex++) {
                const layer = layers[layerIndex];
                if (!isRecord(layer)) return undefined;
                if (layerIndex && !add(1)) return undefined;
                if (!add(2)) return undefined; // layer object braces
                const keys = Object.keys(layer);
                let includedProperties = 0;
                for (const property of keys) {
                    const descriptor = Object.getOwnPropertyDescriptor(layer, property);
                    if (!descriptor || !("value" in descriptor)) return undefined;
                    const item: unknown = descriptor.value as unknown;
                    // JSON serialization omits own undefined-valued object fields.
                    // Preserve that behavior for optional legacy fields.
                    if (item === undefined) continue;
                    if (includedProperties && !add(1)) return undefined;
                    includedProperties++;
                    if (!addString(property) || !add(1)) return undefined;
                    if (typeof item === "string") {
                        if (!addString(item)) return undefined;
                    } else if (typeof item === "boolean") {
                        if (!add(item ? 4 : 5)) return undefined;
                    } else if (typeof item === "number" && Number.isFinite(item)) {
                        if (!add(String(item).length)) return undefined;
                    } else if (item === null) {
                        if (!add(4)) return undefined;
                    } else {
                        // Reject nested objects, arrays, symbols and functions
                        // before they can trigger getters or expensive serialization.
                        return undefined;
                    }
                    if (bytes > limit) return undefined;
                }
                if (!add(1)) return undefined; // layer closing brace
            }
            if (!add(1)) return undefined; // array closing bracket
        }
        if (bytes > limit) return undefined;
    }
    return bytes <= limit ? bytes : undefined;
}

function normalizeNumber(value: unknown, fallback: number, min: number, max: number): number | undefined {
    if (value === undefined) return fallback;
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    return clamp(value, min, max);
}

export function createBackgroundLayer(
    kind: BackgroundLayerKind = "pattern",
    patternId: BackgroundPatternId = "dotted",
    color = "#000000"
): BackgroundLayer {
    return {
        id: `layer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        kind,
        ...(kind === "pattern" ? {patternId} : {}),
        color,
        opacity: 18,
        scale: 1,
        angle: 45,
        positionX: 50,
        positionY: 50,
        blendMode: "normal",
        enabled: true
    };
}

/** Change layer type without retaining fields that belong to its previous renderer. */
export function setBackgroundLayerKind(layer: BackgroundLayer, kind: BackgroundLayerKind): BackgroundLayer {
    layer.kind = kind;
    if (kind === "pattern") {
        if (!layer.patternId || !isBackgroundPatternId(layer.patternId)) layer.patternId = "dotted";
        delete layer.cssImage; delete layer.cssSize; delete layer.cssPosition; delete layer.cssRepeat;
    } else {
        delete layer.patternId;
        if (kind !== "css") { delete layer.cssImage; delete layer.cssSize; delete layer.cssPosition; delete layer.cssRepeat; }
    }
    return layer;
}

export function normalizeBackgroundComposition(value: unknown): BackgroundComposition | undefined {
    const compositionKeys = new Set(["version", "layers"]);
    const layerKeys = new Set([
        "id", "kind", "patternId", "color", "opacity", "scale", "angle",
        "positionX", "positionY", "blendMode", "enabled", "cssImage", "cssSize", "cssPosition", "cssRepeat"
    ]);
    if (!isRecord(value) || Object.keys(value).some(key => !compositionKeys.has(key)) ||
        value.version !== 1 || !Array.isArray(value.layers)) return undefined;
    try {
        if (estimateCompositionJsonBytes(value, MAX_BACKGROUND_COMPOSITION_SERIALIZED_BYTES) === undefined) return undefined;
    } catch {
        return undefined;
    }
    const layers: BackgroundLayer[] = [];
    const layerIds = new Set<string>();
    for (const candidate of value.layers) {
        if (!isRecord(candidate) || Object.keys(candidate).some(key => !layerKeys.has(key))) return undefined;
        if (candidate.enabled !== undefined && typeof candidate.enabled !== "boolean") return undefined;
        const kind = candidate.kind;
        if (kind !== "pattern" && kind !== "linear-gradient" && kind !== "radial-gradient" && kind !== "css") return undefined;
        const color = typeof candidate.color === "string" && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(candidate.color)
            ? candidate.color : undefined;
        const id = typeof candidate.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(candidate.id)
            ? candidate.id : undefined;
        if (!color || !id || layerIds.has(id)) return undefined;
        layerIds.add(id);
        const patternId = typeof candidate.patternId === "string" && isBackgroundPatternId(candidate.patternId)
            ? candidate.patternId : undefined;
        if ((kind === "pattern" && !patternId) || (kind !== "pattern" && candidate.patternId !== undefined)) return undefined;
        const blendMode = candidate.blendMode === undefined ? "normal" :
            typeof candidate.blendMode === "string" && BLEND_MODES.includes(candidate.blendMode as BackgroundBlendMode)
                ? candidate.blendMode as BackgroundBlendMode : undefined;
        const opacity = normalizeNumber(candidate.opacity, 18, 0, 100);
        const scale = normalizeNumber(candidate.scale, 1, 0.2, 5);
        const angle = normalizeNumber(candidate.angle, 45, 0, 360);
        const positionX = normalizeNumber(candidate.positionX, 50, 0, 100);
        const positionY = normalizeNumber(candidate.positionY, 50, 0, 100);
        if (blendMode === undefined || opacity === undefined || scale === undefined ||
            angle === undefined || positionX === undefined || positionY === undefined) return undefined;
        if (kind === "css" ? !isSafeLegacyCssLayer(candidate) : candidate.cssImage !== undefined || candidate.cssSize !== undefined || candidate.cssPosition !== undefined || candidate.cssRepeat !== undefined) return undefined;
        layers.push({id, kind, ...(kind === "pattern" ? {patternId} : {}), ...(kind === "css" ? {cssImage: candidate.cssImage as string, cssSize: candidate.cssSize as string, cssPosition: candidate.cssPosition as string, cssRepeat: candidate.cssRepeat as string} : {}), color,
            opacity, scale, angle, positionX, positionY, blendMode, enabled: candidate.enabled !== false
        });
    }
    return {version: 1, layers};
}

function rgba(hex: string, opacity: number): string {
    const raw = hex.slice(1);
    const full = raw.length === 3 ? [...raw].map(char => char + char).join("") : raw;
    const channels = [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16));
    return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${clamp(opacity, 0, 100) / 100})`;
}

function patternImages(layer: BackgroundLayer): Array<{image: string; size: string; repeat: string}> {
    const ink = rgba(layer.color, layer.opacity);
    const scale = layer.scale;
    const line = (deg: number, spacing: number, thickness = 1) =>
        `repeating-linear-gradient(${deg}deg, transparent 0 calc(${spacing * scale}px - ${thickness * scale}px), ${ink} calc(${spacing * scale}px - ${thickness * scale}px) calc(${spacing * scale}px))`;
    const dots = (radius: number, spacing: number) =>
        `radial-gradient(circle, ${ink} ${radius * scale}px, transparent ${(radius + 0.5) * scale}px)`;
    const grid = (spacing: number) => [
        {image: `linear-gradient(${ink} 1px, transparent 1px)`, size: `${spacing * scale}px ${spacing * scale}px`, repeat: "repeat"},
        {image: `linear-gradient(90deg, ${ink} 1px, transparent 1px)`, size: `${spacing * scale}px ${spacing * scale}px`, repeat: "repeat"}
    ];
    const scaleFixedTile = new Set([
        "mesh-glow", "aurora", "soft-blobs", "radial-light", "cosmos",
        "stars", "starfield-dense", "constellation"
    ]).has(layer.patternId ?? "");
    const items = (() => {
    switch (layer.patternId) {
        case "lined": return [{image: line(0, 28, 1), size: "100% 100%", repeat: "repeat"}];
        case "dotted": return [{image: dots(1.2, 22), size: `${22 * scale}px ${22 * scale}px`, repeat: "repeat"}];
        case "notebook-dots": return [{image: dots(1, 18), size: `${18 * scale}px ${18 * scale}px`, repeat: "repeat"}];
        case "grid": return grid(30);
        case "graph-paper-fine": return grid(10);
        case "blueprint": return [...grid(30), ...grid(150)];
        case "isometric": return [{image: line(30, 24), size: "100% 100%", repeat: "repeat"}, {image: line(150, 24), size: "100% 100%", repeat: "repeat"}, {image: line(90, 24), size: "100% 100%", repeat: "repeat"}];
        case "cornell": return [
            {image: line(0, 28, 1), size: "100% 100%", repeat: "repeat"},
            {image: `linear-gradient(90deg, transparent 0 78px, ${ink} 79px 80px, transparent 81px)`, size: "100% 100%", repeat: "no-repeat"}
        ];
        case "margin-lines": return [
            {image: `linear-gradient(90deg, transparent 0 28px, ${ink} 29px 30px, transparent 31px)`, size: "100% 100%", repeat: "no-repeat"},
            {image: line(0, 20, 1), size: "100% 100%", repeat: "repeat"}
        ];
        case "diagonal-stripes": return [{image: line(135, 18, 1), size: "100% 100%", repeat: "repeat"}];
        case "pinstripe": return [{image: line(90, 7, 1), size: "100% 100%", repeat: "repeat"}];
        case "crosshatch": return [{image: line(45, 16, 1), size: "100% 100%", repeat: "repeat"}, {image: line(-45, 16, 1), size: "100% 100%", repeat: "repeat"}];
        case "scanlines": return [{image: line(0, 5, 1), size: "100% 100%", repeat: "repeat"}];
        case "polka-dots": return [{image: dots(3, 32), size: `${32 * scale}px ${32 * scale}px`, repeat: "repeat"}];
        case "halftone": return [{image: dots(1.5, 11), size: `${11 * scale}px ${11 * scale}px`, repeat: "repeat"}];
        case "diamonds": return [{image: line(45, 20, 1), size: "100% 100%", repeat: "repeat"}, {image: line(-45, 20, 1), size: "100% 100%", repeat: "repeat"}];
        case "chevrons": return [{image: `repeating-linear-gradient(135deg, transparent 0 9px, ${ink} 9px 10px, transparent 10px 20px), repeating-linear-gradient(45deg, transparent 0 9px, ${ink} 9px 10px, transparent 10px 20px)`, size: `${34 * scale}px ${24 * scale}px`, repeat: "repeat"}];
        case "triangles": return [{image: `repeating-conic-gradient(from 30deg at 50% 0%, transparent 0 60deg, ${ink} 60deg 61deg, transparent 61deg 120deg)`, size: `${36 * scale}px ${36 * scale}px`, repeat: "repeat"}];
        case "concentric-circles": return [{image: `repeating-radial-gradient(circle, transparent 0 ${8 * scale}px, ${ink} ${8.8 * scale}px ${9.8 * scale}px, transparent ${10.6 * scale}px ${18 * scale}px)`, size: `${42 * scale}px ${42 * scale}px`, repeat: "repeat"}];
        case "ripple": return [{image: `repeating-radial-gradient(circle at 50% 50%, transparent 0 ${6 * scale}px, ${ink} ${7 * scale}px ${7.8 * scale}px, transparent ${8.5 * scale}px ${16 * scale}px)`, size: `${48 * scale}px ${48 * scale}px`, repeat: "repeat"}];
        case "hexagonal": return [{image: `linear-gradient(30deg, transparent 47%, ${ink} 48% 51%, transparent 52%)`, size: `${42 * scale}px ${24 * scale}px`, repeat: "repeat"}, {image: `linear-gradient(150deg, transparent 47%, ${ink} 48% 51%, transparent 52%)`, size: `${42 * scale}px ${24 * scale}px`, repeat: "repeat"}, {image: `linear-gradient(90deg, transparent 47%, ${ink} 48% 51%, transparent 52%)`, size: `${42 * scale}px ${24 * scale}px`, repeat: "repeat"}];
        case "honeycomb": return [{image: line(30, 30, 1), size: "100% 100%", repeat: "repeat"}, {image: line(150, 30, 1), size: "100% 100%", repeat: "repeat"}, {image: line(90, 30, 1), size: "100% 100%", repeat: "repeat"}];
        case "herringbone": return [{image: `linear-gradient(135deg, transparent 42%, ${ink} 43% 48%, transparent 49%)`, size: `${24 * scale}px ${16 * scale}px`, repeat: "repeat"}, {image: `linear-gradient(45deg, transparent 42%, ${ink} 43% 48%, transparent 49%)`, size: `${24 * scale}px ${16 * scale}px`, repeat: "repeat"}];
        case "woven": return [{image: line(0, 12, 2), size: "100% 100%", repeat: "repeat"}, {image: line(90, 12, 2), size: "100% 100%", repeat: "repeat"}];
        case "basket-weave": return [{image: `linear-gradient(0deg, ${ink} 0 45%, transparent 45% 100%)`, size: `${20 * scale}px ${20 * scale}px`, repeat: "repeat"}, {image: `linear-gradient(90deg, ${rgba(layer.color, layer.opacity * 0.55)} 0 45%, transparent 45% 100%)`, size: `${20 * scale}px ${20 * scale}px`, repeat: "repeat"}];
        case "brick": return [ {image: line(0, 18, 1), size: "100% 100%", repeat: "repeat"}, {image: `repeating-linear-gradient(90deg, transparent 0 34px, ${ink} 34px 35px, transparent 35px 70px)`, size: `${70 * scale}px ${36 * scale}px`, repeat: "repeat"} ];
        case "plaid": return [ {image: line(0, 24, 5), size: "100% 100%", repeat: "repeat"}, {image: line(90, 24, 5), size: "100% 100%", repeat: "repeat"} ];
        case "scales": return [{image: `radial-gradient(ellipse at 50% 0%, transparent 0 10px, ${ink} 10.5px 11.5px, transparent 12px)`, size: `${24 * scale}px ${14 * scale}px`, repeat: "repeat"}];
        case "topographic": return [{image: `repeating-radial-gradient(ellipse at 32% 42%, transparent 0 ${7 * scale}px, ${ink} ${8 * scale}px ${8.8 * scale}px, transparent ${9.5 * scale}px ${17 * scale}px)`, size: `${88 * scale}px ${64 * scale}px`, repeat: "repeat"}];
        case "waves": return [{image: `repeating-radial-gradient(ellipse at 50% 100%, transparent 0 ${9 * scale}px, ${ink} ${10 * scale}px ${11 * scale}px, transparent ${12 * scale}px ${20 * scale}px)`, size: `${76 * scale}px ${54 * scale}px`, repeat: "repeat"}];
        case "wave-lines": return [{image: `repeating-linear-gradient(0deg, transparent 0 ${9 * scale}px, ${ink} ${9 * scale}px ${10 * scale}px, transparent ${10 * scale}px ${20 * scale}px)`, size: `100% ${42 * scale}px`, repeat: "repeat"}];
        case "concentric-arcs": return [{image: `repeating-radial-gradient(circle at 50% 100%, transparent 0 ${10 * scale}px, ${ink} ${10.8 * scale}px ${11.6 * scale}px, transparent ${12.4 * scale}px ${22 * scale}px)`, size: `${56 * scale}px ${38 * scale}px`, repeat: "repeat"}];
        case "mesh-glow": return [{image: `radial-gradient(ellipse at 18% 20%, ${ink}, transparent 42%)`, size: "100% 100%", repeat: "no-repeat"}, {image: `radial-gradient(ellipse at 82% 76%, ${rgba(layer.color, layer.opacity * 0.55)}, transparent 46%)`, size: "100% 100%", repeat: "no-repeat"}];
        case "aurora": return [{image: `linear-gradient(112deg, transparent 10%, ${ink} 34%, transparent 55%), linear-gradient(72deg, transparent 35%, ${rgba(layer.color, layer.opacity * 0.55)} 52%, transparent 75%)`, size: "100% 100%", repeat: "no-repeat"}];
        case "soft-blobs": return [{image: `radial-gradient(ellipse at 22% 30%, ${ink} 0%, transparent 38%), radial-gradient(ellipse at 78% 72%, ${rgba(layer.color, layer.opacity * 0.65)} 0%, transparent 42%)`, size: "100% 100%", repeat: "no-repeat"}];
        case "radial-light": return [{image: `radial-gradient(circle at ${layer.positionX}% ${layer.positionY}%, ${ink} 0%, transparent 62%)`, size: "100% 100%", repeat: "no-repeat"}];
        case "cosmos": return [{image: `radial-gradient(circle at 18% 28%, ${ink} 0 1px, transparent 1.8px), radial-gradient(circle at 72% 64%, ${ink} 0 1.5px, transparent 2px)`, size: "71px 63px", repeat: "repeat"}, {image: `radial-gradient(ellipse at 68% 28%, ${rgba(layer.color, layer.opacity * 0.35)}, transparent 48%)`, size: "100% 100%", repeat: "no-repeat"}];
        case "stars": return [{image: `radial-gradient(circle at 25% 30%, ${ink} 0 1.5px, transparent 2px), radial-gradient(circle at 70% 65%, ${ink} 0 1px, transparent 1.7px)`, size: "47px 53px", repeat: "repeat"}];
        case "starfield-dense": return [{image: `radial-gradient(circle, ${ink} 0 1px, transparent 1.8px)`, size: "17px 19px", repeat: "repeat"}, {image: `radial-gradient(circle at 25% 60%, ${ink} 0 0.7px, transparent 1.2px)`, size: "11px 13px", repeat: "repeat"}];
        case "paper-grain": return [{image: dots(0.5, 4), size: `${4 * scale}px ${4 * scale}px`, repeat: "repeat"}, {image: `radial-gradient(circle at 70% 30%, ${rgba(layer.color, layer.opacity * 0.3)} 0 0.5px, transparent 1px)`, size: "7px 9px", repeat: "repeat"}];
        case "subtle-noise": return [{image: dots(0.35, 3), size: `${3 * scale}px ${3 * scale}px`, repeat: "repeat"}, {image: `radial-gradient(circle, ${rgba(layer.color, layer.opacity * 0.3)} 0 0.3px, transparent 0.7px)`, size: "2px 3px", repeat: "repeat"}];
        case "network-nodes": return [{image: dots(1.7, 48), size: `${48 * scale}px ${48 * scale}px`, repeat: "repeat"}, {image: line(45, 48, 1), size: "100% 100%", repeat: "repeat"}, {image: line(-45, 48, 1), size: "100% 100%", repeat: "repeat"}];
        case "constellation": return [{image: `radial-gradient(circle at 18% 25%, ${ink} 0 1.7px, transparent 2.2px), radial-gradient(circle at 76% 18%, ${ink} 0 1.2px, transparent 1.8px), radial-gradient(circle at 62% 78%, ${ink} 0 1.5px, transparent 2px)`, size: "68px 58px", repeat: "repeat"}, {image: `linear-gradient(24deg, transparent 49.2%, ${rgba(layer.color, layer.opacity * 0.5)} 49.6% 50.4%, transparent 50.8%)`, size: "68px 58px", repeat: "repeat"}];
        case "circuit": return [{image: dots(1.4, 36), size: `${36 * scale}px ${36 * scale}px`, repeat: "repeat"}, {image: line(90, 36, 1), size: "100% 100%", repeat: "repeat"}, {image: line(0, 36, 1), size: "100% 100%", repeat: "repeat"}];
        case "maze": return [{image: `conic-gradient(from 90deg at 2px 2px, transparent 0 25%, ${ink} 0 26%, transparent 0 50%, ${ink} 0 51%, transparent 0 75%, ${ink} 0 76%, transparent 0)`, size: `${28 * scale}px ${28 * scale}px`, repeat: "repeat"}, {image: line(90, 14, 2), size: "100% 100%", repeat: "repeat"}];
        case "checkerboard": return [{image: `repeating-conic-gradient(${ink} 0 25%, transparent 0 50%)`, size: `${28 * scale}px ${28 * scale}px`, repeat: "repeat"}];
        default: return [];
    }
    })();
    if (!scaleFixedTile || scale === 1) return items;
    return items.map(item => ({
        ...item,
        size: item.size === "100% 100%"
            ? `${Math.round(100 * scale)}% ${Math.round(100 * scale)}%`
            : item.size.replace(/(-?\d+(?:\.\d+)?)px/g, (_match, raw) => `${Number(raw) * scale}px`)
    }));
}

export function renderBackgroundComposition(value: unknown): RenderedBackgroundComposition | undefined {
    const composition = normalizeBackgroundComposition(value);
    if (!composition) return undefined;
    const images: string[] = [];
    const sizes: string[] = [];
    const positions: string[] = [];
    const repeats: string[] = [];
    const blends: string[] = [];
    for (const layer of composition.layers) {
        if (!layer.enabled || layer.opacity <= 0) continue;
        const rendered = layer.kind === "pattern"
            ? patternImages(layer)
            : layer.kind === "css"
                ? (() => {
                    const cssImages = splitTopLevelCssList(layer.cssImage!);
                    const metadataAt = (value: string, index: number): string => {
                        const parts = splitTopLevelCssList(value);
                        return parts.length === 1 ? parts[0]! : parts[index]!;
                    };
                    return cssImages.map((image, index) => ({
                        image,
                        size: metadataAt(layer.cssSize!, index),
                        position: metadataAt(layer.cssPosition!, index),
                        repeat: metadataAt(layer.cssRepeat!, index)
                    }));
                })()
                : [{
                image: layer.kind === "linear-gradient"
                    ? `linear-gradient(${layer.angle}deg, transparent 0%, ${rgba(layer.color, layer.opacity)} 50%, transparent 100%)`
                    : `radial-gradient(ellipse at ${layer.positionX}% ${layer.positionY}%, ${rgba(layer.color, layer.opacity)}, transparent 70%)`,
                size: layer.kind === "linear-gradient"
                    ? `${Math.round(100 * layer.scale)}% ${Math.round(100 * layer.scale)}%`
                    : `${Math.round(100 * layer.scale)}% ${Math.round(100 * layer.scale)}%`,
                repeat: "no-repeat"
            }];
        for (const item of rendered) {
            for (const image of splitTopLevelCssList(item.image)) {
                images.push(image);
                sizes.push(item.size);
                const position = "position" in item && typeof item.position === "string"
                    ? item.position
                    : `${layer.positionX}% ${layer.positionY}%`;
                positions.push(position);
                repeats.push(item.repeat);
                blends.push(layer.blendMode);
            }
        }
    }
    if (images.length === 0) return undefined;
    return {
        image: images.join(", "),
        size: sizes.join(", "),
        position: positions.join(", "),
        repeat: repeats.join(", "),
        blendMode: blends.join(", ")
    };
}

export function applyBackgroundCompositionStyles(
    element: HTMLElement,
    value: unknown
): boolean {
    const rendered = renderBackgroundComposition(value);
    const properties = [
        "--vibgyor-composition-image",
        "--vibgyor-composition-size",
        "--vibgyor-composition-position",
        "--vibgyor-composition-repeat",
        "--vibgyor-composition-blend"
    ];
    if (!rendered) {
        properties.forEach(property => element.style.removeProperty(property));
        element.classList.remove("vibgyor-has-composition");
        return false;
    }
    element.style.setProperty(properties[0]!, rendered.image);
    element.style.setProperty(properties[1]!, rendered.size);
    element.style.setProperty(properties[2]!, rendered.position);
    element.style.setProperty(properties[3]!, rendered.repeat);
    element.style.setProperty(properties[4]!, rendered.blendMode);
    element.classList.add("vibgyor-has-composition");
    return true;
}
