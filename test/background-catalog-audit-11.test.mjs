import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp, mkdir, writeFile, readFile, readdir, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {commitGeneratedFiles} from "../scripts/generate-background-catalog.mjs";

const outputs = {
  "backgroundCatalog.batch-001.ts": "new shard",
  "backgroundCatalog.meta.json": "{}",
  "backgroundCatalog.ts": "new index"
};
const targets = Object.keys(outputs);

test("failed journal staging cleans only this transaction's backups and staged files", async () => {
  const root = await mkdtemp(join(tmpdir(), "vibgyor-audit11-journal-"));
  const dir = join(root, "src", "generated");
  const journalTemp = join(dir, ".backgroundCatalog.transaction.json.tmp");
  try {
    await mkdir(dir, {recursive: true});
    for (const name of targets) await writeFile(join(dir, name), "original:" + name);
    await assert.rejects(commitGeneratedFiles(root, outputs, {
      afterBackup: async (index) => {
        if (index === targets.length - 1) await mkdir(journalTemp);
      }
    }), /EEXIST|EISDIR/);
    for (const name of targets) {
      assert.equal(await readFile(join(dir, name), "utf8"), "original:" + name);
    }
    const names = await readdir(dir);
    assert.deepEqual(names.filter(name => name.startsWith(".backgroundCatalog-txn-")), []);
    assert.ok(names.includes(".backgroundCatalog.transaction.json.tmp"));
    assert.ok((await readdir(journalTemp)).length === 0);
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});
