import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";

export type BackgroundLayerKind = "pattern" | "linear-gradient" | "radial-gradient";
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

const clamp = (value: number, min: number, max: number): number =>
    Math.min(max, Math.max(min, value));

const isRecord = (value: unknown): value is Record<string, unknown> =>
    !!value && typeof value === "object" && !Array.isArray(value);

function normalizeNumber(value: unknown, fallback: number, min: number, max: number): number {
    const number = typeof value === "number" ? value : Number(value);
    return Number.isFinite(number) ? clamp(number, min, max) : fallback;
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

export function normalizeBackgroundComposition(value: unknown): BackgroundComposition | undefined {
    const compositionKeys = new Set(["version", "layers"]);
    const layerKeys = new Set([
        "id", "kind", "patternId", "color", "opacity", "scale", "angle",
        "positionX", "positionY", "blendMode", "enabled"
    ]);
    if (!isRecord(value) || Object.keys(value).some(key => !compositionKeys.has(key)) ||
        value.version !== 1 || !Array.isArray(value.layers)) return undefined;
    const layers: BackgroundLayer[] = [];
    const layerIds = new Set<string>();
    for (const candidate of value.layers) {
        if (!isRecord(candidate) || Object.keys(candidate).some(key => !layerKeys.has(key))) return undefined;
        if (candidate.enabled !== undefined && typeof candidate.enabled !== "boolean") return undefined;
        const kind = candidate.kind;
        if (kind !== "pattern" && kind !== "linear-gradient" && kind !== "radial-gradient") return undefined;
        const color = typeof candidate.color === "string" && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(candidate.color)
            ? candidate.color : undefined;
        const id = typeof candidate.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(candidate.id)
            ? candidate.id : undefined;
        if (!color || !id || layerIds.has(id)) return undefined;
        layerIds.add(id);
        const patternId = typeof candidate.patternId === "string" && isBackgroundPatternId(candidate.patternId)
            ? candidate.patternId : undefined;
        if ((kind === "pattern" && !patternId) || (kind !== "pattern" && candidate.patternId !== undefined)) return undefined;
        const blendMode = typeof candidate.blendMode === "string" &&
            BLEND_MODES.includes(candidate.blendMode as BackgroundBlendMode)
            ? candidate.blendMode as BackgroundBlendMode : "normal";
        layers.push({
            id,
            kind,
            ...(kind === "pattern" ? {patternId} : {}),
            color,
            opacity: normalizeNumber(candidate.opacity, 18, 0, 100),
            scale: normalizeNumber(candidate.scale, 1, 0.2, 5),
            angle: normalizeNumber(candidate.angle, 45, 0, 360),
            positionX: normalizeNumber(candidate.positionX, 50, 0, 100),
            positionY: normalizeNumber(candidate.positionY, 50, 0, 100),
            blendMode,
            enabled: candidate.enabled !== false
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
    switch (layer.patternId) {
        case "lined": return [{image: line(0, 28, 1), size: "100% 100%", repeat: "repeat"}];
        case "dotted": case "notebook-dots": return [{image: dots(1.2, 22), size: `${22 * scale}px ${22 * scale}px`, repeat: "repeat"}];
        case "grid": case "graph-paper-fine": case "blueprint": case "isometric": return grid(layer.patternId === "graph-paper-fine" ? 10 : 30);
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
        case "diamonds": case "chevrons": return [ {image: line(45, 20, 1), size: "100% 100%", repeat: "repeat"}, {image: line(-45, 20, 1), size: "100% 100%", repeat: "repeat"} ];
        case "triangles": return [{image: `repeating-conic-gradient(from 30deg at 50% 0%, transparent 0 60deg, ${ink} 60deg 61deg, transparent 61deg 120deg)`, size: `${36 * scale}px ${36 * scale}px`, repeat: "repeat"}];
        case "concentric-circles": case "ripple": return [{image: `repeating-radial-gradient(circle, transparent 0 ${9 * scale}px, ${ink} ${10 * scale}px ${11 * scale}px, transparent ${12 * scale}px ${20 * scale}px)`, size: `${42 * scale}px ${42 * scale}px`, repeat: "repeat"}];
        case "honeycomb": case "hexagonal": return [ {image: line(30, 30, 1), size: "100% 100%", repeat: "repeat"}, {image: line(150, 30, 1), size: "100% 100%", repeat: "repeat"} ];
        case "herringbone": case "woven": case "basket-weave": return [ {image: line(0, 12, 2), size: "100% 100%", repeat: "repeat"}, {image: line(90, 12, 2), size: "100% 100%", repeat: "repeat"} ];
        case "brick": return [ {image: line(0, 18, 1), size: "100% 100%", repeat: "repeat"}, {image: `repeating-linear-gradient(90deg, transparent 0 34px, ${ink} 34px 35px, transparent 35px 70px)`, size: `${70 * scale}px ${36 * scale}px`, repeat: "repeat"} ];
        case "plaid": return [ {image: line(0, 24, 5), size: "100% 100%", repeat: "repeat"}, {image: line(90, 24, 5), size: "100% 100%", repeat: "repeat"} ];
        case "scales": case "topographic": case "waves": case "wave-lines": case "concentric-arcs":
            return [{image: `repeating-radial-gradient(ellipse at ${layer.positionX}% ${layer.positionY}%, transparent 0 ${12 * scale}px, ${ink} ${13 * scale}px ${14 * scale}px, transparent ${15 * scale}px ${24 * scale}px)`, size: `${70 * scale}px ${60 * scale}px`, repeat: "repeat"}];
        case "mesh-glow": case "aurora": case "soft-blobs": case "radial-light": case "cosmos": case "stars": case "starfield-dense":
            return [{image: `radial-gradient(ellipse at ${layer.positionX}% ${layer.positionY}%, ${ink}, transparent 68%)`, size: "100% 100%", repeat: "no-repeat"}];
        case "subtle-noise": case "paper-grain": return [{image: dots(0.5, 4), size: `${4 * scale}px ${4 * scale}px`, repeat: "repeat"}];
        case "network-nodes": case "constellation": case "circuit": case "maze":
            return [{image: dots(1.4, 36), size: `${36 * scale}px ${36 * scale}px`, repeat: "repeat"}, {image: line(45, 36, 1), size: "100% 100%", repeat: "repeat"}];
        case "checkerboard": return [
            {image: `linear-gradient(45deg, ${ink} 25%, transparent 25%, transparent 75%, ${ink} 75%)`, size: `${24 * scale}px ${24 * scale}px`, repeat: "repeat"},
            {image: `linear-gradient(45deg, ${ink} 25%, transparent 25%, transparent 75%, ${ink} 75%)`, size: `${24 * scale}px ${24 * scale}px`, repeat: "repeat"}
        ];
        default: return [{image: dots(1, 20), size: `${20 * scale}px ${20 * scale}px`, repeat: "repeat"}];
    }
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
            : [{
                image: layer.kind === "linear-gradient"
                    ? `linear-gradient(${layer.angle}deg, transparent 0%, ${rgba(layer.color, layer.opacity)} 50%, transparent 100%)`
                    : `radial-gradient(ellipse at ${layer.positionX}% ${layer.positionY}%, ${rgba(layer.color, layer.opacity)}, transparent 70%)`,
                size: layer.kind === "linear-gradient" ? "100% 100%" : `${Math.round(100 * layer.scale)}% ${Math.round(100 * layer.scale)}%`,
                repeat: "no-repeat"
            }];
        for (const item of rendered) {
            images.push(item.image);
            sizes.push(item.size);
            positions.push(`${layer.positionX}% ${layer.positionY}%`);
            repeats.push(item.repeat);
            blends.push(layer.blendMode);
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
