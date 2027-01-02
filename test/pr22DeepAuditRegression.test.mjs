import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Buffer} from "node:buffer";
import {URL} from "node:url";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/paletteCatalog.ts", import.meta.url), "utf8");
const safePathSource = await readFile(new URL("../src/safeVaultPath.ts", import.meta.url), "utf8");
const patternsSource = await readFile(new URL("../src/backgroundPatterns.ts", import.meta.url), "utf8");
const compositionSource = await readFile(new URL("../src/backgroundComposition.ts", import.meta.url), "utf8");
const modalSource = await readFile(new URL("../src/PaletteBrowserModal.ts", import.meta.url), "utf8");
const themeModalSource = await readFile(new URL("../src/ThemeModal.ts", import.meta.url), "utf8");
const settingsSource = await readFile(new URL("../src/settings.ts", import.meta.url), "utf8");
const mainSource = await readFile(new URL("../src/main.ts", import.meta.url), "utf8");
const registeredPatternIds = [...patternsSource.matchAll(/\{id:"([^"]+)"/g)].map(match => match[1]);
const catalogSource = source
    .replace('import {normalizeBackgroundComposition} from "./backgroundComposition";',
        'const normalizeBackgroundComposition = value => value && value.version === 1 && Array.isArray(value.layers) ? value : undefined;')
    .replace('import {isBackgroundPatternId} from "./backgroundPatterns";',
        `const BACKGROUND_PATTERN_IDS = ${JSON.stringify(registeredPatternIds)}; const isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`);
const compiledCatalog = ts.transpileModule(catalogSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- generated from checked-in TypeScript source.
const catalog = await import(`data:text/javascript;base64,${Buffer.from(compiledCatalog).toString("base64")}`);
const compiledSafePath = ts.transpileModule(safePathSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- generated only from checked-in TypeScript source.
const safePath = await import(`data:text/javascript;base64,${Buffer.from(compiledSafePath).toString("base64")}`);
const compositionModuleSource = compositionSource.replace(
    'import {isBackgroundPatternId, BackgroundPatternId} from "./backgroundPatterns";',
    `const BACKGROUND_PATTERN_IDS = ${JSON.stringify(registeredPatternIds)}; const isBackgroundPatternId = value => BACKGROUND_PATTERN_IDS.includes(value);`
);
const compiledComposition = ts.transpileModule(compositionModuleSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- generated from checked-in TypeScript source.
const composition = await import(`data:text/javascript;base64,${Buffer.from(compiledComposition).toString("base64")}`);

function state() {
    return {
        themes: [{id:"legacy",name:"Before",category:"custom",pageColor:"#fff"}],
        archivedThemes: [],
        themeCategories: [{id:"A",name:"A"},{id:"B",name:"B"},{id:"C",name:"C"}],
        removedThemeIds: [], removedCategoryIds: [], originalImages: ["image://one"]
    };
}

test("queue releases after cyclic and BigInt data and allows a later mutation", async () => {
    const value = state();
    value.themes[0].self = value.themes[0];
    value.themes[0].big = 1n;
    const failed = await catalog.persistCatalogMutation(value, () => {}, async () => { throw new Error("failed"); });
    assert.equal(failed, false);
    const succeeded = await catalog.persistCatalogMutation(value, () => value.themeCategories.push({id:"D",name:"D"}), async () => {});
    assert.equal(succeeded, true);
    assert.equal(value.themes[0].self, value.themes[0]);
    assert.equal(value.themes[0].big, 1n);
});

test("rollback restores array order, undefined properties and auxiliary settings exactly", async () => {
    const value = state();
    value.themes[0].optional = undefined;
    const order = value.themeCategories.map(item => item.id);
    const failed = await catalog.persistCatalogMutation(value, () => {
        value.themeCategories.reverse();
        value.themes[0].name = "Changed";
        delete value.themes[0].optional;
        value.originalImages.push("image://two");
    }, async () => { throw new Error("disk full"); });
    assert.equal(failed, false);
    assert.deepEqual(value.themeCategories.map(item => item.id), order);
    assert.equal(value.themes[0].name, "Before");
    assert.equal(Object.hasOwn(value.themes[0], "optional"), true);
    assert.equal(value.themes[0].optional, undefined);
    assert.deepEqual(value.originalImages, ["image://one"]);
});

test("recursive sanitizer strips nested prototype-sensitive keys", () => {
    const input = {nested:{}};
    Object.defineProperty(input.nested, "__proto__", {value:{polluted:true},enumerable:true});
    input.nested.constructor = {prototype:{polluted:true}};
    const safe = catalog.sanitizeLoadedSettingsData(input);
    assert.equal(Object.hasOwn(safe.nested, "__proto__"), false);
    assert.equal(Object.hasOwn(safe.nested, "constructor"), false);
    assert.equal(Object.prototype.polluted, undefined);
});

test("malformed active and archived settings cannot crash normalization", () => {
    const defaults = {themes:[{id:"default",name:"Default",category:"normal",pageColor:"#fff"}],
        archivedThemes:[],themeCategories:[{id:"normal",name:"Normal"}],removedThemeIds:[],removedCategoryIds:[]};
    const result = catalog.normalizePaletteCatalogSettings({
        themes:[{id:"bad-page",name:"Bad",category:"custom",pageColor:{x:1}},
            {id:"bad-link",name:"Bad link",category:"custom",pageColor:"#fff",linkColor:123}],
        archivedThemes:[{id:"VEL-001",name:"Old",category:"builtin-280",pageColor:"#fff",isBackgroundOnly:true,linkColor:123}]
    },defaults);
    assert.deepEqual(result.themes.map(item=>item.id),["default","bad-page","bad-link"]);
    assert.equal(result.themes[1].pageColor,"#ffffff");
    assert.equal(Object.hasOwn(result.themes[2],"linkColor"),false);
    assert.equal(result.archivedThemes[0].category,"builtin-280-vel");
    assert.equal(Object.hasOwn(result.archivedThemes[0],"linkColor"),false);
});

test("multi-image CSS metadata remains aligned in rendered lists", () => {
    const result = composition.renderBackgroundComposition({version:1,layers:[{
        id:"multi",kind:"css",color:"#000",opacity:100,scale:1,angle:0,positionX:50,positionY:50,
        blendMode:"normal",enabled:true,
        cssImage:"linear-gradient(90deg, #000 0%, #fff 100%), radial-gradient(circle, #000, transparent)",
        cssSize:"16px 16px, 32px 32px",cssPosition:"0% 0%, 50% 50%",cssRepeat:"repeat, no-repeat"
    }]});
    assert.ok(result);
    assert.equal(result.size,"16px 16px, 32px 32px");
    assert.equal(result.position,"0% 0%, 50% 50%");
    assert.equal(result.repeat,"repeat, no-repeat");
    assert.equal(result.blendMode,"normal, normal");
});

test("CSS protocol payloads are rejected", () => {
    const layer = {id:"bad",kind:"css",color:"#000",opacity:100,scale:1,angle:0,positionX:50,positionY:50,
        blendMode:"normal",enabled:true,cssSize:"cover",cssPosition:"center",cssRepeat:"repeat",
        cssImage:"linear-gradient(javascript:foo)"};
    assert.equal(composition.normalizeBackgroundComposition({version:1,layers:[layer]}),undefined);
    layer.cssImage = "linear-gradient(https://example.com/x)";
    assert.equal(composition.normalizeBackgroundComposition({version:1,layers:[layer]}),undefined);
});

test("composition payload is bounded by UTF-8 bytes", () => {
    const image = "linear-gradient(" + "é".repeat(6990) + ")";
    const layers = Array.from({length:300},(_,i)=>({id:`unicode-${i}`,kind:"css",color:"#000",opacity:100,
        scale:1,angle:0,positionX:50,positionY:50,blendMode:"normal",enabled:true,
        cssImage:image,cssSize:"cover",cssPosition:"center",cssRepeat:"repeat"}));
    assert.ok(JSON.stringify({version:1,layers}).length < 4_000_000);
    assert.ok(Buffer.byteLength(JSON.stringify({version:1,layers}),"utf8") > 4_000_000);
    assert.equal(composition.normalizeBackgroundComposition({version:1,layers}),undefined);
});

test("archived background categories are migrated and editor displays protected CSS metadata", () => {
    const defaults = {themes:[],archivedThemes:[],themeCategories:[],removedThemeIds:[],removedCategoryIds:[]};
    const result = catalog.normalizePaletteCatalogSettings({archivedThemes:[
        {id:"VEL-001",name:"Old",category:"builtin-280",pageColor:"#fff",isBackgroundOnly:true}
    ]},defaults);
    assert.equal(result.archivedThemes[0].category,"builtin-280-vel");
    assert.match(modalSource,/cssImage:.*layer\.cssImage/);
    assert.match(modalSource,/cssPosition:.*layer\.cssPosition/);
});

test("settings writers share rollback queue and note path validation rejects traversal", () => {
    assert.match(settingsSource,/persistCatalogMutation/);
    assert.doesNotMatch(settingsSource,/await this\.plugin\.saveSettings\(\)/);
    assert.match(mainSource,/persistCatalogMutation/);
    assert.match(themeModalSource,/normalizeNewNotePath/);
    assert.match(themeModalSource,/Недопустимый путь заметки/);
    assert.match(themeModalSource,/Не удалось изменить frontmatter заметки/);
});


test("rollback restores partial mutation when mutate throws, including new root and nested properties", async () => {
    const value = state();
    value.themes[0].optional = undefined;
    let saveCalls = 0;
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.unexpectedTopLevel = {leak: true};
        value.themes[0].nestedNew = {own: undefined};
        value.themes[0].name = "Partial";
        throw new Error("mutation failed");
    }, async () => { saveCalls++; });
    assert.equal(saved, false);
    assert.equal(saveCalls, 0);
    assert.equal(Object.hasOwn(value, "unexpectedTopLevel"), false);
    assert.equal(Object.hasOwn(value.themes[0], "nestedNew"), false);
    assert.equal(value.themes[0].name, "Before");
    assert.equal(Object.hasOwn(value.themes[0], "optional"), true);
    assert.equal(value.themes[0].optional, undefined);
});

test("rollback resolves delete and re-add race by ID without duplicate catalog entries", async () => {
    const value = state();
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.themeCategories.splice(1, 1);
    }, async () => {
        value.themeCategories.push({id:"B",name:"External replacement"});
        throw new Error("save failed");
    });
    assert.equal(saved, false);
    assert.deepEqual(value.themeCategories.map(item => item.id), ["A","B","C"]);
    assert.equal(value.themeCategories.filter(item => item.id === "B").length, 1);
    assert.equal(value.themeCategories[1].name, "External replacement");
});

