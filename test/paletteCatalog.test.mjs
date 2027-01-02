import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Buffer} from "node:buffer";
import {URL} from "node:url";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/paletteCatalog.ts", import.meta.url), "utf8");
const legacyCatalogSource = await readFile(new URL("../src/legacy280BackgroundCatalog.ts", import.meta.url), "utf8");
const styles = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const modalSource = await readFile(new URL("../src/PaletteBrowserModal.ts", import.meta.url), "utf8");
const patternsSource = await readFile(new URL("../src/backgroundPatterns.ts", import.meta.url), "utf8");
const compositionSource = await readFile(new URL("../src/backgroundComposition.ts", import.meta.url), "utf8");
const mainSource = await readFile(new URL("../src/main.ts", import.meta.url), "utf8");
const themeModalSource = await readFile(new URL("../src/ThemeModal.ts", import.meta.url), "utf8");
const settingsSource = await readFile(new URL("../src/settings.ts", import.meta.url), "utf8");
const readmeSource = await readFile(new URL("../README.md", import.meta.url), "utf8");
const workflowSource = await readFile(new URL("../.github/workflows/lint.yml", import.meta.url), "utf8");
const catalogSource = source
    .replace('import {normalizeBackgroundComposition} from "./backgroundComposition";',
        'const normalizeBackgroundComposition = value => value && value.version === 1 && Array.isArray(value.layers) ? value : undefined;')
    .replace('import {isBackgroundPatternId} from "./backgroundPatterns";',
        `const BACKGROUND_PATTERN_IDS = ${JSON.stringify([...patternsSource.matchAll(/\{id:"([^"]+)"/g)].map(match => match[1]))}; const isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`);
const compiled = ts.transpileModule(catalogSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- The data URL is generated only from checked-in TypeScript source.
const catalog = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const registeredPatternIds = [...patternsSource.matchAll(/\{id:"([^"]+)"/g)].map(match => match[1]);
const compositionModuleSource = compositionSource.replace(
    'import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";',
    `const BACKGROUND_PATTERN_IDS = ${JSON.stringify(registeredPatternIds)};\nconst isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`
);
const compositionCompiled = ts.transpileModule(compositionModuleSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- The data URL is generated only from checked-in TypeScript source.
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
    assert.deepEqual(state.removedCategoryIds, []);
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
    assert.deepEqual(migrated.themes.map(theme => theme.id), ["my-theme"]);
    assert.equal(migrated.themes.find(theme => theme.id === "my-theme")?.name, "Mine");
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
    assert.doesNotMatch(styles, /pattern-checkerboard[^}]*markdown-preview-sizer[^}]*background\\s*:/s);
    assert.doesNotMatch(styles, /pattern-checkerboard[^}]*cm-content[^}]*background\\s*:/s);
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


test("settings migration gives individual theme tombstones precedence over category tombstones", () => {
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
    assert.equal(migrated.themes.some(theme => theme.id === "legacy-theme"), false);
    assert.equal(migrated.themes.some(theme => theme.id === "paper-abc123"), false);
    assert.equal(migrated.themeCategories.some(category => category.id === "shared"), false);
});

test("settings migration safely quarantines malformed entries and preserves duplicate IDs", () => {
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
    assert.deepEqual(migrated.themes.map(theme => theme.id), ["builtin", "duplicate", "duplicate-duplicate-2"]);
    assert.equal(migrated.themes.find(theme => theme.id === "duplicate")?.name, "First");
    assert.equal(migrated.themes.find(theme => theme.id === "duplicate-duplicate-2")?.name, "Second");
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
    assert.match(mainSource, /sanitizeLoadedSettingsData/);
    assert.match(workflowSource, /vibgyor-plugin\.zip/);
});


