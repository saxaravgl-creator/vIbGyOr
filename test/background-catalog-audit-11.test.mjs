import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp, mkdir, writeFile, readFile, readdir, rm} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {commitGeneratedFiles, recoverInterruptedGeneration} from "../scripts/generate-background-catalog.mjs";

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


test("committed journal v1 retains backups when a final target is missing", async () => {
  const root = await mkdtemp(join(tmpdir(), "vibgyor-audit11-v1-committed-"));
  const dir = join(root, "src", "generated");
  const token = randomUUID();
  try {
    await mkdir(dir, {recursive: true});
    const entries = [];
    for (const name of targets) {
      const backup = ".backgroundCatalog-txn-" + token + "-" + name + ".bak";
      const staged = ".backgroundCatalog-txn-" + token + "-" + name + ".new";
      await writeFile(join(dir, name), "committed:" + name);
      await writeFile(join(dir, backup), "previous:" + name);
      await writeFile(join(dir, staged), "staged:" + name);
      entries.push({target: name, backup, staged, existed: true});
    }
    await rm(join(dir, targets[2]));
    await writeFile(join(dir, ".backgroundCatalog.transaction.json"), JSON.stringify({
      version: 1,
      state: "committed",
      entries
    }));
    await assert.rejects(
      recoverInterruptedGeneration(root),
      /Legacy Journal v1 lacks integrity hashes/
    );
    const names = await readdir(dir);
    assert.ok(names.includes(".backgroundCatalog.transaction.json"));
    assert.ok(names.includes(entries[0].backup));
    assert.ok(names.includes(entries[1].backup));
    assert.ok(names.includes(entries[2].backup));
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});


test("journal publication conflict preserves all recovery artifacts when journal path already exists", async () => {
  const root = await mkdtemp(join(tmpdir(), "vibgyor-audit11-journal-conflict-"));
  const dir = join(root, "src", "generated");
  const journalPath = join(dir, ".backgroundCatalog.transaction.json");
  const journalTemp = journalPath + ".tmp";
  try {
    await mkdir(dir, {recursive: true});
    for (const name of targets) await writeFile(join(dir, name), "original:" + name);
    await assert.rejects(commitGeneratedFiles(root, outputs, {
      afterBackup: async (index) => {
        if (index === targets.length - 1) await mkdir(journalPath);
      }
    }), /EISDIR|ENOTEMPTY|EEXIST|EPERM|directory/i);
    for (const name of targets) {
      assert.equal(await readFile(join(dir, name), "utf8"), "original:" + name);
    }
    const names = await readdir(dir);
    assert.ok(names.includes(".backgroundCatalog.transaction.json"));
    assert.ok(names.includes(".backgroundCatalog.transaction.json.tmp"));
    assert.equal(names.filter(name => name.startsWith(".backgroundCatalog-txn-")).length, 6);
    assert.equal((await readFile(journalTemp, "utf8")).length > 0, true);
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});