test("rollback does not resurrect concurrent deletions from unkeyed arrays", async () => {
    const value = state();
    value.originalImages = ["image://a","image://b","image://c"];
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.originalImages.shift();
    }, async () => {
        value.originalImages.shift();
        throw new Error("save failed");
    });
    assert.equal(saved,false);
    assert.deepEqual(value.originalImages,["image://a","image://c"]);
});

test("rollback preserves an external property deletion", async () => {
    const value = state();
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.themes[0].name = "Own change";
    }, async () => {
        delete value.themes[0].name;
        throw new Error("save failed");
    });
    assert.equal(saved, false);
    assert.equal(Object.hasOwn(value.themes[0], "name"), false);
});

test("settings normalization validates values and preserves duplicate active and archived records", () => {
    const issues = [];
    const defaults = {
        themes: [],
        archivedThemes: [],
        themeCategories: [{id:"custom",name:"Custom"}],
        removedThemeIds: [],
        removedCategoryIds: []
    };
    const result = catalog.normalizePaletteCatalogSettings({
        themes: [
            {id:"same",name:"First",category:"custom",pageColor:"red",backgroundComposition:{version:99,layers:[]}},
            {id:"same",name:"Second",category:"custom",pageColor:"#123456"}
        ],
        archivedThemes: [
            {id:"archived",name:"Archived one",category:"custom",pageColor:"#abcdef"},
            {id:"archived",name:"Archived two",category:"custom",pageColor:"#fedcba"},
            {id:"same",name:"Active ID collision",category:"custom",pageColor:"#abcdef"}
        ]
    }, defaults, issue => issues.push(issue));
    assert.deepEqual(result.themes.map(item=>item.id), ["same","same-duplicate-2"]);
    assert.equal(result.themes[0].pageColor, "#ffffff");
    assert.equal(Object.hasOwn(result.themes[0],"backgroundComposition"), false);
    assert.deepEqual(result.themes[0].invalidBackgroundComposition,{version:99,layers:[]});
    assert.deepEqual(result.archivedThemes.map(item=>item.id), ["archived","archived-duplicate-2","same-duplicate-3"]);
    assert.ok(issues.some(issue=>issue.code==="invalid-color" && issue.field==="pageColor"));
    assert.ok(issues.some(issue=>issue.code==="invalid-composition"));
    assert.equal(issues.filter(issue=>issue.code==="duplicate-id").length, 3);
});

