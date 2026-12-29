import assert from "node:assert/strict";
import { builtinModules } from "node:module";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";

const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
const nodeBuiltins = new Set(builtinModules.map(name => name.replace(/^node:/, "")));
const importPatterns = [
    /\\bfrom\\s*["']([^"']+)["']/g,
    /\\bimport\\s*["']([^"']+)["']/g,
    /\\bimport\\s*\\(\\s*["']([^"']+)["']\\s*\\)/g,
    /\\brequire\\s*\\(\\s*["']([^"']+)["']\\s*\\)/g
];

async function listSourceFiles(directory) {
    const files = [];
    for (const entry of await readdir(directory, {withFileTypes: true})) {
        const path = new URL(entry.name, directory);
        if (entry.isDirectory()) files.push(...await listSourceFiles(path));
        else if (/\\.(?:ts|js|mjs)$/.test(entry.name)) files.push(path);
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
