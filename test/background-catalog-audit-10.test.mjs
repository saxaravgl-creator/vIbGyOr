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

async function fixture(existing = true) {
  const root = await mkdtemp(join(tmpdir(), "vibgyor-audit10-"));
  const dir = join(root, "src", "generated");
  await mkdir(dir, {recursive: true});
  if (existing) {
    for (const name of targets) await writeFile(join(dir, name), "original:" + name);
  }
  return {root, dir};
}

test("transaction refuses to overwrite a target changed while backups are prepared", async () => {
  const {root, dir} = await fixture(true);
  try {
    await assert.rejects(commitGeneratedFiles(root, outputs, {
      afterBackup: async (index, target) => {
        if (index === 0) await writeFile(join(dir, target), "external concurrent update");
      }
    }), /changed during transaction preparation/);
    assert.equal(await readFile(join(dir, targets[0]), "utf8"), "external concurrent update");
    assert.deepEqual((await readdir(dir)).filter(name => name.startsWith(".backgroundCatalog-txn-")), []);
    for (const name of targets.slice(1)) {
      assert.equal(await readFile(join(dir, name), "utf8"), "original:" + name);
    }
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test("transaction refuses a target that appears after it was observed as absent", async () => {
  const {root, dir} = await fixture(false);
  try {
    await assert.rejects(commitGeneratedFiles(root, outputs, {
      afterBackup: async (index, target) => {
        if (index === 0) await writeFile(join(dir, target), "external new file");
      }
    }), /changed during transaction preparation/);
    assert.equal(await readFile(join(dir, targets[0]), "utf8"), "external new file");
    assert.deepEqual((await readdir(dir)).filter(name => name.startsWith(".backgroundCatalog-txn-")), []);
    for (const name of targets.slice(1)) {
      await assert.rejects(readFile(join(dir, name), "utf8"), {code: "ENOENT"});
    }
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});
