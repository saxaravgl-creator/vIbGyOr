import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

const catalogSource = readFileSync(new URL("../src/builtInBackgroundCatalog.ts", import.meta.url), "utf8");
const catalogMatch = catalogSource.match(/export const BUILT_IN_BACKGROUND_CATALOG = (\[.*\]) as const;/s);
assert.ok(catalogMatch, "built-in catalog must export a JSON-compatible array");
const catalog = JSON.parse(catalogMatch[1]);
const legacySource = readFileSync(new URL("../src/legacy280BackgroundCatalog.ts", import.meta.url), "utf8");
const settingsSource = readFileSync(new URL("../src/settings.ts", import.meta.url), "utf8");
const legacyMatch = legacySource.match(new RegExp("export const LEGACY_280_BACKGROUND_CATALOG: readonly Legacy280BackgroundEntry\\[\\] = (\\[.*\\]);", "s"));
assert.ok(legacyMatch, "legacy 280 catalog must export its recipe data");
const legacyCatalog = JSON.parse(legacyMatch[1]);

const patternSource = readFileSync(new URL("../src/backgroundPatterns.ts", import.meta.url), "utf8");
const patternType = patternSource.match(/export type BackgroundPatternId =([\s\S]*?);/);
assert.ok(patternType, "pattern ID union must exist");
const patternIds = new Set([...patternType[1].matchAll(/"([^"]+)"/g)].map(match => match[1]));

test("ships all 695 unique built-in backgrounds", () => {
    assert.equal(catalog.length, 695);
    assert.equal(new Set(catalog.map(entry => entry.id)).size, 695);
    assert.ok(catalog.every(entry => entry.isBackgroundOnly === true));
    assert.ok(catalog.every(entry => entry.category === "builtin-695"));
});

test("built-in recipes use valid renderer schema and bounded values", () => {
    for (const entry of catalog) {
        assert.match(entry.pageColor, /^#[0-9a-f]{6}$/i, entry.id);
        assert.equal(entry.backgroundComposition.version, 1, entry.id);
        assert.ok(entry.backgroundComposition.layers.length > 0, entry.id);
        for (const layer of entry.backgroundComposition.layers) {
            assert.match(layer.id, /^[a-z0-9_-]{1,80}$/i, entry.id);
            assert.match(layer.color, /^#[0-9a-f]{6}$/i, entry.id);
            assert.ok(["pattern", "linear-gradient", "radial-gradient"].includes(layer.kind), entry.id);
            if (layer.kind === "pattern") assert.ok(patternIds.has(layer.patternId), `${entry.id}: ${layer.patternId}`);
            assert.ok(["normal", "multiply", "screen", "overlay", "soft-light"].includes(layer.blendMode), entry.id);
            assert.ok(layer.opacity >= 0 && layer.opacity <= 100, entry.id);
            assert.ok(layer.scale >= 0.2 && layer.scale <= 5, entry.id);
            assert.ok(layer.angle >= 0 && layer.angle <= 360, entry.id);
            assert.ok(layer.positionX >= 0 && layer.positionX <= 100, entry.id);
            assert.ok(layer.positionY >= 0 && layer.positionY <= 100, entry.id);
        }
    }
});

test("composition engine has no fixed layer-count ceiling", () => {
    const source = readFileSync(new URL("../src/backgroundComposition.ts", import.meta.url), "utf8");
    const editor = readFileSync(new URL("../src/PaletteBrowserModal.ts", import.meta.url), "utf8");
    assert.doesNotMatch(source, /MAX_BACKGROUND_LAYERS|MAX_STORED_BACKGROUND_LAYERS/);
    assert.doesNotMatch(source, /\.layers\.length\s*>\s*\d+/);
    assert.doesNotMatch(editor, /MAX_BACKGROUND_LAYERS|Достигнут предел/);
});

test("ships the separate legacy library with all 280 original recipes", () => {
    assert.equal(legacyCatalog.length, 280);
    assert.equal(new Set(legacyCatalog.map(entry => entry.id)).size, 280);
    assert.deepEqual(["VEL", "SIL", "BLO", "OPU"].map(prefix => legacyCatalog.filter(entry => entry.id.startsWith(prefix + "-")).length), [70, 70, 70, 70]);
    assert.deepEqual(["vel", "sil", "blo", "opu"].map(suffix => legacyCatalog.filter(entry => entry.category === "builtin-280-" + suffix).length), [70, 70, 70, 70]);
    assert.ok(legacyCatalog.every(entry => entry.isBackgroundOnly === true));
    for (const entry of legacyCatalog) {
        assert.match(entry.pageColor, /^#[0-9a-f]{6}$/i, entry.id);
        assert.equal(entry.backgroundComposition.version, 1, entry.id);
        assert.ok(entry.backgroundComposition.layers.length >= 3, entry.id);
        assert.ok(entry.backgroundComposition.layers.every(layer => layer.kind === "css" && typeof layer.cssImage === "string" && layer.cssImage.includes("gradient(") && !new RegExp("url\\s*\\(|var\\s*\\(", "i").test(layer.cssImage)), entry.id);
    }
});

test("keeps both background libraries separate and registered in default settings", () => {
    assert.equal(new Set([...catalog, ...legacyCatalog].map(entry => entry.id)).size, 975);
    assert.ok(settingsSource.includes("BUILT_IN_BACKGROUND_CATALOG"));
    assert.ok(settingsSource.includes("LEGACY_280_BACKGROUND_CATALOG"));
    assert.ok(settingsSource.includes('id: "builtin-695"'));
    for (const suffix of ["vel", "sil", "blo", "opu"]) assert.ok(settingsSource.includes('id: "builtin-280-' + suffix + '"'));
});


test("background-only defaults do not contain legacy theme color placeholders", () => {
    assert.ok(catalog.every(entry => !Object.hasOwn(entry, "linkColor") && !Object.hasOwn(entry, "accentColor") && !Object.hasOwn(entry, "penColor")));
    assert.ok(legacyCatalog.every(entry => !Object.hasOwn(entry, "linkColor") && !Object.hasOwn(entry, "accentColor") && !Object.hasOwn(entry, "penColor")));
});
