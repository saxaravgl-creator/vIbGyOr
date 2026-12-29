import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const workflow = await readFile(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");

test("release workflow publishes only an existing tag matching package and manifest versions", () => {
    assert.match(workflow, /tag !== manifest\.version \|\| tag !== pkg\.version/);
    assert.match(workflow, /--verify-tag/);
    assert.doesNotMatch(workflow, /gh release delete/);
    assert.ok(readme.includes("Requires Node.js 22.22.2+, 24.15.0+, or 26.0.0+"));
});
