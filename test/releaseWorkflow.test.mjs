import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const workflow = await readFile(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");

test("release workflow publishes only an existing tag matching package and manifest versions", () => {
    assert.match(workflow, /tag !== manifest\.version \|\| tag !== pkg\.version/);
    assert.match(workflow, /versions\[tag\] !== manifest\.minAppVersion/);
    assert.match(workflow, /git rev-list -n 1/);
    assert.match(workflow, /git merge-base --is-ancestor/);
    assert.match(workflow, /refs\\/heads\\/main/);
    assert.match(workflow, /dist\\/vibgyor-\\$\\{VERSION\\}\\.zip/);
    assert.match(workflow, /dist\\/vibgyor-\\$\\{\\{ github\\.ref_name \\}\\}\\.zip/);
    assert.match(workflow, /run: npm run lint/);
    assert.match(workflow, /run: npm test/);
    assert.match(workflow, /--verify-tag/);
    assert.doesNotMatch(workflow, /gh release delete/);
    assert.ok(readme.includes("Requires Node.js 22.22.2+, 24.15.0+, or 26.0.0+"));
});