test("existing background composition guard preserves unknown and own-undefined values", () => {
    assert.equal(catalog.canReplaceExistingBackgroundComposition({}), true);
    assert.equal(catalog.canReplaceExistingBackgroundComposition({"vibgyor-background":undefined}), false);
    assert.equal(catalog.canReplaceExistingBackgroundComposition({"vibgyor-background":{version:99,layers:[]}}), false);
    assert.equal(catalog.canReplaceExistingBackgroundComposition({"vibgyor-background":{version:1,layers:[]}}), true);
});

test("frontmatter mutation returns failures instead of reporting a false success", async () => {
    const error = new Error("Vault write failed");
    const failed = await catalog.runFrontmatterMutation(async mutate => {
        const frontmatter = {keep:"value"};
        mutate(frontmatter);
        throw error;
    }, frontmatter => { frontmatter.added = true; });
    assert.equal(failed.ok,false);
    assert.equal(failed.error,error);
    const succeeded = await catalog.runFrontmatterMutation(async mutate => {
        const frontmatter = {};
        mutate(frontmatter);
        return frontmatter;
    }, frontmatter => { frontmatter.page = "#ffffff"; });
    assert.equal(succeeded.ok,true);
    assert.deepEqual(succeeded.value,{page:"#ffffff"});
});