test("versioned background composition accepts and preserves arbitrary layer counts", () => {
    const layers = Array.from({length: 128}, (_, index) => ({
        id: `layer-${index}`,
        kind: "pattern",
        patternId: index % 2 ? "dotted" : "aurora",
        color: "#abc",
        opacity: 140,
        scale: 99,
        angle: -10,
        positionX: 120,
        positionY: -5,
        blendMode: "normal",
        enabled: true
    }));
    const normalized = composition.normalizeBackgroundComposition({version: 1, layers});
    assert.ok(normalized);
    assert.equal(normalized.layers.length, 128);
    assert.equal(normalized.layers[0].opacity, 100);
    assert.equal(normalized.layers[0].scale, 5);
    assert.equal(normalized.layers[0].angle, 0);
    assert.equal(normalized.layers[0].positionX, 100);
    assert.equal(normalized.layers[0].positionY, 0);
    assert.equal(normalized.layers[0].blendMode, "normal");
    const rendered = composition.renderBackgroundComposition(normalized);
    assert.ok(rendered);
    assert.ok(rendered.blendMode.split(",").length >= 128);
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
    assert.match(rendered.size, /180% 180%/);
    assert.match(rendered.position, /17% 83%/);
});

test("fixed-tile pattern families respond to scale", () => {
    const make = scale => composition.renderBackgroundComposition({
        version: 1,
        layers: [{id: "stars", kind: "pattern", patternId: "stars", color: "#123456", opacity: 40, scale, positionX: 50, positionY: 50, enabled: true}]
    });
    assert.notEqual(make(0.5).size, make(2).size);
});

test("legacy background editor migrates pattern scale and blocks unknown legacy IDs", () => {
    assert.match(modalSource, /legacyLayer\.scale = Number\.isFinite\(legacyScale\)/);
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

test("composition validator rejects present wrong numeric types and invalid blend modes", () => {
    const base = {id: "strict", kind: "pattern", patternId: "dotted", color: "#abc"};
    for (const [field, value] of [["opacity", null], ["opacity", ""], ["opacity", true], ["opacity", [42]], ["scale", "2"], ["positionX", false]]) {
        assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, [field]: value}]}), undefined);
    }
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, blendMode: "url(javascript:bad)"}]}), undefined);
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base}]}).layers[0].opacity, 18);
});
test("CSS background image and companion lists stay aligned for all registered patterns", () => {
    const split = value => { const out=[]; let d=0,s=0; for(let i=0;i<value.length;i++){if(value[i]==="(")d++;else if(value[i]===")")d--;else if(value[i]===","&&d===0){out.push(value.slice(s,i).trim());s=i+1;}} out.push(value.slice(s).trim()); return out; };
    for (const patternId of registeredPatternIds) {
        const rendered = composition.renderBackgroundComposition({version:1,layers:[{id:"one",kind:"pattern",patternId,color:"#123456",opacity:40,scale:1,enabled:true}]});
        const count=split(rendered.image).length;
        for(const key of ["size","position","repeat","blendMode"]) assert.equal(split(rendered[key]).length,count,patternId+":"+key);
    }
});
test("plain background writes preserve unknown and damaged compositions", async () => {
    for(const existing of [{version:99,future:"preserve"},{version:1,layers:"damaged"}]){
        const fm={"vibgyor-background":existing,other:"keep"};
        await assert.rejects(catalog.writeBackgroundToNote(async mutate=>mutate(fm),"#ffffff"),/Unknown or damaged background composition/);
        assert.deepEqual(fm,{"vibgyor-background":existing,other:"keep"});
    }
});
test("legacy background writer accepts every registry pattern", async () => {
    for(const patternId of registeredPatternIds){const fm={};await catalog.writeBackgroundToNote(async mutate=>mutate(fm),"#ffffff",patternId);assert.equal(fm["page-pattern"],patternId);}
});

