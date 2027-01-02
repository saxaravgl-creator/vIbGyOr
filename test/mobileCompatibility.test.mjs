import assert from "node:assert/strict";
import { builtinModules } from "node:module";
import { readdir, readFile } from "node:fs/promises";
import { Buffer } from "node:buffer";
import ts from "typescript";
import test from "node:test";

const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
const nodeBuiltins = new Set(builtinModules.map(name => name.replace(/^node:/, "")));
const importPatterns = [
    /from *["']([^"']+)["']/g,
    /import *["']([^"']+)["']/g,
    /import *[(] *["']([^"']+)["'] *[)]/g,
    /require *[(] *["']([^"']+)["'] *[)]/g
];

async function listSourceFiles(directory) {
    const files = [];
    for (const entry of await readdir(directory, {withFileTypes: true})) {
        const path = new URL(entry.name + (entry.isDirectory() ? "/" : ""), directory);
        if (entry.isDirectory()) files.push(...await listSourceFiles(path));
        else if (entry.name.endsWith(".ts") || entry.name.endsWith(".js") || entry.name.endsWith(".mjs")) files.push(path);
    }
    return files;
}

test("mobile-compatible manifest does not ship Node.js or Electron runtime imports", async () => {
    if (manifest.isDesktopOnly) return;

    const offenders = [];
    for (const file of await listSourceFiles(new URL("../src/", import.meta.url))) {
        const source = await readFile(file, "utf8");
        for (const pattern of importPatterns) {
            for (const match of source.matchAll(pattern)) {
                const specifier = match[1];
                const root = specifier.startsWith("node:")
                    ? specifier.slice(5).split("/")[0]
                    : specifier.split("/")[0];
                if (nodeBuiltins.has(root) || specifier === "electron" || specifier.startsWith("electron/")) {
                    offenders.push({file: file.pathname, specifier});
                }
            }
        }
    }

    assert.deepEqual(offenders, []);
});

const mainSource = await readFile(new URL("../src/main.ts", import.meta.url), "utf8");
const stylesSource = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const universalNotesSource = await readFile(new URL("../snippets/vibgyor-universal-notes.css", import.meta.url), "utf8");
const themeModalSource = await readFile(new URL("../src/ThemeModal.ts", import.meta.url), "utf8");
const safeVaultPathSource = await readFile(new URL("../src/safeVaultPath.ts", import.meta.url), "utf8");
const safeVaultPathCompiled = ts.transpileModule(safeVaultPathSource, {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
}).outputText;
// eslint-disable-next-line no-unsanitized/method -- generated from checked-in TypeScript source.
const safeVaultPath = await import(`data:text/javascript;base64,${Buffer.from(safeVaultPathCompiled).toString("base64")}`);

test("image color toggle can be revealed with touch pointer events", () => {
    assert.match(mainSource, /registerDomEvent\(activeDocument, ['"]pointerover['"]/);
});


test("color-mix declarations have graceful fallbacks for older Android WebViews", () => {
    const fallbackMarker = /@supports not \(background-image: linear-gradient\(color-mix\(in srgb, black 10%, transparent\), transparent\)\)/;
    assert.match(stylesSource, fallbackMarker);
    assert.match(universalNotesSource, fallbackMarker);
    assert.match(stylesSource, /rgba\(0, 0, 0, 0\.\d+\)/);
    assert.match(universalNotesSource, /rgba\(0, 0, 0, 0\.\d+\)/);
    assert.match(stylesSource, /pattern-starfield-dense/);
    assert.match(universalNotesSource, /vibgyor-background-only\.pattern-woven/);
});


test("Android fallback CSS begins with valid selectors rather than a stray comment terminator", () => {
    const marker = universalNotesSource.indexOf("@supports not (background-image: linear-gradient(color-mix");
    assert.ok(marker >= 0);
    assert.match(universalNotesSource.slice(marker), /\{\s*body \.custom-note-theme\.vibgyor-background-only\.pattern-lined/);
    assert.doesNotMatch(universalNotesSource.slice(marker), /^\s*--note-pattern-color, --note-pattern-scale/m);
});

test("unknown compositions are checked before processFrontMatter can serialize YAML", () => {
    const preflight = themeModalSource.indexOf("await this.app.vault.read(activeFile)");
    const write = themeModalSource.indexOf("this.app.fileManager.processFrontMatter(activeFile");
    assert.ok(preflight >= 0 && write > preflight);
    assert.match(themeModalSource, /throw new Error\("Unknown or damaged background composition; frontmatter write aborted\."/);
});

test("vault paths reject control characters and encoded path separators", () => {
    const normalize = value => value;
    for (const unsafe of ["bad\nname", "bad\rname", "bad\tname", "bad\u0001name", "folder%2Fnote", "folder%252Fnote", "folder%5Cnote"]) {
        assert.equal(safeVaultPath.normalizeNewNotePath(unsafe, normalize), undefined, unsafe);
    }
    assert.equal(safeVaultPath.normalizeNewNotePath("folder/note", normalize), "folder/note.md");
});