test("new note path validation rejects hidden, encoded traversal and Windows device paths", () => {
    const normalize = value => value.replace(/\/+/g, "/").replace(/\/$/, "");
    assert.equal(safePath.normalizeNewNotePath("folder/My note",normalize),"folder/My note.md");
    for (const unsafe of [
        ".obsidian/config",
        "%2e%2e/outside",
        "folder/%2e%2e/outside",
        "%252e%252e/outside",
        "CON",
        "NUL.txt",
        "folder/COM1.md",
        "/absolute",
        "folder\\outside",
        "https://example.com/note",
        ".hidden/note"
    ]) {
        assert.equal(safePath.normalizeNewNotePath(unsafe,normalize),undefined,unsafe);
    }
});

test("CSS gradients and metadata reject unsafe protocols and empty comma elements", () => {
    const layer = {
        id:"legacy-css",kind:"css",color:"#000000",opacity:100,scale:1,angle:0,
        positionX:50,positionY:50,blendMode:"normal",enabled:true,
        cssImage:"linear-gradient(90deg, #000 0%, #fff 100%)",
        cssSize:"cover",cssPosition:"center",cssRepeat:"repeat"
    };
    const compositionFor = override => ({version:1,layers:[{...layer,...override}]});
    for (const cssImage of [
        "linear-gradient(data:text/plain,x)",
        "linear-gradient(file:///tmp/local)",
        "linear-gradient(blob:https://example.com/id)",
        "linear-gradient(90deg, #000 0%, #fff 100%),,radial-gradient(circle, #000, transparent)",
        ",linear-gradient(90deg, #000, #fff)",
        "linear-gradient(90deg, #000, #fff),"
    ]) {
        assert.equal(composition.normalizeBackgroundComposition(compositionFor({cssImage})),undefined,cssImage);
    }
    for (const override of [
        {cssSize:"cover,"},
        {cssSize:"cover,,contain"},
        {cssSize:"url(file:///tmp)"},
        {cssPosition:"center,,top"},
        {cssPosition:"center,"},
        {cssRepeat:"repeat,,no-repeat"}
    ]) {
        assert.equal(composition.normalizeBackgroundComposition(compositionFor(override)),undefined,JSON.stringify(override));
    }
});

