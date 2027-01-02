import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const source = await readFile(new URL("../src/PaletteBrowserModal.ts", import.meta.url), "utf8");

test("background layer fields expose native controls through programmatically associated labels", () => {
    assert.match(source, /const field = \(label: string\): HTMLElement => \{[\s\S]*?return wrapper\.createEl\("label", \{text: label\}\);[\s\S]*?\};/);
    assert.match(source, /select\(field\("Тип слоя"\)/);
    assert.match(source, /const enabledField = field\("Видимость слоя"\)/);
    assert.match(source, /const colorField = field\("Цвет слоя"\)/);
});

test("layer action buttons have accessible names independent of icon glyphs", () => {
    assert.match(source, /attr: \{type: "button", title, "aria-label": title\}/);
    assert.match(source, /action\("↑", "Переместить выше"/);
    assert.match(source, /action\("↓", "Переместить ниже"/);
});

test("layer preview has a text alternative", () => {
    assert.match(source, /preview\.setAttribute\("role", "img"\)/);
    assert.match(source, /preview\.setAttribute\("aria-label", "Живой предпросмотр композиции фона"\)/);
});

test("layer editor keeps native select, range, checkbox and color controls", () => {
    assert.match(source, /wrapper\.createEl\("select"\)/);
    assert.match(source, /wrapper\.createEl\("input", \{attr: \{type: "range"/);
    assert.match(source, /enabledField\.createEl\("input", \{attr: \{type: "checkbox"/);
    assert.match(source, /colorField\.createEl\("input", \{attr: \{type: "color"/);
});

import ts from "typescript";

const patternsSource = await readFile(new URL("../src/backgroundPatterns.ts", import.meta.url), "utf8");
const compositionSource = await readFile(new URL("../src/backgroundComposition.ts", import.meta.url), "utf8");
const registeredPatternIds = [...patternsSource.matchAll(/\\{id:"([^"]+)"/g)].map(match => match[1]);
const moduleSource = compositionSource.replace(
    'import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";',
    `const BACKGROUND_PATTERN_IDS = ${JSON.stringify(registeredPatternIds)};\nconst isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`
);
const compiled = ts.transpileModule(moduleSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- The data URL is generated only from checked-in TypeScript source.
const composition = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("composition validator safely handles a deterministic malformed-input corpus", () => {
    const candidates = [null, undefined, true, 0, "bad", [], {}, {version: 2, layers: []}];
    for (let index = 0; index < 500; index++) {
        const candidate = {
            version: index % 5 === 0 ? 2 : 1,
            layers: [{
                id: index % 7 === 0 ? "__proto__" : `fuzz-${index}`,
                kind: ["pattern", "linear-gradient", "radial-gradient", "url"][index % 4],
                patternId: index % 3 === 0 ? "not-registered" : registeredPatternIds[index % registeredPatternIds.length],
                color: ["#abc", "#123456", "red", "url(javascript:alert(1))"][index % 4],
                opacity: index * 19 - 200,
                scale: index / 17,
                angle: index * 11,
                positionX: index - 100,
                positionY: 600 - index,
                blendMode: index % 2 ? "normal" : "url(javascript:bad)",
                enabled: index % 6 === 0 ? "yes" : true
            }]
        };
        candidates.push(candidate);
    }

    for (const candidate of candidates) {
        assert.doesNotThrow(() => composition.normalizeBackgroundComposition(candidate));
        const normalized = composition.normalizeBackgroundComposition(candidate);
        if (!normalized) continue;
        for (const layer of normalized.layers) {
            assert.ok(layer.opacity >= 0 && layer.opacity <= 100);
            assert.ok(layer.scale >= 0.2 && layer.scale <= 5);
            assert.ok(layer.angle >= 0 && layer.angle <= 360);
            assert.ok(layer.positionX >= 0 && layer.positionX <= 100);
            assert.ok(layer.positionY >= 0 && layer.positionY <= 100);
        }
        const rendered = composition.renderBackgroundComposition(normalized);
        if (rendered) assert.doesNotMatch(JSON.stringify(rendered), /javascript:|url\(/i);
    }
});