test("failed catalog save rolls back its own addition without erasing a concurrent settings writer", async () => {
    const state = createState();
    let releaseSave, notifyStarted;
    const started = new Promise(resolve => { notifyStarted = resolve; });
    const gate = new Promise(resolve => { releaseSave = resolve; });
    const mutation = catalog.persistCatalogMutation(state, () => {
        state.themes.push({id: "failed-write", name: "Failed", category: "custom"});
    }, async () => { notifyStarted(); await gate; throw new Error("save failed"); });
    await started;
    state.themes.push({id: "later", name: "Later", category: "custom"});
    releaseSave();
    assert.equal(await mutation, false);
    assert.equal(state.themes.some(theme => theme.id === "failed-write"), false);
    assert.equal(state.themes.some(theme => theme.id === "later"), true);
});

test("legacy theme apply switches away from a versioned composition atomically", () => {
    assert.match(themeModalSource, /delete frontmatter\['vibgyor-background'\]/);
    assert.match(themeModalSource, /delete frontmatter\['vibgyor-background-only'\]/);
});
test("composition notes receive a visible fallback base and retain lifecycle cleanup", () => {
    assert.match(mainSource, /background-only.*\|\| !!backgroundComposition/);
    assert.match(mainSource, /backgroundComposition \? '#ffffff' : undefined/);
    assert.match(mainSource, /pendingThemeTimeouts/);
    assert.match(mainSource, /window\.clearTimeout/);
    assert.match(mainSource, /removeProperty\('--dynamic-svg'\)/);
});
test("layer editor keeps its DOM position and restores keyboard focus after rerender", () => {
    assert.match(modalSource, /querySelector<HTMLElement>\("\.vibgyor-background-layer-editor"\)/);
    assert.match(modalSource, /data-vibgyor-focus-key/);
    assert.match(modalSource, /nextFocus \?\? editor\.querySelector/);
});

test("CI attests the exact installable ZIP before uploading it", () => {
    assert.match(workflowSource, /id-token: write/);
    assert.match(workflowSource, /attestations: write/);
    assert.match(workflowSource, /name: Attest install bundle/);
    assert.match(workflowSource, /subject-path: vibgyor-plugin\.zip/);
    assert.ok(workflowSource.indexOf("name: Attest install bundle") < workflowSource.indexOf("name: Upload install bundle"));
});

test("legacy CSS layers preserve exact gradient geometry in the shared renderer", () => {
    const layer = {
        id: "vel-001-pattern", kind: "css",
        cssImage: "linear-gradient(30deg, rgba(20, 30, 40, 0.2) 1px, transparent 2px), radial-gradient(circle, #123456 0 1px, transparent 2px)",
        cssSize: "16px 18px", cssPosition: "12% 34%", cssRepeat: "repeat",
        color: "#3b181e", opacity: 100, scale: 1, angle: 0, positionX: 50, positionY: 50, blendMode: "normal", enabled: true
    };
    const normalized = composition.normalizeBackgroundComposition({version: 1, layers: [layer]});
    assert.ok(normalized);
    assert.equal(normalized.layers[0].cssImage, layer.cssImage);
    const rendered = composition.renderBackgroundComposition(normalized);
    assert.ok(rendered);
    assert.equal(rendered.image, layer.cssImage);
    assert.equal(rendered.size, "16px 18px, 16px 18px");
    assert.equal(rendered.position, "12% 34%, 12% 34%");
    assert.equal(rendered.repeat, "repeat, repeat");
    assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...layer, cssImage: "url(https://example.com/a.png)"}]}), undefined);
});

test("all 280 legacy recipes normalize and render through the shared composition engine", () => {
    const match = legacyCatalogSource.match(/export const LEGACY_280_BACKGROUND_CATALOG: readonly Legacy280BackgroundEntry\[\] = (\[.*\]);/s);
    assert.ok(match);
    const entries = JSON.parse(match[1]);
    assert.equal(entries.length, 280);
    let renderedLayerCount = 0;
    for (const entry of entries) {
        const normalized = composition.normalizeBackgroundComposition(entry.backgroundComposition);
        assert.ok(normalized, entry.id);
        assert.equal(normalized.layers.length, entry.backgroundComposition.layers.length, entry.id);
        const rendered = composition.renderBackgroundComposition(normalized);
        assert.ok(rendered && rendered.image.length > 0, entry.id);
        renderedLayerCount += normalized.layers.length;
    }
    assert.equal(renderedLayerCount, 1000);
});