test("composition size is checked without full JSON serialization or a fixed layer ceiling", () => {
    const layer = index => ({
        id:"layer-"+index,kind:"pattern",patternId:"dotted",color:"#123456",
        opacity:18,scale:1,angle:45,positionX:50,positionY:50,blendMode:"normal",enabled:true
    });
    const largeButValid = {version:1,layers:Array.from({length:5000},(_,index)=>layer(index))};
    const originalStringify = JSON.stringify;
    try {
        JSON.stringify = () => { throw new Error("full serialization must not be used"); };
        assert.ok(composition.normalizeBackgroundComposition(largeButValid));
    } finally {
        JSON.stringify = originalStringify;
    }
    assert.equal(composition.normalizeBackgroundComposition({
        version:1,layers:Array.from({length:30000},(_,index)=>layer(index))
    }),undefined);
});


test("active background-first ID collision preserves the legacy note theme reference", () => {
    const defaults = {themes:[],archivedThemes:[],themeCategories:[],removedThemeIds:[],removedCategoryIds:[]};
    const normalized = catalog.normalizePaletteCatalogSettings({themes:[
        {id:"same",name:"Background",category:"paper",pageColor:"#ffffff",isBackgroundOnly:true},
        {id:"same",name:"Legacy",category:"paper",pageColor:"#eeeeee"}
    ]},defaults);
    assert.deepEqual(normalized.themes.map(item=>item.id),["same-duplicate-2","same"]);
    assert.equal(catalog.findThemeForNote(normalized.themes,normalized.archivedThemes,"same","Legacy").name,"Legacy");
});

test("keyed rollback identifies duplicate records across deletion and concurrent changes", async () => {
    const value = state();
    value.themes = [
        {id:"same",name:"First",category:"x",pageColor:"#ffffff"},
        {id:"same",name:"Second",category:"x",pageColor:"#eeeeee"}
    ];
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.themes.splice(0,1);
    }, async () => {
        value.themes[0].name = "Second external";
        throw new Error("disk full");
    });
    assert.equal(saved,false);
    assert.deepEqual(value.themes.map(item=>item.name),["First","Second external"]);
});

test("keyed rollback preserves an external deletion of a different duplicate-ID record", async () => {
    const value = state();
    value.themes = [
        {id:"same",name:"First",category:"x",pageColor:"#ffffff"},
        {id:"same",name:"Second",category:"x",pageColor:"#eeeeee"}
    ];
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.themes.splice(0,1);
    }, async () => {
        value.themes.splice(0,1);
        throw new Error("disk full");
    });
    assert.equal(saved,false);
    assert.deepEqual(value.themes.map(item=>item.name),["First"]);
});

test("keyed rollback preserves duplicate-ID records during a concurrent addition", async () => {
    const value = state();
    value.themes = [
        {id:"same",name:"First",category:"x",pageColor:"#ffffff"},
        {id:"same",name:"Second",category:"x",pageColor:"#eeeeee"}
    ];
    const saved = await catalog.persistCatalogMutation(value, () => {
        value.themes[0].name = "Changed";
    }, async () => {
        value.themes.push({id:"external",name:"External",category:"x",pageColor:"#dddddd"});
        throw new Error("disk full");
    });
    assert.equal(saved,false);
    assert.deepEqual(value.themes.map(item=>item.name),["First","Second","External"]);
});

