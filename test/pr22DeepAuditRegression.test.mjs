import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Buffer} from "node:buffer";
import {URL} from "node:url";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/paletteCatalog.ts", import.meta.url), "utf8");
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
    assert.deepEqual(result.themes.map(item=>item.id),["default"]);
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
