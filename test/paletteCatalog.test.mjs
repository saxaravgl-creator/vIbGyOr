import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Buffer} from "node:buffer";
import {URL} from "node:url";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/paletteCatalog.ts", import.meta.url), "utf8");
const styles = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const modalSource = await readFile(new URL("../src/PaletteBrowserModal.ts", import.meta.url), "utf8");
const patternsSource = await readFile(new URL("../src/backgroundPatterns.ts", import.meta.url), "utf8");
const compositionSource = await readFile(new URL("../src/backgroundComposition.ts", import.meta.url), "utf8");
const mainSource = await readFile(new URL("../src/main.ts", import.meta.url), "utf8");
const themeModalSource = await readFile(new URL("../src/ThemeModal.ts", import.meta.url), "utf8");
const settingsSource = await readFile(new URL("../src/settings.ts", import.meta.url), "utf8");
const readmeSource = await readFile(new URL("../README.md", import.meta.url), "utf8");
const workflowSource = await readFile(new URL("../.github/workflows/lint.yml", import.meta.url), "utf8");
const registeredPatternIds = [...patternsSource.matchAll(/\{id:"([^"]+)"/g)].map(match => match[1]);
const catalogModuleSource = source.replace(
    'import {isBackgroundPatternId} from "./backgroundPatterns";',
    `const BACKGROUND_PATTERN_IDS = ${JSON.stringify(registeredPatternIds)};
const isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`
);
const compiled = ts.transpileModule(catalogModuleSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
const catalog = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const compositionModuleSource = compositionSource.replace(
    'import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";',
    `const BACKGROUND_PATTERN_IDS = ${JSON.stringify(registeredPatternIds)};\nconst isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`
);
const compositionCompiled = ts.transpileModule(compositionModuleSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
const composition = await import(`data:text/javascript;base64,${Buffer.from(compositionCompiled).toString("base64")}`);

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

test("deleting a background category preserves legacy themes and records only background tombstones", () => {
    const state = createState();
    const removedCount = catalog.removeCategoryFromCatalog(state, "old-category");
    assert.equal(removedCount, 1);
    assert.deepEqual(state.themes.map(theme => theme.id), ["legacy-theme"]);
    assert.deepEqual(state.themeCategories, [{id: "old-category", name: "Old"}]);
    assert.deepEqual(state.removedThemeIds, ["paper-abc123"]);
    assert.deepEqual(state.removedCategoryIds, ["old-category"]);
});

test("deleting a background category does not archive or remove legacy themes", () => {
    const state = createState();
    catalog.removeCategoryFromCatalog(state, "old-category");
    assert.deepEqual(state.archivedThemes, []);
    assert.equal(state.themes.some(theme => theme.id === "legacy-theme"), true);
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

test("background catalog cannot delete a legacy theme by ID", () => {
    const state = createState();
    assert.equal(catalog.removeThemeFromCatalog(state, "legacy-theme"), false);
    assert.equal(state.themes.some(theme => theme.id === "legacy-theme"), true);
    assert.equal(state.archivedThemes.length, 0);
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

test("failed save rolls back deleting a real background entry", async () => {
    const state = createState();
    const before = JSON.parse(JSON.stringify(state));
    let saveAttempted = false;
    const saved = await catalog.persistCatalogMutation(state, () => {
        assert.equal(catalog.removeThemeFromCatalog(state, "paper-abc123"), true);
        assert.equal(state.themes.some(theme => theme.id === "paper-abc123"), false);
    }, async () => {
        saveAttempted = true;
        assert.equal(state.themes.some(theme => theme.id === "paper-abc123"), false);
        throw new Error("disk full");
    });
    assert.equal(saveAttempted, true);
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

test("creating a category and background survives settings normalization after save", async () => {
    const state = createState();
    const defaults = {
        themes: [],
        archivedThemes: [],
        themeCategories: [],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const categorySaved = await catalog.persistCatalogMutation(state, () => {
        state.themeCategories.push({id: "new-category", name: "New"});
    }, async () => {});
    assert.equal(categorySaved, true);
    const backgroundSaved = await catalog.persistCatalogMutation(state, () => {
        state.themes.push(catalog.createBackgroundCatalogEntry(
            "new-paper-abc123", "New paper", "new-category", "#fafafa"
        ));
    }, async () => {});
    assert.equal(backgroundSaved, true);

    const reloaded = catalog.normalizePaletteCatalogSettings(JSON.parse(JSON.stringify(state)), defaults);
    assert.equal(reloaded.themeCategories.some(item => item.id === "new-category"), true);
    assert.equal(reloaded.themes.some(item => item.id === "new-paper-abc123"), true);
});

test("deleting a background category survives save and reload without losing legacy themes", async () => {
    const state = createState();
    const saved = await catalog.persistCatalogMutation(state, () => {
        assert.equal(catalog.removeCategoryFromCatalog(state, "old-category"), 1);
    }, async () => {});
    assert.equal(saved, true);

    const reloaded = catalog.normalizePaletteCatalogSettings(JSON.parse(JSON.stringify(state)), {
        themes: [],
        archivedThemes: [],
        themeCategories: [],
        removedThemeIds: [],
        removedCategoryIds: []
    });
    assert.equal(reloaded.themes.some(theme => theme.id === "paper-abc123"), false);
    assert.equal(reloaded.themes.some(theme => theme.id === "legacy-theme"), true);
    assert.equal(reloaded.themeCategories.some(category => category.id === "old-category"), true);
});

test("failed catalog save reports the original error to the UI handler", async () => {
    const state = createState();
    let reported;
    const saved = await catalog.persistCatalogMutation(state, () => {
        state.themeCategories.push({id: "failed-category", name: "Failed"});
    }, async () => { throw new Error("disk full"); }, error => { reported = error; });
    assert.equal(saved, false);
    assert.match(reported.message, /disk full/);
    assert.equal(state.themeCategories.some(category => category.id === "failed-category"), false);
});

test("applying a background changes only background-owned properties", async () => {
    const frontmatter = {
        "theme-id": "old-theme",
        "theme-name": "Old theme",
        "pen-color": "#123456",
        "page-pattern": "grid",
        "pattern-scale": 1.5,
        "vibgyor_note": {colors: {text: "#abcdef"}}
    };
    const before = JSON.parse(JSON.stringify(frontmatter));
    await catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), "#abc", "dotted");
    assert.equal(frontmatter["page-color"], "#abc");
    assert.equal(frontmatter["vibgyor-background-only"], true);
    assert.equal(frontmatter["page-pattern"], "dotted");
    for (const [key, value] of Object.entries(before)) {
        if (key !== "page-pattern") assert.deepEqual(frontmatter[key], value);
    }
});

test("applying a plain background removes the previously selected pattern", async () => {
    const frontmatter = {"page-pattern": "grid", "other-property": "keep"};
    await catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), "#ffffff");
    assert.equal("page-pattern" in frontmatter, false);
    assert.equal(frontmatter["other-property"], "keep");
});

test("all registered legacy and new patterns are accepted by the note writer", async () => {
    for (const pattern of registeredPatternIds) {
        const frontmatter = {};
        await catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), "#ffffff", pattern);
        assert.equal(frontmatter["page-pattern"], pattern, `registered pattern rejected: ${pattern}`);
    }
});

test("unsupported background patterns are rejected before frontmatter writes", async () => {
    let called = false;
    await assert.rejects(
        catalog.writeBackgroundToNote(async mutate => { called = true; mutate({}); }, "#ffffff", "made-up"),
        /Invalid background pattern/
    );
    assert.equal(called, false);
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

test("new background records contain no legacy palette color placeholders", () => {
    const entry = catalog.createBackgroundCatalogEntry("paper-abc123", "Paper", "paper", "#f4ecd8");
    assert.deepEqual(Object.keys(entry).sort(), ["category", "id", "isBackgroundOnly", "name", "pageColor"].sort());
    assert.equal(entry.isBackgroundOnly, true);
    assert.equal(entry.pageColor, "#f4ecd8");
    const patterned = catalog.createBackgroundCatalogEntry("paper-abc124", "Dotted", "paper", "#f4ecd8", "dotted");
    assert.equal(patterned.pagePattern, "dotted");
    assert.match(modalSource, /createBackgroundCatalogEntry/);
    assert.match(modalSource, /BACKGROUND_PATTERNS\.map/);
    assert.match(patternsSource, /id:"dotted",name:"Точки"/);
    assert.match(modalSource, /theme\.pagePattern/);
    assert.doesNotMatch(modalSource, /linkColor:\s*"#315f9b"/);
    assert.doesNotMatch(modalSource, /accentColor:\s*"#b46a35"/);
    assert.doesNotMatch(modalSource, /penColor:\s*"#292b30"/);
});

test("settings migration keeps old custom themes and applies theme/category tombstones", () => {
    const defaults = {
        themes: [{id: "builtin", name: "Built in", category: "normal", isPreset: true}],
        archivedThemes: [],
        themeCategories: [{id: "normal", name: "Normal"}],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const custom = {id: "my-theme", name: "Mine", category: "custom", isPreset: false};
    const removed = {id: "removed-theme", name: "Removed", category: "custom", isPreset: false};
    const deletedCategoryTheme = {id: "orphan-theme", name: "Orphan", category: "deleted-category", isPreset: false};
    const migrated = catalog.normalizePaletteCatalogSettings({
        themes: [defaults.themes[0], custom, removed, deletedCategoryTheme],
        themeCategories: [{id: "custom", name: "Custom"}, {id: "deleted-category", name: "Deleted"}],
        removedThemeIds: ["builtin", "removed-theme"],
        removedCategoryIds: ["deleted-category"],
        archivedThemes: [{id: "archived", name: "Archived", category: "legacy"}]
    }, defaults);
    assert.deepEqual(migrated.themes.map(theme => theme.id), ["my-theme", "orphan-theme"]);
    assert.deepEqual(migrated.themeCategories.map(category => category.id), ["normal", "custom", "deleted-category"]);
    assert.deepEqual(migrated.removedThemeIds, ["builtin", "removed-theme"]);
    assert.deepEqual(migrated.removedCategoryIds, ["deleted-category"]);
    assert.equal(migrated.archivedThemes[0].id, "archived");
});

test("settings migration from pre-catalog data restores defaults without inventing user entries", () => {
    const defaults = {
        themes: [{id: "builtin", name: "Built in", category: "normal", isPreset: true}],
        archivedThemes: [],
        themeCategories: [{id: "normal", name: "Normal"}],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const migrated = catalog.normalizePaletteCatalogSettings(null, defaults);
    assert.deepEqual(migrated, defaults);
});

test("catalog mutations are serialized and a failed rollback cannot erase a later mutation", async () => {
    const state = createState();
    let releaseFirstSave;
    let firstSaveStarted;
    const started = new Promise(resolve => { firstSaveStarted = resolve; });
    const firstSaveGate = new Promise(resolve => { releaseFirstSave = resolve; });
    const first = catalog.persistCatalogMutation(state, () => {
        state.themeCategories.push({id: "first", name: "First"});
    }, async () => {
        firstSaveStarted();
        await firstSaveGate;
        throw new Error("first save failed");
    });
    await started;
    let secondMutationRan = false;
    const second = catalog.persistCatalogMutation(state, () => {
        secondMutationRan = true;
        state.themeCategories.push({id: "second", name: "Second"});
    }, async () => {});
    assert.equal(secondMutationRan, false);
    releaseFirstSave();
    const [firstResult, secondResult] = await Promise.all([first, second]);
    assert.equal(firstResult, false);
    assert.equal(secondResult, true);
    assert.equal(secondMutationRan, true);
    assert.deepEqual(state.themeCategories.map(category => category.id), ["old-category", "second"]);
});

test("pattern ink color is chosen from the background and remains stable across Obsidian themes", () => {
    assert.equal(catalog.getPatternInkColor("#ffffff"), "#000000");
    assert.equal(catalog.getPatternInkColor("#fff"), "#000000");
    assert.equal(catalog.getPatternInkColor("#000000"), "#ffffff");
    assert.equal(catalog.getPatternInkColor("#123456"), "#ffffff");
});

test("checkerboard pattern does not paint an overlay over note content", () => {
    assert.doesNotMatch(styles, /pattern-checkerboard[^}]*markdown-preview-sizer[^}]*background\s*:/s);
    assert.doesNotMatch(styles, /pattern-checkerboard[^}]*cm-content[^}]*background\s*:/s);
});

test("background catalog previews expose every registered pattern variant", () => {
    assert.ok(modalSource.includes("pattern-${theme.pagePattern}"));
    assert.match(modalSource, /BACKGROUND_PATTERNS\.map/);
    const patterns = [...patternsSource.matchAll(/\{id:"([^"]+)"/g)].map(match => match[1]);
    assert.equal(patterns.length, 46);
    assert.equal(new Set(patterns).size, patterns.length);
    for (const pattern of patterns) {
        assert.ok(styles.includes("vibgyor-palette-preview.pattern-" + pattern), pattern);
    }
    assert.match(mainSource, /isBackgroundPatternId\(pattern\)/);
    assert.match(mainSource, /BACKGROUND_PATTERN_IDS\.map/);
});
test("background-only CSS changes note canvas surfaces but not global component color tokens", () => {
    const start = styles.indexOf("body .vibgyor-background-only .markdown-reading-view");
    const end = styles.indexOf("\n}", start);
    assert.ok(start >= 0 && end > start);
    const rule = styles.slice(start, end);
    assert.doesNotMatch(rule, /--background-(?:primary|primary-alt|secondary)\s*:/);
    assert.match(rule, /\.markdown-preview-view/);
    assert.match(rule, /\.cm-editor/);
    assert.match(rule, /\.cm-scroller/);
    assert.match(styles, /custom-note-theme\.custom-note-theme:not\(\.vibgyor-background-only\) \.external-link/);
});


test("settings migration ignores background tombstones for legacy themes and categories", () => {
    const legacy = {id: "legacy-theme", name: "Legacy", category: "shared", isPreset: false};
    const background = {id: "paper-abc123", name: "Paper", category: "shared", pageColor: "#fff", isBackgroundOnly: true};
    const defaults = {
        themes: [{id: "builtin", name: "Built in", category: "normal", isPreset: true}],
        archivedThemes: [],
        themeCategories: [{id: "normal", name: "Normal"}],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const migrated = catalog.normalizePaletteCatalogSettings({
        themes: [legacy, background],
        themeCategories: [{id: "shared", name: "Shared"}],
        removedThemeIds: ["legacy-theme", "paper-abc123"],
        removedCategoryIds: ["shared"]
    }, defaults);
    assert.equal(migrated.themes.some(theme => theme.id === "legacy-theme"), true);
    assert.equal(migrated.themes.some(theme => theme.id === "paper-abc123"), false);
    assert.equal(migrated.themeCategories.some(category => category.id === "shared"), true);
});

test("settings migration safely ignores malformed entries and deduplicates IDs", () => {
    const defaults = {
        themes: [{id: "builtin", name: "Built in", category: "normal", isPreset: true}],
        archivedThemes: [],
        themeCategories: [{id: "normal", name: "Normal"}],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const migrated = catalog.normalizePaletteCatalogSettings({
        themes: [null, 42, {}, {id: "duplicate", name: "First", category: "custom"}, {id: "duplicate", name: "Second", category: "custom"}],
        archivedThemes: [null, {}, {id: "archived", name: "Archived", category: "legacy"}],
        themeCategories: [null, {}, {id: "custom", name: "Custom"}]
    }, defaults);
    assert.deepEqual(migrated.themes.map(theme => theme.id), ["builtin", "duplicate"]);
    assert.equal(migrated.themes.find(theme => theme.id === "duplicate")?.name, "Second");
    assert.deepEqual(migrated.archivedThemes.map(theme => theme.id), ["archived"]);
});


test("background color values are normalized to safe HEX tokens", () => {
    assert.equal(catalog.normalizeHexColor("#abc"), "#abc");
    assert.equal(catalog.normalizeHexColor(" #AABBCC "), "#AABBCC");
    assert.equal(catalog.normalizeHexColor("red"), undefined);
    assert.equal(catalog.normalizeHexColor("url(https://example.com/x)"), undefined);
    assert.equal(catalog.normalizeHexColor(null), undefined);
});

test("VIBGYOR no longer exposes or packages the obsolete seven-color note bridge", () => {
    assert.doesNotMatch(mainSource, /applyNoteCssBridge|clearNoteCssBridge|refreshNoteCssBridge/);
    assert.doesNotMatch(settingsSource, /noteCssBridgeEnabled|Individual note CSS bridge|vibgyor_note/);
    assert.doesNotMatch(readmeSource, /vibgyor-note-bridge\.css|Enable \*\*Individual note CSS bridge\*\*|Add a `vibgyor_note` block/);
    assert.doesNotMatch(workflowSource, /vibgyor-note-bridge/);
    assert.match(mainSource, /delete loadedData\.noteCssBridgeEnabled/);
    assert.match(workflowSource, /vibgyor-plugin\.zip/);
});


test("versioned background composition accepts many safe layers and clamps controls", () => {
    const layers = Array.from({length: 40}, (_, index) => ({
        id: `layer-${index}`,
        kind: "pattern",
        patternId: index % 2 ? "dotted" : "aurora",
        color: "#abc",
        opacity: 140,
        scale: 99,
        angle: -10,
        positionX: 120,
        positionY: -5,
        blendMode: "url(javascript:bad)",
        enabled: true
    }));
    const normalized = composition.normalizeBackgroundComposition({version: 1, layers});
    assert.equal(normalized.layers.length, 40);
    assert.equal(normalized.layers[0].opacity, 100);
    assert.equal(normalized.layers[0].scale, 5);
    assert.equal(normalized.layers[0].angle, 0);
    assert.equal(normalized.layers[0].positionX, 100);
    assert.equal(normalized.layers[0].positionY, 0);
    assert.equal(normalized.layers[0].blendMode, "normal");
});

test("composition renderer preserves layer order and emits only validated CSS image data", () => {
    const rendered = composition.renderBackgroundComposition({
        version: 1,
        layers: [
            {id: "base", kind: "pattern", patternId: "grid", color: "#123456", opacity: 20, scale: 1, enabled: true},
            {id: "glow", kind: "radial-gradient", color: "#abcdef", opacity: 35, scale: 1.2, positionX: 20, positionY: 70, enabled: true},
            {id: "hidden", kind: "pattern", patternId: "stars", color: "#fff", opacity: 80, enabled: false}
        ]
    });
    assert.ok(rendered);
    assert.match(rendered.image, /rgba\(18, 52, 86, 0.2\)/);
    assert.match(rendered.image, /rgba\(171, 205, 239, 0.35\)/);
    assert.doesNotMatch(rendered.image, /javascript:|url\(/i);
    assert.doesNotMatch(rendered.image, /stars/);
    assert.equal(rendered.blendMode.split(",").length, 3);
});

test("composition validator rejects unsupported schema versions, unsafe colors and unknown patterns", () => {
    assert.equal(composition.normalizeBackgroundComposition({version: 2, layers: []}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{id: "x", kind: "pattern", patternId: "unknown", color: "#fff"}]}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{id: "x", kind: "pattern", patternId: "dotted", color: "red"}]}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: "bad"}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [], futureField: true}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{id: "x", kind: "pattern", patternId: "dotted", color: "#fff", futureField: true}]}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{id: "x", kind: "pattern", patternId: "dotted", color: "#fff"}, {id: "x", kind: "pattern", patternId: "grid", color: "#000"}]}), undefined);
});