const safeFrontmatterSource = await readFile(new URL("../src/safeFrontmatter.ts", import.meta.url), "utf8");
const compiledSafeFrontmatter = ts.transpileModule(safeFrontmatterSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- generated only from checked-in TypeScript source.
const safeFrontmatter = await import(`data:text/javascript;base64,${Buffer.from(compiledSafeFrontmatter).toString("base64")}`);

test("frontmatter preflight accepts empty and BOM blocks but fails closed on unclosed YAML", () => {
    const parse = yaml => Object.fromEntries(yaml.split("\n").filter(Boolean).map(line => {
        const index = line.indexOf(":");
        return [line.slice(0,index),line.slice(index+1).trim()];
    }));
    assert.deepEqual(safeFrontmatter.parseFrontmatterForPreflight("\uFEFF---\n---\nBody",parse),{});
    assert.deepEqual(safeFrontmatter.parseFrontmatterForPreflight("---\nkey: value\n---\nBody",parse),{key:"value"});
    assert.deepEqual(safeFrontmatter.parseFrontmatterForPreflight("Body without frontmatter",parse),{});
    assert.throws(() => safeFrontmatter.parseFrontmatterForPreflight("---\nkey: value\n",parse),/closing delimiter/);
    assert.deepEqual(safeFrontmatter.parseFrontmatterForPreflight("---\n---",parse),{});
    assert.throws(() => safeFrontmatter.parseFrontmatterForPreflight("---",parse),/opening delimiter/);
});
test("CSS validation accepts safe modern functions and rejects invalid fallback lists/order", () => {
    const originalCss = globalThis.CSS;
    try {
        delete globalThis.CSS;
        const base = {id:"css",kind:"css",color:"#000000",opacity:100,scale:1,angle:0,positionX:50,positionY:50,
            blendMode:"normal",enabled:true,cssRepeat:"no-repeat"};
        const valid = composition.normalizeBackgroundComposition({version:1,layers:[{
            ...base,
            cssImage:"linear-gradient(0deg, rgb(0, 0, 0), blue)",
            cssSize:"calc(10px + 2px) var(--height)",
            cssPosition:"left 10px top 20px"
        }]});
        assert.ok(valid);
        const invalidWide = composition.normalizeBackgroundComposition({version:1,layers:[{
            ...base,cssImage:"linear-gradient(red, blue), radial-gradient(black, white)",
            cssSize:"cover, inherit",cssPosition:"center",cssRepeat:"repeat, no-repeat"
        }]});
        assert.equal(invalidWide,undefined);
        const invalidOrder = composition.normalizeBackgroundComposition({version:1,layers:[{
            ...base,cssImage:"linear-gradient(red, blue)",cssSize:"cover",cssPosition:"10px left"
        }]});
        assert.equal(invalidOrder,undefined);
    } finally {
        if (originalCss === undefined) delete globalThis.CSS;
        else globalThis.CSS = originalCss;
    }
});

test("native CSS parser is allowed to validate gradients with rgb, calc and color-mix", () => {
    const originalCss = globalThis.CSS;
    try {
        globalThis.CSS = {supports: () => true};
        const valid = composition.normalizeBackgroundComposition({version:1,layers:[{
            id:"modern",kind:"css",color:"#000000",opacity:100,scale:1,angle:0,positionX:50,positionY:50,
            blendMode:"normal",enabled:true,
            cssImage:"linear-gradient(0deg, rgb(0, 0, 0), color-mix(in srgb, red 50%, blue))",
            cssSize:"calc(10px + 2px)",cssPosition:"left 10px top 20px",cssRepeat:"no-repeat"
        }]});
        assert.ok(valid);
    } finally {
        if (originalCss === undefined) delete globalThis.CSS;
        else globalThis.CSS = originalCss;
    }
});

test("Vault path validation rejects C1 control characters before and after normalization", () => {
    for (const codePoint of [0x80,0x85,0x9f]) {
        const value = `bad${String.fromCharCode(codePoint)}name`;
        assert.equal(safePath.normalizeNewNotePath(value,path=>path),undefined);
        assert.equal(safePath.normalizeNewNotePath("safe",()=>`bad${String.fromCharCode(codePoint)}name`),undefined);
    }
});


test("legacy note theme lookup gives a persisted ID precedence over a conflicting name", () => {
    const themes = [
        {id:"id-theme",name:"ID theme",category:"x",pageColor:"#ffffff"},
        {id:"other",name:"Name fallback",category:"x",pageColor:"#eeeeee"}
    ];
    assert.equal(catalog.findThemeForNote(themes,[],"id-theme","Name fallback").id,"id-theme");
    assert.equal(catalog.findThemeForNote(themes,[],"missing-id","Name fallback"),undefined);
    assert.equal(catalog.findThemeForNote(themes,[],undefined,"Name fallback").id,"other");
});
