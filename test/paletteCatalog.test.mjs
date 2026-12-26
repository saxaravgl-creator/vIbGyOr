import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Buffer} from "node:buffer";
import {URL} from "node:url";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/paletteCatalog.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
const catalog = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

function createState() {
    const legacy = {
        id: "legacy-theme",
        name: "Old theme",
        category: "old-category",
        pageColor: "#ffffff",
        linkColor: "#3366cc",
        accentColor: "#ff9900",
        penColor: "#000000"
    };
    const background = {
        id: "paper-abc123",
        name: "Paper",
        category: "old-category",
        pageColor: "#f4ecd8",
        linkColor: "#315f9b",
        accentColor: "#b46a35",
        penColor: "#292b30",
        isBackgroundOnly: true
    };
    return {
        themes: [legacy, background],
        archivedThemes: [],
        themeCategories: [{id: "old-category", name: "Old"}],
        removedThemeIds: [],
        removedCategoryIds: []
    };
}

test("deleting a category removes its entries from the catalog and records tombstones", () => {
    const state = createState();
    const removedCount = catalog.removeCategoryFromCatalog(state, "old-category");

    assert.equal(removedCount, 2);
    assert.deepEqual(state.themes, []);
    assert.deepEqual(state.themeCategories, []);
    assert.deepEqual(state.removedThemeIds.sort(), ["legacy-theme", "paper-abc123"]);
    assert.deepEqual(state.removedCategoryIds, ["old-category"]);
});

test("deleting a category archives legacy themes but not background-only entries", () => {
    const state = createState();
    catalog.removeCategoryFromCatalog(state, "old-category");

    assert.deepEqual(state.archivedThemes.map(theme => theme.id), ["legacy-theme"]);
});

test("a note can still resolve a deleted legacy theme by its old ID", () => {
    const state = createState();
    catalog.removeCategoryFromCatalog(state, "old-category");

    assert.equal(
        catalog.findThemeForNote(state.themes, state.archivedThemes, "legacy-theme")?.name,
        "Old theme"
    );
});

test("a note can still resolve a deleted legacy theme by its old name", () => {
    const state = createState();
    catalog.removeCategoryFromCatalog(state, "old-category");

    assert.equal(
        catalog.findThemeForNote(state.themes, state.archivedThemes, undefined, "Old theme")?.id,
        "legacy-theme"
    );
});

test("deleting a single legacy theme also preserves its note reference", () => {
    const state = createState();
    assert.equal(catalog.removeThemeFromCatalog(state, "legacy-theme"), true);
    assert.equal(state.archivedThemes[0]?.id, "legacy-theme");
    assert.equal(catalog.findThemeForNote(state.themes, state.archivedThemes, "legacy-theme")?.name, "Old theme");
});