test("applying a classic 280 recipe writes only background-owned note properties", async () => {
    const match = legacyCatalogSource.match(/export const LEGACY_280_BACKGROUND_CATALOG: readonly Legacy280BackgroundEntry\[\] = (\[.*\]);/s);
    assert.ok(match);
    const recipe = JSON.parse(match[1])[0];
    const frontmatter = {title: "Keep this", "text-color": "#eeeeee", "custom-property": {keep: true}};
    await catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), recipe.pageColor, undefined, recipe.backgroundComposition);
    assert.equal(frontmatter["page-color"], recipe.pageColor);
    assert.equal(frontmatter["vibgyor-background-only"], true);
    assert.deepEqual(frontmatter["vibgyor-background"], recipe.backgroundComposition);
    assert.equal(frontmatter["text-color"], "#eeeeee");
    assert.deepEqual(frontmatter["custom-property"], {keep: true});
    assert.equal(Object.hasOwn(frontmatter, "page-pattern"), false);
});


test("valid background replacement preserves unknown and damaged saved compositions", async () => {
    const replacement = {version: 1, layers: [{id: "safe", kind: "pattern", patternId: "dotted", color: "#123456", opacity: 20, scale: 1, angle: 45, positionX: 50, positionY: 50, blendMode: "normal", enabled: true}]};
    for (const existing of [{version: 99, future: "preserve-me"}, {version: 1, layers: "damaged"}]) {
        const frontmatter = {"vibgyor-background": existing, keep: "yes"};
        await assert.rejects(catalog.writeBackgroundToNote(async mutate => mutate(frontmatter), "#ffffff", undefined, replacement), /Unknown or damaged background composition/);
        assert.deepEqual(frontmatter, {"vibgyor-background": existing, keep: "yes"});
    }
});

test("rollback restores in-place edits after a failed save", async () => {
    const state = createState();
    state.themes.push({id: "mutable", name: "Before", category: "custom"});
    const result = await catalog.persistCatalogMutation(state, () => {
        state.themes.find(theme => theme.id === "mutable").name = "After";
    }, async () => { throw new Error("save failed"); });
    assert.equal(result, false);
    assert.equal(state.themes.find(theme => theme.id === "mutable").name, "Before");
});

test("individual legacy theme tombstone wins over a category tombstone", () => {
    const defaults = createState();
    defaults.themes.push({id: "legacy", name: "Legacy", category: "shared"});
    const normalized = catalog.normalizePaletteCatalogSettings({
        themes: [{id: "legacy", name: "Legacy", category: "shared"}],
        removedThemeIds: ["legacy"],
        removedCategoryIds: ["shared"]
    }, defaults);
    assert.equal(normalized.themes.some(theme => theme.id === "legacy"), false);
});

test("background category tombstone never hides a legacy theme in the same category", () => {
    const legacy = {id: "legacy-shared", name: "Legacy", category: "shared"};
    const background = {id: "paper-shared123", name: "Paper", category: "shared", pageColor: "#fff", isBackgroundOnly: true};
    const defaults = {...createState(), themes: [], archivedThemes: []};
    const normalized = catalog.normalizePaletteCatalogSettings({
        themes: [legacy, background],
        removedCategoryIds: ["shared"]
    }, defaults);
    assert.equal(normalized.themes.some(theme => theme.id === "legacy-shared"), true);
    assert.equal(normalized.themes.some(theme => theme.id === "paper-shared123"), false);
});

