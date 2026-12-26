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
    assert.equal(catalog.findThemeForNote(state.themes, state.archivedThemes, "legacy-theme")?.name, "Old theme");
});

test("a note can still resolve a deleted legacy theme by its old name", () => {
    const state = createState();
    catalog.removeCategoryFromCatalog(state, "old-category");
    assert.equal(catalog.findThemeForNote(state.themes, state.archivedThemes, undefined, "Old theme")?.id, "legacy-theme");
});

test("deleting a single legacy theme also preserves its note reference", () => {
    const state = createState();
    assert.equal(catalog.removeThemeFromCatalog(state, "legacy-theme"), true);
    assert.equal(state.archivedThemes[0]?.id, "legacy-theme");
    assert.equal(catalog.findThemeForNote(state.themes, state.archivedThemes, "legacy-theme")?.name, "Old theme");
});

test("older background entries are recognized only by the complete legacy signature", () => {
    const oldBackground = {
        id: "paper-abc123", name: "Paper", category: "paper",
        pageColor: "#f4ecd8", linkColor: "#315f9b",
        accentColor: "#b46a35", penColor: "#292b30"
    };
    assert.equal(catalog.isBackgroundCatalogEntry(oldBackground), true);
    assert.equal(catalog.isBackgroundCatalogEntry({...oldBackground, penColor: "#222222"}), false);
    assert.equal(catalog.isBackgroundCatalogEntry({...oldBackground, accentColor: "#b46a35 "}), false);
    assert.equal(catalog.isBackgroundCatalogEntry({...oldBackground, id: "paper"}), false);
    assert.equal(catalog.isBackgroundCatalogEntry({...oldBackground, isBackgroundOnly: true, penColor: "#222222"}), true);
});

test("new IDs avoid active, archived and tombstoned IDs", () => {
    const state = createState();
    state.removedThemeIds.push("paper-abc123");
    state.archivedThemes.push({id: "paper-abc124", name: "Archived", category: "old"});
    state.removedCategoryIds.push("paper-abc125");
    state.themeCategories.push({id: "paper-abc126", name: "Reserved"});
    state.themes.push({id: "paper-abc127", name: "Active", category: "old", pageColor: "#fff"});
    const id = catalog.createUniqueCatalogId("Paper", state, parseInt("abc123", 36));
    assert.equal(id, "paper-abc128");
});

test("failed save rolls back a category creation", async () => {
    const state = createState();
    const before = JSON.parse(JSON.stringify(state));
    const saved = await catalog.persistCatalogMutation(state, () => {
        state.themeCategories.push({id: "new-category", name: "New"});
    }, async () => { throw new Error("disk full"); });
    assert.equal(saved, false);
    assert.deepEqual(state, before);
});

test("failed save rolls back adding a background", async () => {
    const state = createState();
    const before = JSON.parse(JSON.stringify(state));
    const saved = await catalog.persistCatalogMutation(state, () => {
        state.themes.push({id: "new-bg", name: "New", category: "old-category", pageColor: "#ffffff"});
    }, async () => { throw new Error("disk full"); });
    assert.equal(saved, false);
    assert.deepEqual(state, before);
});

test("failed save rolls back deleting a background", async () => {
    const state = createState();
    const before = JSON.parse(JSON.stringify(state));
    const saved = await catalog.persistCatalogMutation(state, () => {
        catalog.removeThemeFromCatalog(state, "legacy-theme");
    }, async () => { throw new Error("disk full"); });
    assert.equal(saved, false);
    assert.deepEqual(state, before);
});

test("failed save rolls back deleting a category", async () => {
    const state = createState();
    const before = JSON.parse(JSON.stringify(state));
    const saved = await catalog.persistCatalogMutation(state, () => {
        catalog.removeCategoryFromCatalog(state, "old-category");
    }, async () => { throw new Error("disk full"); });
    assert.equal(saved, false);
    assert.deepEqual(state, before);
});

test("successful save keeps the catalog mutation", async () => {
    const state = createState();
    const saved = await catalog.persistCatalogMutation(state, () => {
        state.themeCategories.push({id: "new-category", name: "New"});
    }, async () => {});
    assert.equal(saved, true);
    assert.equal(state.themeCategories.some(item => item.id === "new-category"), true);
});

test("applying a background changes only the two background-owned properties", async () => {
    const frontmatter = {
        "theme-id": "old-theme",
        "theme-name": "Old theme",
        "pen-color": "#123456",
        "page-pattern": "grid",
        "pattern-scale": 1.5,
        "vibgyor_note": {colors: {text: "#abcdef"}}
    };
    const before = JSON.parse(JSON.stringify(frontmatter));
    await catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), "#abc");
    assert.equal(frontmatter["page-color"], "#abc");
    assert.equal(frontmatter["vibgyor-background-only"], true);
    for (const [key, value] of Object.entries(before)) assert.deepEqual(frontmatter[key], value);
});

test("invalid background colors are rejected before frontmatter writes", async () => {
    let called = false;
    await assert.rejects(
        catalog.writeBackgroundToNote(async mutate => { called = true; mutate({}); }, "red"),
        /Invalid background color/
    );
    assert.equal(called, false);
});

test("frontmatter write failures propagate to the modal error handler", async () => {
    await assert.rejects(
        catalog.writeBackgroundToNote(async () => { throw new Error("write denied"); }, "#ffffff"),
        /write denied/
    );
});