test("applying a composition to a note stores a versioned object and removes the ambiguous legacy pattern", async () => {
    const frontmatter = {"page-pattern": "grid", "other-property": "keep"};
    const value = {version: 1, layers: [{id: "one", kind: "pattern", patternId: "dotted", color: "#000000", opacity: 20, scale: 1, enabled: true}]};
    await catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), "#f4ecd8", undefined, value);
    assert.equal(frontmatter["page-color"], "#f4ecd8");
    assert.equal(frontmatter["vibgyor-background-only"], true);
    assert.deepEqual(frontmatter["vibgyor-background"], value);
    assert.equal("page-pattern" in frontmatter, false);
    assert.equal(frontmatter["other-property"], "keep");
});

test("background catalog records can store an optional composition without legacy color fields", () => {
    const value = {version: 1, layers: []};
    const entry = catalog.createBackgroundCatalogEntry("layered-abc123", "Layered", "paper", "#fafafa", undefined, value);
    assert.deepEqual(entry.backgroundComposition, value);
    assert.equal(entry.isBackgroundOnly, true);
    assert.equal("linkColor" in entry, false);
});

test("layered composition renderer and editor are integrated only through the existing background UI", () => {
    assert.ok(mainSource.includes("normalizeBackgroundComposition(frontmatter['vibgyor-background'])"));
    assert.match(mainSource, /applyBackgroundCompositionStyles/);
    assert.ok(mainSource.includes("applyBackgroundCompositionStyles(view.containerEl, undefined)"));
    assert.match(modalSource, /Добавить слой/);
    assert.match(modalSource, /Дублировать слой/);
    assert.match(modalSource, /Видимость слоя/);
    assert.match(modalSource, /Переместить выше/);
    assert.match(modalSource, /private async editPalette/);
    assert.match(styles, /vibgyor-has-composition/);
});