test("removing a background with a shared ID preserves the legacy record and avoids an ambiguous tombstone", () => {
    const state = createState();
    state.themes = [
        {id: "shared-id", name: "Background", category: "paper", pageColor: "#fff", isBackgroundOnly: true},
        {id: "shared-id", name: "Legacy", category: "custom", pageColor: "#fff"}
    ];
    assert.equal(catalog.removeThemeFromCatalog(state, "shared-id"), true);
    assert.deepEqual(state.themes.map(theme => theme.name), ["Legacy"]);
    assert.equal(state.removedThemeIds.includes("shared-id"), false);
});

test("removing a shared category does not tombstone a surviving legacy ID", () => {
    const state = createState();
    state.themes = [
        {id: "same-category-id", name: "Background", category: "old-category", pageColor: "#fff", isBackgroundOnly: true},
        {id: "same-category-id", name: "Legacy", category: "old-category", pageColor: "#fff"}
    ];
    assert.equal(catalog.removeCategoryFromCatalog(state, "old-category"), 1);
    assert.deepEqual(state.themes.map(theme => theme.name), ["Legacy"]);
    assert.equal(state.removedThemeIds.includes("same-category-id"), false);
    assert.equal(state.removedCategoryIds.includes("old-category"), false);
});

test("background-only active ID does not rename archived legacy note references", () => {
    const defaults = {...createState(), themes: [], archivedThemes: []};
    const normalized = catalog.normalizePaletteCatalogSettings({
        themes: [{id: "same-id", name: "Background", category: "paper", pageColor: "#fff", isBackgroundOnly: true}],
        archivedThemes: [{id: "same-id", name: "Legacy", category: "custom", pageColor: "#fff"}]
    }, defaults);
    assert.equal(normalized.archivedThemes[0].id, "same-id");
    assert.equal(catalog.findThemeForNote(normalized.themes, normalized.archivedThemes, "same-id")?.name, "Legacy");
});

test("loaded settings sanitizer drops prototype keys and repairs originalImages", () => {
    const input = JSON.parse('{"__proto__":{"polluted":true},"constructor":{"bad":true},"originalImages":"not-an-array","showReleaseNotes":"yes"}');
    const sanitized = catalog.sanitizeLoadedSettingsData(input);
    assert.equal(Object.getPrototypeOf(sanitized), null);
    assert.equal(Object.hasOwn(sanitized, "__proto__"), false);
    assert.equal(Object.hasOwn(sanitized, "constructor"), false);
    assert.deepEqual(sanitized.originalImages, []);
    assert.equal(sanitized.showReleaseNotes, true);
    assert.equal({}.polluted, undefined);
});

test("legacy CSS validator rejects escaped identifiers and non-gradient functions", () => {
    const base = {id: "legacy-safe", kind: "css", cssSize: "16px 16px", cssPosition: "50% 50%", cssRepeat: "repeat", color: "#123456"};
    const unsafe = [
        String.raw`linear-gradient(0deg, red, blue), u\72l(https://example.com/x)`,
        String.raw`linear-gradient(0deg, red, blue), v\61r(--x)`,
        String.raw`linear-gradient(0deg, red, blue), url\28 https://example.com/x\29`,
        "linear-gradient(0deg, red, blue), image-set(url(x) 1x)",
        "linear-gradient(0deg, red, blue), paint(foo)",
        "linear-gradient(0deg, red, blue), expression(alert(1))",
        "linear-gradient(0deg, red, blue), javascript:alert(1)",
        "linear-gradient(0deg, red, blue)/*comment*/"
    ];
    for (const cssImage of unsafe) {
        assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, cssImage}]}), undefined, cssImage);
    }
    for (const cssImage of ["linear-gradient(0deg, rgba(1, 2, 3, 0.2), transparent)", "repeating-linear-gradient(45deg, #123456 0 1px, transparent 1px 4px)", "conic-gradient(from 0deg, #123456, transparent)"]) {
        assert.ok(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, cssImage}]}), cssImage);
    }
});

