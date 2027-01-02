import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const source = await readFile(new URL("../src/PaletteBrowserModal.ts", import.meta.url), "utf8");

test("background layer fields expose native controls through programmatically associated labels", () => {
    assert.match(source, /const field = \(label: string\): HTMLElement => \{[\s\S]*?return wrapper\.createEl\("label", \{text: label\}\);[\s\S]*?\};/);
    assert.match(source, /select\(field\("Тип слоя"\)/);
    assert.match(source, /field\("Видимость слоя"\)\.createEl\("input"/);
    assert.match(source, /field\("Цвет слоя"\)\.createEl\("input"/);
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
    assert.match(source, /field\("Видимость слоя"\)\.createEl\("input", \{attr: \{type: "checkbox"/);
    assert.match(source, /field\("Цвет слоя"\)\.createEl\("input", \{attr: \{type: "color"/);
});
