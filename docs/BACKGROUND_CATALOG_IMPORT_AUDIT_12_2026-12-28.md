# VIBGYOR Importer — twelfth independent audit
Date: 2026-12-28  
Branch: `audit/importer-total-12-2026-12-28`  
Base: `Vlogen`  
Audit starting point: PR #13 head `90086393fc6e27107aed8582b32f70d4be846f7f`  
Status: **Draft / not merged**

## 1. Executive result

The twelfth audit found and fixed four new transaction/concurrency defects, corrected atomic journal-write handling, aligned package-lock root metadata, and completed a non-forced dependency remediation.

The importer remains isolated from `Vlogen` and `main`. No merge was performed.

Current dependency audit result after the validated compatible update:

- 7 moderate advisories
- 0 high advisories
- 0 critical advisories

The remaining moderate advisories require the major transition `eslint-plugin-obsidianmd@0.6.0`. That transition was deliberately not forced. The production-only dependency audit reports zero vulnerabilities.

## 2. Scope and protected data

The audit reviewed the importer generator, transaction journal, recovery paths, generated catalog metadata, tests, dependency graph, CI workflow, and the changes accumulated through audits 1–11.

Protected source files were compared by Git blob SHA between `Vlogen` and this audit branch:

| Source file | Blob SHA | Result |
|---|---|---|
| `PALETTE_CATALOG_NEW_PART1_1-174.md` | `4edc418e1df6e46c208f15f0c21ca0b9a8df4299` | Identical |
| `PALETTE_CATALOG_NEW_PART2_175-348.md` | `d1705ddfd9b03610cfb6602f598c9d202f263947` | Identical |
| `PALETTE_CATALOG_NEW_PART3_349-522.md` | `1beb80da014bf195505325f81b5817da235a03e2` | Identical |
| `PALETTE_CATALOG_NEW_PART4_523-695.md` | `0b6493c9fb079db8d6efdaff3bb163ab9caddbbb` | Identical |

The existing 280-background library and its implementation were also unchanged:

- `docs/PALETTE_CATALOG.md` — identical blob SHA `7ac607bb97027e81369a30c406c51a5e43a1d60a`.
- `src/paletteCatalog.ts` — identical blob SHA `bc0af0cc7da3d6b61f6883d76e9aebb75a80855b`.
- `src/backgroundComposition.ts` — identical blob SHA `ed53fd0f29a2c70785420128f1f04e967174903b`.
- `src/backgroundPatterns.ts` — identical blob SHA `51391d1526857f2e6a2040dcd7294f699fb548df`.
- `styles.css` — identical blob SHA `f18d94c946466d998deb14b81461538dbc71aa84`.

The background-engine specifications and prior engine-hardening documents also retain their original blob SHAs. No renderer, engine, CSS, or old-background implementation file was modified by this audit.

The generated catalog metadata declares 695 imported recipes, batch size 100, and seven generated batches. The generator's validation checks the full source catalog and its expected 2,465 layers.

## 3. New findings and corrections

### Finding 12-01 — cleanup could delete artifacts owned by another transaction

**Severity: High data-integrity risk.**

The previous cleanup routine deleted every filename matching the transaction-artifact prefix. A valid journal could therefore cause recovery to remove an unrelated orphaned backup that was not referenced by that journal.

**Correction:** cleanup now derives its deletion set exclusively from the current journal's `staged` and `backup` entries. Unreferenced files are preserved. Non-regular artifacts are not silently removed.

**Regression test:** `recovery cleanup preserves unrelated transaction artifacts not owned by its journal`.

### Finding 12-02 — prepared v2 recovery could overwrite an external writer's changes

**Severity: Critical data-loss scenario.**

The old prepared-journal recovery path restored backups without first proving that each current target still contained either the transaction's staged bytes or the original backup bytes. A third-party write made after journal publication could be overwritten during rollback.

**Correction:**

- Recovery preflights every target before restoring any target.
- For v2 journals, current target bytes must match either the staged SHA-256 or the original backup SHA-256; a newly created target may also be absent.
- Targets are checked again immediately before replacement.
- All targets are checked against their staged hashes before the journal is marked committed.
- If an external modification is detected, recovery stops and preserves the journal and backups instead of overwriting the external data.

**Regression test:** `prepared transaction recovery preserves external writes and refuses unsafe rollback`. The test modifies a target after journal publication and verifies that the external bytes and recovery materials remain intact.

This is deliberately fail-closed. A detected conflict can leave a partially applied catalog until an operator resolves it, but it does not silently destroy the conflicting data.

### Finding 12-03 — recovery accepted a symlink as the transaction journal

**Severity: High data-integrity risk.**

The journal was read before verifying its filesystem type. A symlink could therefore be followed as if it were the transaction journal.

**Correction:** recovery now uses `lstat` and requires the journal to be a regular file before reading it.

**Regression test:** `recovery rejects a symlink journal before reading or mutating targets`.

### Finding 12-04 — atomic journal-write temporary handling

**Severity: Medium reliability risk.**

The journal's atomic-write helper did not use an exclusive file handle and did not reliably remove its temporary file after a failed write or rename.

**Correction:** temporary journal files are created with exclusive `wx` access, written and synced before rename, and cleaned up after failures. Lock metadata now ends with a real newline.

### Finding 12-05 — lockfile root metadata was stale

**Severity: Low build reproducibility / metadata defect.**

The root `package-lock.json` metadata previously identified `obsidian-sample-plugin@1.0.2`, while `package.json` identified `vibgyor@1.2.0`.

**Correction:** both root lockfile metadata fields now match `vibgyor@1.2.0`. A clean `npm ci` was verified in CI.

### Finding 12-06 — lock cleanup could remove a replacement lock file

