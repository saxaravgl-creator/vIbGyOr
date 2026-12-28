import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp, mkdir, writeFile, readFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {parseRecipeFile, recoverInterruptedGeneration} from "../scripts/generate-background-catalog.mjs";

const recipe = (tail = "") => [
  "### BRI-001 · Test recipe",
  "- **Основа:** #112233.",
  "- **Слои для переноса (сверху вниз):** `BRI-001-gradient-001`: `linear-gradient`, color #AABBCC, opacity 10, scale 1, angle 45°, positionX 50, positionY 50, blendMode `normal`, enabled true",
  tail
].filter(Boolean).join("\n");

test("parser rejects malformed level-3 headings inside the recipe section, including after the last valid recipe", () => {
  const markdown = recipe("### NOT-A-RECIPE\nThis must not be silently skipped.\n## Audit notes\n### Audit subsection");
  assert.throws(() => parseRecipeFile(markdown, "fixture.md"), /malformed heading.*NOT-A-RECIPE/);
});

test("parser rejects malformed headings before the first valid recipe", () => {
  const markdown = ["### BROKEN-PREAMBLE", recipe()].join("\n");
  assert.throws(() => parseRecipeFile(markdown, "fixture.md"), /malformed heading.*BROKEN-PREAMBLE/);
});

test("parser ignores level-3 headings in appended audit sections after the recipe section", () => {
  const markdown = recipe("## Audit notes\n### Audit subsection\nThis is documentation, not a recipe.");
  assert.equal(parseRecipeFile(markdown, "fixture.md").length, 1);
});

async function makeLegacyJournalFixture({missingBackup = false} = {}) {
  const root = await mkdtemp(join(tmpdir(), "vibgyor-audit9-"));
  const dir = join(root, "src", "generated");
  await mkdir(dir, {recursive: true});
  const token = "12345678-1234-4234-8234-123456789abc";
  const targets = ["backgroundCatalog.batch-001.ts", "backgroundCatalog.meta.json", "backgroundCatalog.ts"];
  const entries = [];
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    const staged = ".backgroundCatalog-txn-" + token + "-" + target + ".new";
    const backup = ".backgroundCatalog-txn-" + token + "-" + target + ".bak";
    await writeFile(join(dir, target), "new-" + i);
    if (!(missingBackup && i === 2)) await writeFile(join(dir, backup), "old-" + i);
    entries.push({target, staged, backup, existed: true});
  }
  await writeFile(join(dir, ".backgroundCatalog.transaction.json"), JSON.stringify({version: 1, state: "prepared", entries}));
  return {root, dir, targets};
}

test("legacy v1 recovery validates every backup before restoring any target", async () => {
  const fixture = await makeLegacyJournalFixture({missingBackup: true});
  try {
    await assert.rejects(recoverInterruptedGeneration(fixture.root), /backup is missing.*refusing partial restore/);
    for (let i = 0; i < fixture.targets.length; i++) {
      assert.equal(await readFile(join(fixture.dir, fixture.targets[i]), "utf8"), "new-" + i);
    }
  } finally {
    await rm(fixture.root, {recursive: true, force: true});
  }
});

test("legacy v1 recovery still restores all targets when the complete backup set exists", async () => {
  const fixture = await makeLegacyJournalFixture();
  try {
    assert.equal(await recoverInterruptedGeneration(fixture.root), true);
    for (let i = 0; i < fixture.targets.length; i++) {
      assert.equal(await readFile(join(fixture.dir, fixture.targets[i]), "utf8"), "old-" + i);
    }
  } finally {
    await rm(fixture.root, {recursive: true, force: true});
  }
});