test("legacy CSS metadata fields have bounded lengths", () => {
    const base = {id: "legacy-bounded", kind: "css", cssImage: "linear-gradient(0deg, red, blue)", cssSize: "16px 16px", cssPosition: "50% 50%", cssRepeat: "repeat", color: "#123456"};
    for (const field of ["cssSize", "cssPosition", "cssRepeat"]) {
        assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, [field]: "1".repeat(129)}]}), undefined);
    }
});

test("legacy CSS metadata delegates valid CSS grammar to CSS.supports", () => {
    const previous = globalThis.CSS;
    const calls = [];
    globalThis.CSS = {
        supports(property, value) {
            calls.push([property, value]);
            if (property === "background-size") return !["cover cover", "auto cover", "cover 10px"].includes(value);
            if (property === "background-position") return !["left right", "top bottom", "left left"].includes(value);
            return true;
        }
    };
    try {
        const base = {id: "legacy-css-native", kind: "css", cssImage: "linear-gradient(0deg, red, blue)", cssRepeat: "repeat", color: "#123456"};
        for (const cssSize of ["1cm 2in", "calc(10px + 2px)", "var(--size)", "initial"]) {
            assert.ok(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, cssSize, cssPosition: "center"}]}), cssSize);
        }
        for (const cssPosition of ["1cm 2in", "calc(10px + 2px)", "var(--position)", "initial"]) {
            assert.ok(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, cssSize: "cover", cssPosition}]}), cssPosition);
        }
        for (const cssSize of ["cover cover", "auto cover", "cover 10px"]) {
            assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, cssSize, cssPosition: "center"}]}), undefined, cssSize);
        }
        for (const cssPosition of ["left right", "top bottom", "left left"]) {
            assert.equal(composition.normalizeBackgroundComposition({version: 1, layers: [{...base, cssSize: "cover", cssPosition}]}), undefined, cssPosition);
        }
        assert.ok(calls.some(([property, value]) => property === "background-size" && value === "calc(10px + 2px)"));
        assert.ok(calls.some(([property, value]) => property === "background-position" && value === "var(--position)"));
    } finally {
        if (previous === undefined) delete globalThis.CSS;
        else globalThis.CSS = previous;
    }
});