**Severity: Medium concurrency / lock-integrity risk.**

The lock owner unconditionally removed the lock path during cleanup. If a non-cooperating process unlinked and replaced that path while the original owner still held its file handle, cleanup could remove the replacement process's lock.

**Correction:** the lock owner records the opened file's device/inode identity and removes the path only if it still refers to that same regular file. Close and cleanup failures are collected without throwing from a `finally` block; if ownership changed, the replacement lock is preserved.

**Regression test:** `generation lock cleanup never removes a replacement lock owned by another process`.

## 4. Dependency audit and remediation

The exact committed lockfile was audited in GitHub Actions. Before remediation it reported 19 advisories:

- 1 critical
- 3 high
- 15 moderate

A non-forced remediation experiment was performed on the isolated audit branch. It pinned the Obsidian API package to `1.16.0`, updated `typescript-eslint` to `8.78.0`, and applied compatible npm audit fixes without `--force`.

The initial experiment exposed lint failures caused by Obsidian API deprecation annotations and newer TypeScript ESLint checks. Those were addressed without changing the runtime behavior of the legacy UI APIs:

- Legacy methods remain in place to preserve the declared `minAppVersion: 1.4.4` compatibility.
- Narrow lint suppressions document why those older methods are retained.
- Redundant type assertions were removed.
- Frontmatter is now treated as `unknown`, checked as a non-array object, and read through `Reflect.get`.

The final isolated dependency validation passed build, tests, and lint. Its exact npm audit result was:

```
moderate: 7
high:     0
critical: 0
total:    7
```

All seven remaining advisories are in the development lint-toolchain chain:

- `@microsoft/eslint-plugin-sdl`
- `eslint-plugin-json-schema-validator`
- `eslint-plugin-n`
- `eslint-plugin-obsidianmd`
- `minimatch`
- `moment`
- nested `obsidian` under `eslint-plugin-obsidianmd`

npm identifies `eslint-plugin-obsidianmd@0.6.0` as the remediation path and marks it as a SemVer-major change. It was not applied. The remaining major migration is isolated as follow-up work rather than forcing a potentially incompatible lint-config change.

Validated dependency-remediation run:  
https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52358770944

## 5. CI and supply-chain hardening

The CI workflow now:

- pins `actions/checkout`, `actions/setup-node`, and `actions/upload-artifact` to full commit SHAs verified against their official action repositories;
- sets the workflow token permission to `contents: read`;
- runs the Node.js 20.x and 22.x build/test/lint matrix; **110/110 tests passed on both versions**;
- runs a full-tree `npm audit --audit-level=high` gate to fail on new high or critical advisories;
- verifies npm package signatures and provenance on the Node.js 22.x release-build job (312 registry signatures and 49 attestations verified);
- runs a production-only `npm audit --omit=dev --audit-level=moderate` gate, which reported **0 vulnerabilities**;
- packages the Obsidian plugin only after validation, tests the ZIP with `unzip -t`, and prints its SHA-256.

The npm audit process follows npm's documented distinction between compatible fixes and potentially breaking `--force` upgrades. No `--force` remediation was used.

Final CI run (Node.js 20.x and 22.x):  
https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52360087246

Release ZIP: `vibgyor-plugin.zip`, 84,224 bytes.  
SHA-256: `607b674c945576acb14d17b7606c9e5fc1f69944282baa6bce08619683aba30f`.

## 6. Previous audit report reconciliation

The eleventh-audit report contains two snapshot differences that are not new code defects:

1. Its final validated CI run `52356304711` corresponds to the earlier validated commit `20b72...` and the 129-commits-ahead snapshot. PR #13 subsequently received two additional commits and moved to HEAD `90086393...`, 131 commits ahead at that later snapshot.
2. The detailed eleventh-audit CI result reports 106/106 tests. The 105/106 value in one summary line is a documentation typo. The subsequent CI run on PR #13 HEAD also passed 106 tests.

PR #12 and PR #13 remain open Draft pull requests. Neither was modified or merged by this audit.

## 7. Remaining risks and acceptance limits

The importer is safer, but the following limits remain explicit:

1. **Journal v1:** the legacy format has no target-content hashes. It cannot provide the same external-writer conflict detection as v2. Its recovery path remains for backward compatibility; do not treat it as equivalent to v2.
2. **Non-cooperating external writers:** rechecks narrow the race window, but a portable filesystem API cannot eliminate every time-of-check/time-of-use race with a process that ignores the generator lock.
3. **Power-loss durability:** the journal temporary file is synced before rename, but full cross-platform durability would also require reliable directory and staged/backup-file syncing. No claim of guaranteed recovery from arbitrary power loss is made.
4. **Obsidian runtime testing:** CI validates generation, build, lint, and packaging. It does not replace manual installation and functional testing in Obsidian Desktop and Android.
5. **Seven moderate development-toolchain advisories:** resolving them requires a separate major migration of `eslint-plugin-obsidianmd` with its own compatibility and lint-rule audit.

## 8. Final decision

**Audit 12: fixes validated in CI; full project acceptance remains conditional.**

- 695 source recipes remain intact.
- Four original source files are byte-for-byte unchanged.
- The 2,465-layer source validation remains enforced.
- The old 280-background library and engine/renderer/CSS files remain unchanged.
- Four new transaction/concurrency defects were fixed with regression tests.
- Dependency advisories reduced from 19 to 7, with zero high or critical remaining.
- No merge to `Vlogen` or `main`.
- PR #14 is to remain Draft until the remaining major dependency migration and real Obsidian Desktop/Android checks are completed.

Official references used:
- npm audit documentation: https://docs.npmjs.com/cli/commands/npm-audit/
- GitHub Actions secure-use guidance: https://docs.github.com/en/actions/reference/security/secure-use