test("switching a layer renderer removes incompatible pattern data and restores a safe default", () => {
    const layer = {id: "switchable", kind: "pattern", patternId: "aurora", color: "#abcdef", opacity: 40, scale: 1, angle: 45, positionX: 50, positionY: 50, blendMode: "normal", enabled: true};
    composition.setBackgroundLayerKind(layer, "linear-gradient");
    assert.equal(layer.kind, "linear-gradient");
    assert.equal("patternId" in layer, false);
    assert.ok(composition.normalizeBackgroundComposition({version: 1, layers: [layer]}));
    composition.setBackgroundLayerKind(layer, "pattern");
    assert.equal(layer.patternId, "dotted");
    assert.ok(composition.normalizeBackgroundComposition({version: 1, layers: [layer]}));
});

test("every registered pattern has a distinct multi-layer renderer output", () => {
    const ids = [...patternsSource.matchAll(/\{id:"([^"]+)"/g)].map(match => match[1]);
    const outputs = ids.map(patternId => {
        const rendered = composition.renderBackgroundComposition({version: 1, layers: [{id: "pattern", kind: "pattern", patternId, color: "#345678", opacity: 32, scale: 1, angle: 45, positionX: 50, positionY: 50, blendMode: "normal", enabled: true}]});
        assert.ok(rendered, `missing renderer for ${patternId}`);
        assert.ok(rendered.image.length > 0, `empty renderer for ${patternId}`);
        return JSON.stringify(rendered);
    });
    assert.equal(new Set(outputs).size, ids.length, "each registered ID must produce a distinct rendered composition");
});

test("layer editor includes a live preview and refreshes it for every visual control", () => {
    assert.match(modalSource, /vibgyor-background-composition-preview/);
    assert.match(modalSource, /private updatePreview\(\)/);
    assert.match(modalSource, /this\.updatePreview\(\)/);
    assert.match(modalSource, /setBackgroundLayerKind\(layer/);
});


test("linear gradient scale changes rendered background dimensions", () => {
    const make = scale => composition.renderBackgroundComposition({
        version: 1,
        layers: [{id: "linear", kind: "linear-gradient", color: "#123456", opacity: 40, scale, angle: 35, positionX: 50, positionY: 50, blendMode: "normal", enabled: true}]
    });
    assert.notEqual(make(0.5).size, make(2).size);
    assert.match(make(2).size, /200% 200%/);
});

test("radial gradient position and scale are represented in rendered CSS", () => {
    const rendered = composition.renderBackgroundComposition({
        version: 1,
        layers: [{id: "radial", kind: "radial-gradient", color: "#abcdef", opacity: 40, scale: 1.8, positionX: 17, positionY: 83, enabled: true}]
    });
    assert.match(rendered.image, /17% 83%/);
    assert.equal(rendered.size, "100% 100%");
    assert.ok(rendered.image.includes("transparent 126%"));
    assert.equal(rendered.position, "50% 50%");
});

test("fixed-tile pattern families respond to scale", () => {
    const make = scale => composition.renderBackgroundComposition({
        version: 1,
        layers: [{id: "stars", kind: "pattern", patternId: "stars", color: "#123456", opacity: 40, scale, positionX: 50, positionY: 50, enabled: true}]
    });
    assert.notEqual(make(0.5).size, make(2).size);
});

test("legacy background editor migrates pattern scale and blocks unknown legacy IDs", () => {
    assert.match(modalSource, /legacyLayer\.scale = normalizeBackgroundLayerScale\(initial\.patternScale\)/);
    assert.match(modalSource, /unknownLegacyPattern/);
    assert.match(modalSource, /this\.invalidInitialComposition = \(hasSavedComposition && !saved\) \|\| unknownLegacyPattern/);
});

test("invalid versioned note composition suppresses legacy fallback", () => {
    assert.match(mainSource, /invalidBackgroundComposition = hasBackgroundComposition && !backgroundComposition/);
    assert.match(mainSource, /backgroundComposition \|\| invalidBackgroundComposition/);
});


test("composition style application updates real CSS properties and clears stale state", () => {
    const properties = new Map();
    const classes = new Set();
    const element = {
        style: {
            setProperty: (key, value) => properties.set(key, value),
            removeProperty: key => properties.delete(key)
        },
        classList: {
            add: value => classes.add(value),
            remove: value => classes.delete(value)
        }
    };
    const layer = {id: "preview", kind: "linear-gradient", color: "#123456", opacity: 40, scale: 1, angle: 45, enabled: true};
    assert.equal(composition.applyBackgroundCompositionStyles(element, {version: 1, layers: [layer]}), true);
    assert.equal(classes.has("vibgyor-has-composition"), true);
    const originalSize = properties.get("--vibgyor-composition-size");
    layer.scale = 2;
    composition.applyBackgroundCompositionStyles(element, {version: 1, layers: [layer]});
    assert.notEqual(properties.get("--vibgyor-composition-size"), originalSize);
    assert.equal(composition.applyBackgroundCompositionStyles(element, undefined), false);
    assert.equal(classes.has("vibgyor-has-composition"), false);
    assert.equal(properties.size, 0);
});

test("invalid note composition displays a warning only once per open file", () => {
    assert.match(mainSource, /invalidBackgroundNoticePaths/);
    assert.match(mainSource, /неизвестная или повреждённая композиция фона/);
});


test("pattern registry owns the ID union and renderer coverage is compile-time exhaustive", () => {
    assert.match(patternsSource, /export type BackgroundPatternId = typeof BACKGROUND_PATTERNS\[number\]\["id"\]/);
    assert.match(compositionSource, /default:\s*return assertNever\(patternId\)/);
    assert.doesNotMatch(patternsSource, /renderer:/);
});

test("layered backgrounds are painted on the visible Reading View and Live Preview surfaces", () => {
    assert.match(styles, /vibgyor-has-composition \.markdown-preview-view/);
    assert.match(styles, /vibgyor-has-composition \.cm-scroller/);
});


test("every registered legacy and new pattern paints the visible Reading View surface", () => {
    for (const pattern of registeredPatternIds) {
        assert.ok(
            styles.includes(`body .custom-note-theme.pattern-${pattern} .markdown-preview-view`),
            `Reading View surface missing for pattern: ${pattern}`
        );
    }
});

test("legacy pattern scale normalization does not coerce null or booleans", () => {
    assert.equal(composition.normalizeBackgroundLayerScale(null), 1);
    assert.equal(composition.normalizeBackgroundLayerScale(false), 1);
    assert.equal(composition.normalizeBackgroundLayerScale(true), 1);
    assert.equal(composition.normalizeBackgroundLayerScale("2.5"), 2.5);
    assert.equal(composition.normalizeBackgroundLayerScale(99), 5);
});

test("radial gradient position is applied once to the hotspot, not again to the image", () => {
    const rendered = composition.renderBackgroundComposition({
        version: 1,
        layers: [{
            id: "radial-position",
            kind: "radial-gradient",
            color: "#abcdef",
            opacity: 40,
            scale: 1.5,
            positionX: 20,
            positionY: 70,
            blendMode: "normal",
            enabled: true
        }]
    });
    assert.ok(rendered);
    assert.ok(rendered.image.includes("radial-gradient(ellipse at 20% 70%"));
    assert.equal(rendered.position, "50% 50%");
});

test("radial-light pattern position is not applied a second time to its scaled tile", () => {
    const rendered = composition.renderBackgroundComposition({
        version: 1,
        layers: [{
            id: "radial-light-position",
            kind: "pattern",
            patternId: "radial-light",
            color: "#abcdef",
            opacity: 40,
            scale: 1.5,
            positionX: 20,
            positionY: 70,
            blendMode: "normal",
            enabled: true
        }]
    });
    assert.ok(rendered);
    assert.ok(rendered.image.includes("radial-gradient(circle at 20% 70%"));
    assert.ok(rendered.image.includes("transparent 93%"));
    assert.equal(rendered.size, "100% 100%");
    assert.equal(rendered.position, "50% 50%");
});

test("malformed numeric values use defaults instead of coercing null and booleans", () => {
    const normalized = composition.normalizeBackgroundComposition({
        version: 1,
        layers: [{
            id: "safe-numbers",
            kind: "pattern",
            patternId: "dotted",
            color: "#abc",
            opacity: null,
            scale: true,
            angle: "",
            positionX: false,
            positionY: "not-a-number",
            blendMode: "normal",
            enabled: true
        }]
    });
    assert.ok(normalized);
    assert.equal(normalized.layers[0].opacity, 18);
    assert.equal(normalized.layers[0].scale, 1);
    assert.equal(normalized.layers[0].angle, 45);
    assert.equal(normalized.layers[0].positionX, 50);
    assert.equal(normalized.layers[0].positionY, 50);
});


test("legacy theme editor clears a stale multi-layer composition when applying a legacy theme", () => {
    assert.match(themeModalSource, /clearBackgroundCompositionFrontmatter\(frontmatter\)/);
    assert.match(themeModalSource, /import \{clearBackgroundCompositionFrontmatter\} from "\.\/backgroundComposition"/);
});

test("legacy theme editor reads pattern options from the canonical 46-pattern registry", () => {
    assert.match(themeModalSource, /import \{BACKGROUND_PATTERNS\} from "\.\/backgroundPatterns"/);
    assert.match(themeModalSource, /for \(const pattern of BACKGROUND_PATTERNS\)/);
    assert.doesNotMatch(themeModalSource, /const allPatterns: Record<string, \{name: string, cat: string\}>/);
  });

test("legacy scale normalization preserves the historical 0.1 lower bound", () => {
    assert.equal(composition.normalizeBackgroundLayerScale(0.1), 0.1);
    assert.equal(composition.normalizeBackgroundLayerScale("0.1"), 0.1);
    assert.equal(composition.normalizeBackgroundLayerScale(null), 1);
    assert.equal(composition.normalizeBackgroundLayerScale(true), 1);
  });

test("linear gradient layers expose editable X/Y position controls", () => {
    assert.match(modalSource, /layer\.kind === "linear-gradient" \|\| layer\.kind === "radial-gradient"/);
    const rendered = composition.renderBackgroundComposition({
        version: 1,
        layers: [{
            id: "linear-position",
            kind: "linear-gradient",
            color: "#abcdef",
            opacity: 40,
            scale: 1,
            angle: 45,
            positionX: 20,
            positionY: 70,
            blendMode: "normal",
            enabled: true
        }]
    });
    assert.ok(rendered);
    assert.equal(rendered.position, "20% 70%");
  });


test("legacy composition cleanup removes only plugin-owned background metadata", () => {
    const frontmatter = {
        "vibgyor-background": {version: 1, layers: []},
        "vibgyor-background-only": true,
        "page-color": "#123456",
        "custom-user-field": "preserve"
    };
    composition.clearBackgroundCompositionFrontmatter(frontmatter);
    assert.deepEqual(frontmatter, {
        "page-color": "#123456",
        "custom-user-field": "preserve"
    });
});


const paletteCatalogText = await readFile(new URL("../docs/PALETTE_CATALOG.md", import.meta.url), "utf8");
const paletteRecipeBlocks = paletteCatalogText
    .split(/(?=^###\s+[A-Z0-9]{3,4}-\d{3}\s+·|^##\s)/m)
    .filter(block => /^###\s+[A-Z0-9]{3,4}-\d{3}\s+·/.test(block));
const expandedPaletteRecipes = paletteRecipeBlocks.filter(block => !/^###\s+(?:VEL|SIL|BLO|OPU)-/.test(block));
const paletteLayerLine = /^- \*\*Слои для переноса \(сверху вниз\):\*\*(.*)$/m;
const paletteLayerPattern = /\x60([^\x60]+)\x60:\s*\x60(pattern|linear-gradient|radial-gradient)\x60(?:\s*\/\s*patternId\s*\x60([^\x60]+)\x60)?,\s*color\s+(#[0-9A-Fa-f]{6}),\s*opacity\s+(\d+),\s*scale\s+([\d.]+),\s*angle\s+([\d.]+)°?,\s*positionX\s+([\d.]+),\s*positionY\s+([\d.]+),\s*blendMode\s*\x60([^\x60]+)\x60,\s*enabled\s+(true|false)/g;

function parsePaletteRecipeLayers(block) {
    const recipeId = block.match(/^###\s+(\S+)/)[1];
    const line = block.match(paletteLayerLine)?.[1];
    assert.ok(line, recipeId + ": missing layer schema");
    const layers = [...line.matchAll(paletteLayerPattern)].map(match => ({
        id: match[1], kind: match[2], patternId: match[3] ?? null, color: match[4],
        opacity: Number(match[5]), scale: Number(match[6]), angle: Number(match[7]),
        x: Number(match[8]), y: Number(match[9]), blend: match[10], enabled: match[11] === "true"
    }));
    assert.ok(layers.length > 0, recipeId + ": no parsable layers");
    return layers;
}

function expectedPaletteRecipeSummary(layers) {
    const patterns = layers.filter(layer => layer.kind === "pattern");
    const linear = layers.filter(layer => layer.kind === "linear-gradient");
    const radial = layers.filter(layer => layer.kind === "radial-gradient");
    const position = layer => layer.x + "% " + layer.y + "%";
    const patternText = patterns.length
        ? patterns.map(layer => layer.patternId + " (opacity " + layer.opacity + "%, scale " + layer.scale + ", " + position(layer) + ", " + layer.blend + ")").join("; ")
        : "нет";
    const linearText = linear.length
        ? linear.map(layer => layer.angle + "° / " + layer.color + " / " + layer.opacity + "%").join("; ")
        : "нет";
    const radialText = radial.length
        ? radial.map(layer => position(layer) + " / " + layer.color + " / " + layer.opacity + "%").join("; ")
        : "нет";
    const signature = layers.map(layer => layer.kind === "pattern"
        ? layer.patternId + "@" + layer.opacity + "/" + layer.scale + "/" + position(layer) + "/" + layer.blend
        : layer.kind + "@" + layer.color + "/" + layer.opacity + "/" + layer.angle + "/" + position(layer) + "/" + layer.blend
    ).join("; ");
    return {
        composition: "базовый цвет + " + layers.length + " слоёв (" + patterns.length + " паттернов, " + linear.length + " линейных и " + radial.length + " радиальных градиентов). Паттерны: " + patternText + ". Линейные градиенты: " + linearText + ". Радиальные градиенты: " + radialText + ".",
        difference: "Композиционный профиль: " + signature + "."
    };
}

test("expanded palette catalog contains 695 recipes and 2648 complete layers", () => {
    assert.equal(paletteRecipeBlocks.length, 975);
    assert.equal(expandedPaletteRecipes.length, 695);
    const allLayerIds = expandedPaletteRecipes.flatMap(block => parsePaletteRecipeLayers(block).map(layer => layer.id));
    assert.equal(allLayerIds.length, 2648);
    assert.equal(new Set(allLayerIds).size, allLayerIds.length);
});

test("expanded palette recipes use only renderer-supported layer fields and values", () => {
    for (const block of expandedPaletteRecipes) {
        const recipeId = block.match(/^###\s+(\S+)/)[1];
        assert.match(block, /^- \*\*Основа:\*\*\s*#[0-9A-Fa-f]{6}/m, recipeId);
        assert.match(block, /^- \*\*Палитра:\*\*/m, recipeId);
        const accent = block.match(/световой акцент\s*(#[0-9A-Fa-f]{6})/i)?.[1]?.toLowerCase();
        assert.ok(accent, recipeId + ": missing light accent");
        const layers = parsePaletteRecipeLayers(block);
        assert.ok(layers.some(layer => layer.color.toLowerCase() === accent), recipeId + ": light accent is not used by a layer");
        for (const layer of layers) {
            assert.match(layer.id, /^[A-Za-z0-9_-]{1,80}$/);
            assert.match(layer.color, /^#[0-9A-Fa-f]{6}$/);
            assert.ok(layer.opacity >= 0 && layer.opacity <= 100, recipeId + ": opacity out of range");
            assert.ok(layer.scale >= 0.2 && layer.scale <= 5, recipeId + ": scale out of range");
            assert.ok(layer.angle >= 0 && layer.angle <= 360, recipeId + ": angle out of range");
            assert.ok(layer.x >= 0 && layer.x <= 100 && layer.y >= 0 && layer.y <= 100, recipeId + ": position out of range");
            assert.ok(["normal", "multiply", "screen", "overlay", "soft-light"].includes(layer.blend), recipeId + ": unsupported blend mode");
            assert.equal(layer.enabled, true, recipeId + ": disabled layer");
            if (layer.kind === "pattern") {
                assert.ok(layer.patternId && registeredPatternIds.includes(layer.patternId), recipeId + ": unknown pattern");
            } else {
                assert.equal(layer.patternId, null, recipeId + ": gradient must not contain patternId");
            }
        }
    }
});

test("expanded palette composition and difference descriptions match exact layer parameters", () => {
    const descriptions = [];
    for (const block of expandedPaletteRecipes) {
        const recipeId = block.match(/^###\s+(\S+)/)[1];
        const expected = expectedPaletteRecipeSummary(parsePaletteRecipeLayers(block));
        const compositionLine = block.match(/^- \*\*Композиция:\*\*\s*(.+)$/m)?.[1];
        const differenceLine = block.match(/^- \*\*Отличие рецепта:\*\*\s*(.+)$/m)?.[1];
        assert.equal(compositionLine, expected.composition, recipeId + ": composition description drift");
        assert.equal(differenceLine, expected.difference, recipeId + ": difference description drift");
        descriptions.push(differenceLine);
    }
    assert.equal(new Set(descriptions).size, descriptions.length);
});

test("non-linear layer angles stay neutral because the current renderer does not apply them", () => {
    for (const block of expandedPaletteRecipes) {
        const recipeId = block.match(/^###\s+(\S+)/)[1];
        for (const layer of parsePaletteRecipeLayers(block)) {
            if (layer.kind !== "linear-gradient") {
                assert.equal(layer.angle, 0, recipeId + ": unused angle must be neutral");
            }
        }
    }
});