test("legacy CSS layers do not expose a type conversion control", () => {
    assert.match(modalSource, /if \(layer\.kind === "css"\) \{[\s\S]*?return;[\s\S]*?const layerTypeOptions/);
});

test("new themed notes serialize frontmatter with Obsidian YAML serializer", () => {
    assert.match(themeModalSource, /stringifyYaml/);
    assert.doesNotMatch(themeModalSource, /theme-name: "\$\{themeName\}"/);
});

test("legacy previews disclose approximate rendering for dynamic SVG patterns", () => {
    assert.match(modalSource, /предпросмотр приблизительный/);
});

test("settings use popout-aware active document focus", () => {
    assert.match(modalSource, /ownerDocument\.activeElement/);
    assert.doesNotMatch(modalSource, /document\.activeElement/);
});


test("background catalog settings no longer add empty legacy color fields", () => {
    assert.doesNotMatch(settingsSource, /linkColor:\s*""/);
    assert.doesNotMatch(settingsSource, /accentColor:\s*""/);
    assert.doesNotMatch(settingsSource, /penColor:\s*""/);
    assert.match(settingsSource, /\.\.\.BUILT_IN_BACKGROUND_CATALOG/);
    assert.match(settingsSource, /\.\.\.LEGACY_280_BACKGROUND_CATALOG/);
});

test("release notes do not request remote image resources and document version 1.2.0", async () => {
    const releaseNotes = await readFile(new URL("../src/release-notes.md", import.meta.url), "utf8");
    assert.match(releaseNotes, /## 1\.2\.0/);
    assert.doesNotMatch(releaseNotes, /<img\s|!\[[^\]]*\]\(https?:\/\//i);
});


test("composition payload has a byte-size safety bound but no layer-count ceiling", () => {
    const layer = index => ({id: "layer-" + index, kind: "pattern", patternId: "dotted", color: "#123456", opacity: 18, scale: 1, angle: 45, positionX: 50, positionY: 50, blendMode: "normal", enabled: true});
    assert.ok(composition.normalizeBackgroundComposition({version: 1, layers: Array.from({length: 1000}, (_, index) => layer(index))}));
    const oversized = {version: 1, layers: Array.from({length: 30000}, (_, index) => layer(index))};
    assert.equal(composition.normalizeBackgroundComposition(oversized), undefined);
});


test("settings tab exposes release-note preference to Obsidian settings search", () => {
    assert.match(settingsSource, /getSettingDefinitions\(\): SettingDefinitionItem\[\]/);
    assert.match(settingsSource, /key: "showReleaseNotes"/);
});


test("legacy theme apply refuses unknown and own-undefined background compositions", () => {
    assert.equal(catalog.canReplaceExistingBackgroundComposition({}), true);
    assert.equal(catalog.canReplaceExistingBackgroundComposition({"vibgyor-background": undefined}), false);
    assert.equal(catalog.canReplaceExistingBackgroundComposition({"vibgyor-background": {version: 99, layers: []}}), false);
    assert.equal(catalog.canReplaceExistingBackgroundComposition({"vibgyor-background": {version: 1, layers: []}}), true);
    assert.match(themeModalSource, /canReplaceExistingBackgroundComposition/);
    assert.match(themeModalSource, /runFrontmatterMutation/);
});


test("persisted classic backgrounds migrate to four categories and drop obsolete color placeholders", () => {
    const oldRecipe = {id: "VEL-001", name: "Classic", category: "builtin-280", pageColor: "#123456", isBackgroundOnly: true, linkColor: "", accentColor: "", penColor: ""};
    const customRecipe = {id: "custom-abc123", name: "User background", category: "builtin-280", pageColor: "#abcdef", isBackgroundOnly: true, linkColor: "", accentColor: "", penColor: ""};
    const defaults = {
        themes: [{...oldRecipe, category: "builtin-280-vel"}],
        archivedThemes: [],
        themeCategories: [
            {id: "builtin-280-vel", name: "VEL — классические фоны (70)"},
            {id: "builtin-280-sil", name: "SIL — классические фоны (70)"},
            {id: "builtin-280-blo", name: "BLO — классические фоны (70)"},
            {id: "builtin-280-opu", name: "OPU — классические фоны (70)"}
        ],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const migrated = catalog.normalizePaletteCatalogSettings({
        themes: [oldRecipe, customRecipe],
        themeCategories: [{id: "builtin-280", name: "Классические фоны (280)"}]
    }, defaults);
    const recipe = migrated.themes.find(theme => theme.id === "VEL-001");
    assert.equal(recipe.category, "builtin-280-vel");
    assert.equal(Object.hasOwn(recipe, "linkColor"), false);
    assert.equal(Object.hasOwn(recipe, "accentColor"), false);
    assert.equal(Object.hasOwn(recipe, "penColor"), false);
    assert.equal(migrated.themeCategories.some(category => category.id === "builtin-280"), false);
    assert.equal(migrated.themes.find(theme => theme.id === "custom-abc123").category, "custom");
    const deleted = catalog.normalizePaletteCatalogSettings({
        themes: [oldRecipe],
        themeCategories: [{id: "builtin-280", name: "Классические фоны (280)"}],
        removedCategoryIds: ["builtin-280"]
    }, defaults);
    assert.equal(deleted.themes.some(theme => theme.id === "VEL-001"), false);
    assert.equal(deleted.themeCategories.some(category => category.id.startsWith("builtin-280-")), false);
});
