# VIBGYOR Importer — thirteenth independent total audit
Date: 2026-12-28
Branch: `audit/importer-total-13-2026-12-28`
Starting point: PR #14 HEAD `9e2334f93a08433bf5cdca93354187cf8f39cac8`
Base branch for PR: `Vlogen`
Status: Draft; no merge requested.

## Scope and invariants
This audit continues from the exact PR #14 HEAD. It does not rewrite PR #14, PR #13, PR #12, `Vlogen`, or `main`.
Protected inputs remain the four original recipe parts (695 recipes), the separate 280-background library, renderer, composition engine, pattern registry, and CSS. No dependency upgrade is included in this audit.

## Findings confirmed by source inspection

### 13-01 — v2 rollback accepted a missing pre-existing target
A prepared v2 journal allowed an `ENOENT` target during preflight even when the journal recorded that the target existed before the transaction. Recovery then recreated it from the backup. That could silently undo a non-cooperating process's deliberate deletion.
**Fix:** missing targets are now a conflict when `entry.existed` is true. Targets originally absent remain valid when still absent.
**Regression:** `v2 recovery refuses to recreate an existing target deleted by an external process`.

### 13-02 — v2 rollback did not revalidate the staged digest immediately before replacement
The preflight checked staged/backup digests, but the per-target restore path only skipped when the backup digest matched. If the target changed after preflight but before that target's restore, a new value could be replaced by the backup.
**Fix:** immediately before restoring an existing v2 target, require a regular file and require its digest to equal either the backup (then skip) or staged digest (then restore). Any third value aborts and preserves recovery material.
**Regression coverage:** existing external-writer test plus the new per-target revalidation guard. This narrows but cannot eliminate races against processes that ignore the lock.

### 13-03 — legacy v1 rollback had no safe ownership test
Journal v1 contains no digests. Its previous recovery path unconditionally copied backups over targets, even when a target contained unrelated external bytes.
**Fix:** v1 recovery now compares current target bytes against the original backup and, when still present, the staged file. If neither proves transaction ownership, recovery stops without deleting the journal or backups. A target that was originally present but is now missing is also treated as a conflict. If a staged file was already moved and the target differs from the backup, ownership is unknowable and manual recovery is required.
**Regression:** legacy recovery with an unrecognized external target is rejected and all recovery material is retained. The successful legacy fixture now models a target whose bytes exactly match its still-present staged file.

## Validation boundary
The importer implementation and regression tests at commit `9c664fabce93ffbef4cfa91c2a069b4a7e10d0b8` passed GitHub Actions run [52364414445](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52364414445). The subsequent report-only commit `6b9e3534dc71b361e30ef71c14c6421c8c2b3321` also passed [run 52364593188](https://github.com/saxaravgl-creator/vIbGyOr/actions/runs/52364593188):
- Node.js 20.x: build, generator consistency, 113/113 tests, lint — success.
- Node.js 22.x: build, generator consistency, 113/113 tests, lint — success.
- npm package signature/provenance verification — success.
- Full-tree audit gate for high/critical advisories — success.
- Production dependency audit — success.
- Install ZIP creation and `unzip -t` integrity check — success.
- ZIP SHA-256: `c7b0d4149cfbbcedda1e9bc5cb86112eed682df25e9e5edad306ab4968f22e3e`.

GitHub Actions validation does not replace physical filesystem fault injection or manual Obsidian Desktop/Android testing.

## Explicitly unresolved
- Directory-entry durability after rename and full power-loss guarantees across ext4/APFS/NTFS/Android storage are not proven. File-handle `sync()` alone does not establish cross-platform directory durability.
- A non-cooperating process can still race between final path validation and filesystem mutation. Portable Node.js path APIs do not provide a universal compare-and-swap rename primitive.
- Legacy v1 journals may now stop for manual recovery when staged data is gone and the current target differs from its backup. This is intentional fail-closed behavior, not silent rollback.
- The seven moderate development-toolchain advisories and the major `eslint-plugin-obsidianmd` migration remain outside this branch's change scope.
- Obsidian Desktop and Android manual runtime tests remain outstanding. Official Obsidian guidance says Node.js/Electron APIs are unavailable on mobile; this audit must confirm that generator-only Node APIs do not leak into plugin runtime.
- No physical power-cut or device-level filesystem fault-injection test was run.
- Manual Obsidian Desktop and Android installation/interaction testing was not performed in this audit.

## References
- Obsidian mobile development: https://docs.obsidian.md/Plugins/Getting%20started/Mobile%20development
- Obsidian plugin guidelines: https://docs.obsidian.md/plugins/releasing/guidelines
- OWASP Path Traversal Prevention: https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html
- GitHub Actions secure use: https://docs.github.com/en/actions/reference/security/secure-use

### 13-04 — copyFile could follow a pre-created destination symlink
Node.js documents that `copyFile` follows a destination symlink and overwrites its target unless `COPYFILE_EXCL` is used. Both backup creation and rollback staging used default overwrite behavior with unpredictable temporary names. A local process able to race file creation could redirect a copy outside the generated directory.
**Fix:** both copies now use an exclusive destination-create helper backed by `constants.COPYFILE_EXCL`. A pre-existing path, including a symlink, causes a safe failure rather than being followed.
**Regression:** `exclusive backup copies refuse a pre-existing symlink destination` verifies that the outside target remains unchanged.
