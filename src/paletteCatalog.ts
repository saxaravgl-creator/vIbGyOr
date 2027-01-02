import {isBackgroundPatternId} from "./backgroundPatterns";
import {normalizeBackgroundComposition} from "./backgroundComposition";

export interface CatalogThemeLike {
    id: string;
    name: string;
    category: string;
    isBackgroundOnly?: boolean;
    linkColor?: string;
    accentColor?: string;
    penColor?: string;
    isPreset?: boolean;
    pageColor?: string;
    pagePattern?: string;
    backgroundComposition?: unknown;
}

export interface PaletteCatalogState<T extends CatalogThemeLike> {
    themes: T[];
    archivedThemes: T[];
    themeCategories: Array<{id: string; name: string}>;
    removedThemeIds: string[];
    removedCategoryIds: string[];
}

export function isBackgroundCatalogEntry(theme: CatalogThemeLike): boolean {
    if (theme.isBackgroundOnly === true) return true;
    // Older catalog releases had no marker. Recognize only their complete,
    // distinctive ID + placeholder-color signature; partial matches are legacy themes.
    return /-[a-z0-9]{6,}$/i.test(theme.id) &&
        typeof theme.linkColor === "string" && theme.linkColor.toLowerCase() === "#315f9b" &&
        typeof theme.accentColor === "string" && theme.accentColor.toLowerCase() === "#b46a35" &&
        typeof theme.penColor === "string" && theme.penColor.toLowerCase() === "#292b30";
}

/** Clone settings data without JSON serialization: cycles, BigInt and own undefined values are safe. */
function cloneCatalogValue<T>(value: T, seen = new WeakMap<object, unknown>()): T {
    if (value === null || typeof value !== "object") return value;
    const source = value;
    const existing = seen.get(source);
    if (existing !== undefined) return existing as T;
    if (Array.isArray(value)) {
        const result: unknown[] = [];
        seen.set(source, result);
        for (const item of value) result.push(cloneCatalogValue(item, seen));
        return result as T;
    }
    const result = Object.create(Object.getPrototypeOf(source) === null ? null : Object.prototype) as Record<PropertyKey, unknown>;
    seen.set(source, result);
    for (const key of Reflect.ownKeys(source)) {
        const descriptor = Object.getOwnPropertyDescriptor(source, key);
        if (!descriptor) continue;
        if ("value" in descriptor) descriptor.value = cloneCatalogValue<unknown>(descriptor.value as unknown, seen);
        Object.defineProperty(result, key, descriptor);
    }
    return result as T;
}

/** Recursively remove prototype-sensitive keys from persisted settings. */
function sanitizeSettingsValue(value: unknown, seen = new WeakMap<object, unknown>()): unknown {
    if (!value || typeof value !== "object") return value;
    const source = value;
    const existing = seen.get(source);
    if (existing !== undefined) return existing;
    if (Array.isArray(value)) {
        const result: unknown[] = [];
        seen.set(source, result);
        for (const item of value) result.push(sanitizeSettingsValue(item, seen));
        return result;
    }
    const result = Object.create(null) as Record<string, unknown>;
    seen.set(source, result);
    const blockedKeys = new Set(["__proto__", "constructor", "prototype"]);
    for (const [key, entry] of Object.entries(value)) {
        if (!blockedKeys.has(key)) result[key] = sanitizeSettingsValue(entry, seen);
    }
    return result;
}

/** Filter unsafe settings keys recursively and normalize fields used by runtime array operations. */
export function sanitizeLoadedSettingsData(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const sanitized = sanitizeSettingsValue(value) as Record<string, unknown>;
    delete sanitized.noteCssBridgeEnabled;
    sanitized.originalImages = Array.isArray(sanitized.originalImages)
        ? sanitized.originalImages.filter((item): item is string => typeof item === "string")
        : [];
    if (typeof sanitized.lastSeenVersion !== "string") sanitized.lastSeenVersion = "";
    if (typeof sanitized.showReleaseNotes !== "boolean") sanitized.showReleaseNotes = true;
    return sanitized;
}

export function createUniqueCatalogId<T extends CatalogThemeLike>(
    value: string,
    state: Pick<PaletteCatalogState<T>, "themes" | "archivedThemes" | "themeCategories" | "removedThemeIds" | "removedCategoryIds">,
    timestamp = Date.now()
): string {
    const slug = value.toLowerCase()
        .replace(/[^a-z0-9а-яё]+/gi, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32) || "category";
    const reserved = new Set([
        ...state.themes.map(item => item.id),
        ...state.archivedThemes.map(item => item.id),
        ...state.themeCategories.map(item => item.id),
        ...state.removedThemeIds,
        ...state.removedCategoryIds
    ]);
    let attempt = 0;
    let id = "";
    do {
        id = slug + "-" + (timestamp + attempt).toString(36);
        attempt += 1;
    } while (reserved.has(id));
    return id;
}

/** Serialize mutations per settings object and roll back failed writes without clobbering later edits. */
const catalogMutationQueues = new WeakMap<object, Promise<void>>();

function catalogValuesEqual(left: unknown, right: unknown, seen = new WeakMap<object, object>()): boolean {
    if (Object.is(left, right)) return true;
    if (!left || !right || typeof left !== "object" || typeof right !== "object") return false;
    const previous = seen.get(left);
    if (previous) return previous === right;
    if (Array.isArray(left) !== Array.isArray(right)) return false;
    seen.set(left, right);
    const leftKeys = Reflect.ownKeys(left);
    const rightKeys = Reflect.ownKeys(right);
    if (leftKeys.length !== rightKeys.length) return false;
    for (const key of leftKeys) {
        if (!Object.prototype.hasOwnProperty.call(right, key)) return false;
        if (!catalogValuesEqual(
            (left as Record<PropertyKey, unknown>)[key],
            (right as Record<PropertyKey, unknown>)[key], seen
        )) return false;
    }
    return true;
}

function mergeCatalogRollbackValue(before: unknown, after: unknown, current: unknown): unknown {
    if (catalogValuesEqual(current, after)) return cloneCatalogValue(before);
    if (Array.isArray(before) && Array.isArray(after) && Array.isArray(current)) {
        // If this operation did not change the array, every delta in current is
        // external and must survive the failed save.
        if (catalogValuesEqual(before, after)) return cloneCatalogValue(current);
        const getId = (value: unknown): string | undefined =>
            value && typeof value === "object" && !Array.isArray(value) &&
            typeof (value as {id?: unknown}).id === "string" ? (value as {id: string}).id : undefined;
        const arrays = [before, after, current] as unknown[][];
        const allHaveIds = arrays.every(items => items.every(item => getId(item) !== undefined));
        if (allHaveIds) {
            // IDs are not guaranteed unique in persisted legacy settings. Use an
            // occurrence-aware identity so duplicate records cannot collapse in a Map.
            type OccurrenceReference = {item: unknown; key: string};
            const assignOccurrenceKeys = (
                items: unknown[],
                references: OccurrenceReference[]
            ): string[] => {
                const uniqueReferences: OccurrenceReference[] = [];
                const referenceKeys = new Set<string>();
                for (const reference of references) {
                    if (referenceKeys.has(reference.key)) continue;
                    referenceKeys.add(reference.key);
                    uniqueReferences.push(reference);
                }
                const assigned: Array<string | undefined> = [];
                for (let index = 0; index < items.length; index++) assigned.push(undefined);
                const used = new Set<string>();

                // Match unchanged records by full value before using positional
                // fallback. This keeps a surviving duplicate identifiable when an
                // earlier duplicate is removed or the array is reordered.
                for (let index = 0; index < items.length; index++) {
                    const item = items[index];
                    const id = getId(item)!;
                    const match = uniqueReferences.find(reference =>
                        !used.has(reference.key) && getId(reference.item) === id &&
                        catalogValuesEqual(reference.item, item)
                    );
                    if (match) {
                        assigned[index] = match.key;
                        used.add(match.key);
                    }
                }

                // Edited records cannot match by value. Pair only those remaining
                // records by ID and original order; new records receive fresh keys.
                for (let index = 0; index < items.length; index++) {
                    if (assigned[index]) continue;
                    const id = getId(items[index])!;
                    const match = uniqueReferences.find(reference =>
                        !used.has(reference.key) && getId(reference.item) === id
                    );
                    if (match) {
                        assigned[index] = match.key;
                        used.add(match.key);
                    }
                }

                let extra = 0;
                for (let index = 0; index < items.length; index++) {
                    if (assigned[index]) continue;
                    let key = JSON.stringify([getId(items[index]), "extra", extra++]);
                    while (referenceKeys.has(key) || used.has(key)) {
                        key = JSON.stringify([getId(items[index]), "extra", extra++]);
                    }
                    assigned[index] = key;
                    used.add(key);
                }
                return assigned as string[];
            };

            const beforeKeys = assignOccurrenceKeys(before, []);
            const beforeReferences: OccurrenceReference[] = before.map((item: unknown, index: number) => ({
                item, key: beforeKeys[index]!
            }));
            const afterKeys = assignOccurrenceKeys(after, beforeReferences);
            const afterReferences: OccurrenceReference[] = after.map((item: unknown, index: number) => ({
                item, key: afterKeys[index]!
            }));
            const currentKeys = assignOccurrenceKeys(current, [...afterReferences, ...beforeReferences]);
            const beforeByKey = new Map<string, unknown>();
            before.forEach((item: unknown, index: number) => beforeByKey.set(beforeKeys[index]!, item));
            const afterByKey = new Map<string, unknown>();
            after.forEach((item: unknown, index: number) => afterByKey.set(afterKeys[index]!, item));
            const currentByKey = new Map<string, unknown>();
            current.forEach((item: unknown, index: number) => currentByKey.set(currentKeys[index]!, item));
            const restored: unknown[] = [];
            const emitted = new Set<string>();

            // Preserve every original occurrence independently. A concurrent
            // replacement of a removed occurrence wins; external deletions remain.
            for (let index = 0; index < before.length; index++) {
                const item: unknown = before[index];
                const key = beforeKeys[index]!;
                emitted.add(key);
                const afterHas = afterByKey.has(key);
                const currentHas = currentByKey.has(key);
                if (!afterHas) {
                    restored.push(cloneCatalogValue(currentHas ? currentByKey.get(key) : item));
                } else if (currentHas) {
                    restored.push(mergeCatalogRollbackValue(item, afterByKey.get(key), currentByKey.get(key)));
                }
            }

            // Keep independent additions/edits, but discard an unchanged addition
            // that belongs only to the failed mutation.
            for (let index = 0; index < current.length; index++) {
                const item: unknown = current[index];
                const key = currentKeys[index]!;
                if (emitted.has(key)) continue;
                emitted.add(key);
                if (!beforeByKey.has(key) && afterByKey.has(key) &&
                    catalogValuesEqual(item, afterByKey.get(key))) continue;
                restored.push(cloneCatalogValue(item));
            }
            return restored;
        }

        // Arrays without stable IDs are reconciled as a multiset delta:
        // additions/removals made after the snapshot are replayed over "before".
        // This preserves external deletions instead of resurrecting stale values.
        type UnkeyedArrayBucket = {
            value: unknown;
            afterCount: number;
            currentCount: number;
            currentSeenCount: number;
        };
        const buckets: UnkeyedArrayBucket[] = [];
        const primitiveBuckets = new Map<unknown, UnkeyedArrayBucket>();
        const objectBuckets: UnkeyedArrayBucket[] = [];
        const findBucket = (value: unknown): UnkeyedArrayBucket | undefined => {
            if (value === null || (typeof value !== "object" && typeof value !== "function")) {
                return primitiveBuckets.get(value);
            }
            return objectBuckets.find(bucket => catalogValuesEqual(bucket.value, value));
        };
        const addBucket = (value: unknown): UnkeyedArrayBucket => {
            const bucket: UnkeyedArrayBucket = {
                value, afterCount: 0, currentCount: 0, currentSeenCount: 0
            };
            buckets.push(bucket);
            if (value === null || (typeof value !== "object" && typeof value !== "function")) {
                primitiveBuckets.set(value, bucket);
            } else {
                objectBuckets.push(bucket);
            }
            return bucket;
        };
        for (const item of after) {
            const bucket = findBucket(item) ?? addBucket(item);
            bucket.afterCount++;
        }
        for (const item of current) {
            const bucket = findBucket(item) ?? addBucket(item);
            bucket.currentCount++;
        }
        const restored = cloneCatalogValue(before);
        for (const bucket of buckets) {
            const externallyRemoved = Math.max(0, bucket.afterCount - bucket.currentCount);
            for (let count = 0; count < externallyRemoved; count++) {
                const index = restored.findIndex(item => catalogValuesEqual(item, bucket.value));
                if (index >= 0) restored.splice(index, 1);
            }
        }
        // Keep external additions/replacements; entries already represented by
        // the after-snapshot are not copied again.
        for (const item of current) {
            const bucket = findBucket(item)!;
            const occurrence = bucket.currentSeenCount++;
            if (occurrence >= bucket.afterCount) restored.push(cloneCatalogValue(item));
        }
        return restored;
    }
    if (before && after && current && typeof before === "object" && typeof after === "object" &&
        typeof current === "object" && !Array.isArray(before) && !Array.isArray(after) && !Array.isArray(current)) {
        const result = cloneCatalogValue(before) as Record<PropertyKey, unknown>;
        const keys = new Set([...Reflect.ownKeys(before), ...Reflect.ownKeys(after), ...Reflect.ownKeys(current)]);
        for (const key of keys) {
            const beforeHas = Object.prototype.hasOwnProperty.call(before, key);
            const afterHas = Object.prototype.hasOwnProperty.call(after, key);
            const currentHas = Object.prototype.hasOwnProperty.call(current, key);
            const b = (before as Record<PropertyKey, unknown>)[key];
            const a = (after as Record<PropertyKey, unknown>)[key];
            const v = (current as Record<PropertyKey, unknown>)[key];

            if (afterHas && currentHas) {
                if (beforeHas && !catalogValuesEqual(a, b)) {
                    result[key] = mergeCatalogRollbackValue(b, a, v);
                } else if (!beforeHas && !catalogValuesEqual(v, a)) {
                    result[key] = cloneCatalogValue(v);
                } else if (beforeHas) {
                    result[key] = cloneCatalogValue(v);
                }
                // An unchanged addition made by our failed mutation is absent
                // from the before snapshot and is therefore not copied.
            } else if (afterHas && !currentHas) {
                // A later writer's deletion wins; never resurrect a stale value.
                Reflect.deleteProperty(result, key);
            } else if (!afterHas && currentHas) {
                // Preserve a value independently added after our deletion.
                result[key] = cloneCatalogValue(v);
            } else if (beforeHas) {
                // Our mutation deleted this property and no later writer
                // recreated it, so restore the pre-mutation value.
                result[key] = cloneCatalogValue(b);
            } else {
                Reflect.deleteProperty(result, key);
            }
        }
        return result;
    }
    return cloneCatalogValue(current);
}

export async function persistCatalogMutation<T extends CatalogThemeLike>(
    state: PaletteCatalogState<T>,
    mutate: () => void,
    save: () => Promise<void>,
    onError?: (error: unknown) => void
): Promise<boolean> {
    const previous = catalogMutationQueues.get(state) ?? Promise.resolve();
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const queued = previous.then(() => gate);
    catalogMutationQueues.set(state, queued);
    let snapshot: typeof state | undefined;
    let afterMutation: typeof state | undefined;
    try {
        await previous;
        snapshot = cloneCatalogValue(state);
        mutate();
        afterMutation = cloneCatalogValue(state);
        await save();
        return true;
    } catch (error) {
        if (snapshot && !afterMutation) {
            // mutate() can throw after partially changing the settings object.
            // Capture that partial state so the same three-way rollback logic
            // can undo it without leaving new top-level or nested properties.
            try { afterMutation = cloneCatalogValue(state); } catch { /* use exact snapshot fallback below */ }
        }
        if (snapshot && afterMutation) {
            const restored = mergeCatalogRollbackValue(snapshot, afterMutation, state) as typeof state;
            const target = state as unknown as Record<PropertyKey, unknown>;
            const source = restored as unknown as Record<PropertyKey, unknown>;
            for (const key of Reflect.ownKeys(target)) {
                if (!Object.prototype.hasOwnProperty.call(source, key)) Reflect.deleteProperty(target, key);
            }
            for (const key of Reflect.ownKeys(source)) {
                target[key] = cloneCatalogValue(source[key]);
            }
        } else if (snapshot) {
            const target = state as unknown as Record<PropertyKey, unknown>;
            const source = snapshot as unknown as Record<PropertyKey, unknown>;
            for (const key of Reflect.ownKeys(target)) {
                if (!Object.prototype.hasOwnProperty.call(source, key)) Reflect.deleteProperty(target, key);
            }
            for (const key of Reflect.ownKeys(source)) target[key] = cloneCatalogValue(source[key]);
        }
        try { onError?.(error); } catch { /* Preserve the original persistence failure. */ }
        return false;
    } finally {
        release();
        if (catalogMutationQueues.get(state) === queued) catalogMutationQueues.delete(state);
    }
}

/** Return false when a stored composition is present but is not understood by this version. */
export function canReplaceExistingBackgroundComposition(frontmatter: Record<string, unknown>): boolean {
    if (!Object.prototype.hasOwnProperty.call(frontmatter, "vibgyor-background")) return true;
    return normalizeBackgroundComposition(frontmatter["vibgyor-background"]) !== undefined;
}

/** Wrap frontmatter mutations so rejected Obsidian writes are observable and testable. */
export async function runFrontmatterMutation<T>(
    process: (mutate: (frontmatter: Record<string, unknown>) => void) => Promise<T>,
    mutate: (frontmatter: Record<string, unknown>) => void
): Promise<{ok: true; value: T} | {ok: false; error: unknown}> {
    try {
        return {ok: true, value: await process(mutate)};
    } catch (error) {
        return {ok: false, error};
    }
}

/** Create a background record without legacy palette colors or placeholder values. */
export interface BackgroundCatalogEntry extends CatalogThemeLike {
    pageColor: string;
    pagePattern?: string;
    isBackgroundOnly: true;
}

export function createBackgroundCatalogEntry(
    id: string,
    name: string,
    category: string,
    pageColor: string,
    pagePattern?: string,
    backgroundComposition?: unknown
): BackgroundCatalogEntry {
    return {
        id,
        name,
        category,
        pageColor,
        ...(pagePattern ? {pagePattern} : {}),
        ...(backgroundComposition ? {backgroundComposition} : {}),
        isBackgroundOnly: true
    };
}

/** Normalize persisted catalog settings while preserving legacy custom themes and tombstones. */
export interface CatalogNormalizationIssue {
    code: "invalid-record" | "invalid-color" | "invalid-composition" | "duplicate-id";
    collection: "themes" | "archivedThemes";
    id: string;
    field?: string;
    replacementId?: string;
}

/** Normalize persisted catalog settings without silently overwriting duplicate records. */
export function normalizePaletteCatalogSettings<T extends CatalogThemeLike>(
    loaded: Partial<PaletteCatalogState<T>> | null | undefined,
    defaults: PaletteCatalogState<T>,
    onIssue?: (issue: CatalogNormalizationIssue) => void
): PaletteCatalogState<T> {
    const report = (issue: CatalogNormalizationIssue): void => {
        try { onIssue?.(issue); } catch { /* Diagnostics must not interrupt settings loading. */ }
    };
    const uniqueStrings = (values: unknown): string[] =>
        Array.isArray(values) ? [...new Set(values.filter((value): value is string => typeof value === "string" && value.length > 0))] : [];
    const removedThemeIds = uniqueStrings(loaded?.removedThemeIds);
    const removedCategoryIds = uniqueStrings(loaded?.removedCategoryIds).flatMap(id =>
        id === "builtin-280"
            ? ["builtin-280-vel", "builtin-280-sil", "builtin-280-blo", "builtin-280-opu"]
            : [id]
    );
    const isValidTheme = (value: unknown): value is T => {
        if (!value || typeof value !== "object" || Array.isArray(value)) return false;
        const candidate = value as T;
        return typeof candidate.id === "string" && candidate.id.trim().length > 0 &&
            typeof candidate.name === "string" && candidate.name.trim().length > 0 &&
            typeof candidate.category === "string" && candidate.category.trim().length > 0;
    };
    const normalizeLoadedTheme = (theme: T, collection: "themes" | "archivedThemes"): T => {
        const safe = cloneCatalogValue(theme);
        const record = safe as unknown as Record<string, unknown>;
        const colorFields = ["pageColor", "linkColor", "accentColor", "penColor", "patternColor", "gridColor"];
        for (const field of colorFields) {
            const value = record[field];
            if (value === undefined) continue;
            const normalized = normalizeHexColor(value);
            if (normalized) {
                record[field] = normalized;
            } else {
                report({code: "invalid-color", collection, id: theme.id, field});
                delete record[field];
                if (field === "pageColor") record[field] = "#ffffff";
            }
        }
        if (record.backgroundComposition !== undefined &&
            !normalizeBackgroundComposition(record.backgroundComposition)) {
            report({code: "invalid-composition", collection, id: theme.id, field: "backgroundComposition"});
            // Quarantine the untrusted payload instead of passing it to the renderer
            // or silently discarding user data during the next settings save.
            if (record.invalidBackgroundComposition === undefined) {
                record.invalidBackgroundComposition = cloneCatalogValue(record.backgroundComposition);
            }
            delete record.backgroundComposition;
        }
        if (record.pagePattern !== undefined && typeof record.pagePattern !== "string") {
            report({code: "invalid-record", collection, id: theme.id, field: "pagePattern"});
            delete record.pagePattern;
        }
        if (record.patternScale !== undefined &&
            (typeof record.patternScale !== "number" || !Number.isFinite(record.patternScale))) {
            report({code: "invalid-record", collection, id: theme.id, field: "patternScale"});
            delete record.patternScale;
        }

        if (!isBackgroundCatalogEntry(safe)) return safe;
        // Historical 280 exports carried placeholder text colors. They are not
        // used by background-only records and are deliberately removed.
        delete record.linkColor;
        delete record.accentColor;
        delete record.penColor;
        const prefix = theme.id.slice(0, 3).toLowerCase();
        if (record.category === "builtin-280") {
            record.category = ["vel", "sil", "blo", "opu"].includes(prefix)
                ? "builtin-280-" + prefix
                : "custom";
        }
        return safe;
    };

    const loadedThemes: T[] = [];
    if (Array.isArray(loaded?.themes)) {
        loaded.themes.forEach(theme => {
            if (isValidTheme(theme)) loadedThemes.push(normalizeLoadedTheme(theme, "themes"));
            else report({code: "invalid-record", collection: "themes", id: "unknown"});
        });
    }
    // Tombstones belong to the background catalog only. Never let them hide or
    // delete legacy full themes that happen to share an ID/category.
    const backgroundCatalogEntries = [...loadedThemes, ...defaults.themes].filter(isBackgroundCatalogEntry);
    const backgroundThemeIds = new Set(backgroundCatalogEntries.map(theme => theme.id));
    const backgroundCategoryIds = new Set(backgroundCatalogEntries.map(theme => theme.category));
    const shouldKeepTheme = (theme: T): boolean => {
        if (isBackgroundCatalogEntry(theme)) {
            return !removedThemeIds.includes(theme.id) && !removedCategoryIds.includes(theme.category);
        }
        // A tombstone is ambiguous when the same ID/category also belongs to a
        // background entry. Preserve the legacy record; otherwise retain the
        // historical explicit legacy deletion behavior.
        const hasLegacyIdTombstone = removedThemeIds.includes(theme.id) && !backgroundThemeIds.has(theme.id);
        const hasLegacyCategoryTombstone = removedCategoryIds.includes(theme.category) &&
            !backgroundCategoryIds.has(theme.category);
        return !hasLegacyIdTombstone && !hasLegacyCategoryTombstone;
    };
    const customThemes = loadedThemes.filter(theme => !theme.isPreset && shouldKeepTheme(theme));
    const normalizedDefaultThemes = defaults.themes
        .map(theme => normalizeLoadedTheme(theme, "themes"))
        .filter(shouldKeepTheme);
    const combinedThemes = [
        ...normalizedDefaultThemes,
        ...customThemes
    ];
    const themes: T[] = [];
    const assignedLegacyIds = new Map<number, string>();
    const usedLegacyThemeIds = new Set<string>();
    // Allocate every legacy ID first so background-only records can never take
    // either an original or a generated legacy ID needed by a note reference.
    combinedThemes.forEach((theme, index) => {
        if (isBackgroundCatalogEntry(theme)) return;
        const originalId = theme.id;
        let candidateId = originalId;
        let suffix = 2;
        while (usedLegacyThemeIds.has(candidateId)) candidateId = originalId + "-duplicate-" + suffix++;
        usedLegacyThemeIds.add(candidateId);
        assignedLegacyIds.set(index, candidateId);
    });
    const usedBackgroundThemeIds = new Set<string>();
    combinedThemes.forEach((theme, index) => {
        const originalId = theme.id;
        let candidate = theme;
        if (isBackgroundCatalogEntry(theme)) {
            let suffix = 2;
            while (usedLegacyThemeIds.has(candidate.id) || usedBackgroundThemeIds.has(candidate.id)) {
                candidate = cloneCatalogValue(theme);
                candidate.id = originalId + "-duplicate-" + suffix++;
            }
            usedBackgroundThemeIds.add(candidate.id);
        } else {
            const assignedId = assignedLegacyIds.get(index)!;
            if (assignedId !== originalId) {
                candidate = cloneCatalogValue(theme);
                candidate.id = assignedId;
            }
        }
        if (candidate.id !== originalId) {
            report({code: "duplicate-id", collection: "themes", id: originalId, replacementId: candidate.id});
        }
        themes.push(candidate);
    });

    const categoryMap = new Map<string, {id: string; name: string}>();
    const addCategory = (category: unknown) => {
        if (!category || typeof category !== "object") return;
        const candidate = category as {id?: unknown; name?: unknown};
        if (typeof candidate.id !== "string" || !candidate.id ||
            typeof candidate.name !== "string" || !candidate.name) return;
        if (candidate.id === "builtin-280") return;
        if (removedCategoryIds.includes(candidate.id) &&
            !themes.some(theme => !isBackgroundCatalogEntry(theme) && theme.category === candidate.id)) return;
        categoryMap.set(candidate.id, {id: candidate.id, name: candidate.name});
    };
    defaults.themeCategories.forEach(addCategory);
    (Array.isArray(loaded?.themeCategories) ? loaded.themeCategories : []).forEach(addCategory);
    themes.forEach(theme => {
        if (!categoryMap.has(theme.category) &&
            (!removedCategoryIds.includes(theme.category) || !isBackgroundCatalogEntry(theme))) {
            categoryMap.set(theme.category, {id: theme.category, name: theme.category});
        }
    });

    const archivedThemes: T[] = [];
    // Background-only IDs are not note theme IDs. They must not force an
    // archived legacy theme to be renamed, or existing theme-id references break.
    const usedArchivedIds = new Set<string>(
        themes.filter(theme => !isBackgroundCatalogEntry(theme)).map(theme => theme.id)
    );
    if (Array.isArray(loaded?.archivedThemes)) {
        loaded.archivedThemes.forEach(theme => {
            if (!isValidTheme(theme)) {
                report({code: "invalid-record", collection: "archivedThemes", id: "unknown"});
                return;
            }
            const normalized = normalizeLoadedTheme(theme, "archivedThemes");
            let candidate = normalized;
            const originalId = normalized.id;
            let suffix = 2;
            while (usedArchivedIds.has(candidate.id)) {
                candidate = cloneCatalogValue(normalized);
                candidate.id = originalId + "-duplicate-" + suffix++;
            }
            if (candidate.id !== originalId) {
                report({code: "duplicate-id", collection: "archivedThemes", id: originalId, replacementId: candidate.id});
            }
            usedArchivedIds.add(candidate.id);
            archivedThemes.push(candidate);
        });
    }

    return {
        themes,
        archivedThemes,
        themeCategories: [...categoryMap.values()],
        removedThemeIds,
        removedCategoryIds
    };
}

/** Accept only CSS-safe short or full hexadecimal color tokens. */
export function normalizeHexColor(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    const color = value.trim();
    return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color) ? color : undefined;
}

/** Pick a stable, readable pattern ink from the note background alone. */
export function getPatternInkColor(background: string): string {
    const normalized = normalizeHexColor(background);
    if (!normalized) return "#000000";
    const raw = normalized.slice(1);
    const hex = raw.length === 3 ? [...raw].map(char => char + char).join("") : raw;
    const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    const linear = channels.map(channel =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
    const [red = 0, green = 0, blue = 0] = linear;
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    const blackContrast = (luminance + 0.05) / 0.05;
    const whiteContrast = 1.05 / (luminance + 0.05);
    return blackContrast >= whiteContrast ? "#000000" : "#ffffff";
}

/** Write only the background contract while preserving every unrelated frontmatter property. */
export async function writeBackgroundToNote(
    write: (mutate: (frontmatter: Record<string, unknown>) => void) => Promise<void>,
    pageColor: string,
    pagePattern?: string,
    backgroundComposition?: unknown
): Promise<void> {
    const normalizedPageColor = normalizeHexColor(pageColor);
    if (!normalizedPageColor) {
        throw new Error("Invalid background color.");
    }
    if (pagePattern !== undefined && !isBackgroundPatternId(pagePattern)) throw new Error("Invalid background pattern.");
    const normalizedComposition = backgroundComposition === undefined ? undefined : normalizeBackgroundComposition(backgroundComposition);
    if (backgroundComposition !== undefined && !normalizedComposition) throw new Error("Invalid background composition.");
    await write(frontmatter => {
        const hasExistingComposition = Object.prototype.hasOwnProperty.call(frontmatter, "vibgyor-background");
        if (hasExistingComposition && !normalizeBackgroundComposition(frontmatter["vibgyor-background"])) {
            throw new Error("Unknown or damaged background composition was preserved. Resolve or migrate it before replacing this background.");
        }
        frontmatter["page-color"] = normalizedPageColor;
        frontmatter["vibgyor-background-only"] = true;
        if (normalizedComposition !== undefined) {
            frontmatter["vibgyor-background"] = normalizedComposition;
            delete frontmatter["page-pattern"];
        } else {
            delete frontmatter["vibgyor-background"];
            if (pagePattern) frontmatter["page-pattern"] = pagePattern;
            else delete frontmatter["page-pattern"];
        }
    });
}

/** Remove a category from the visible catalog while retaining legacy definitions for existing notes. */
export function removeCategoryFromCatalog<T extends CatalogThemeLike>(
    state: PaletteCatalogState<T>,
    categoryId: string
): number {
    const removedBackgrounds = state.themes.filter(theme =>
        theme.category === categoryId && isBackgroundCatalogEntry(theme)
    );
    // A background category may share an ID with a legacy theme category.
    // Remove only background records; keep every legacy theme editable.
    state.themes = state.themes.filter(theme =>
        theme.category !== categoryId || !isBackgroundCatalogEntry(theme)
    );
    const remainingLegacyIds = new Set(state.themes
        .filter(theme => !isBackgroundCatalogEntry(theme))
        .map(theme => theme.id));
    state.removedThemeIds = [...new Set([
        ...state.removedThemeIds,
        ...removedBackgrounds
            .map(theme => theme.id)
            .filter(id => !remainingLegacyIds.has(id))
    ])];
    const hasLegacyThemes = state.themes.some(theme =>
        !isBackgroundCatalogEntry(theme) && theme.category === categoryId
    );
    if (!hasLegacyThemes) {
        state.themeCategories = state.themeCategories.filter(category => category.id !== categoryId);
        state.removedCategoryIds = [...new Set([...state.removedCategoryIds, categoryId])];
    }
    return removedBackgrounds.length;
}

/** Remove one catalog entry, archiving its definition only when legacy notes may still reference it. */
export function removeThemeFromCatalog<T extends CatalogThemeLike>(
    state: PaletteCatalogState<T>,
    themeId: string
): boolean {
    const theme = state.themes.find(item => item.id === themeId);
    if (!theme) return false;
    if (!isBackgroundCatalogEntry(theme)) return false;
    // A background record can share an ID with a legacy full theme. Remove
    // only background entries and do not persist an ambiguous ID tombstone.
    state.themes = state.themes.filter(item =>
        item.id !== themeId || !isBackgroundCatalogEntry(item)
    );
    const legacyCollisionRemains = state.themes.some(item =>
        item.id === themeId && !isBackgroundCatalogEntry(item)
    );
    if (!legacyCollisionRemains) {
        state.removedThemeIds = [...new Set([...state.removedThemeIds, themeId])];
    }
    return true;
}

/** Resolve a note's legacy theme reference from the visible catalog or its hidden archive. */
export function findThemeForNote<T extends CatalogThemeLike>(
    themes: T[],
    archivedThemes: T[],
    themeId?: string,
    themeName?: string
): T | undefined {
    const candidates = [...themes, ...archivedThemes].filter(theme => !isBackgroundCatalogEntry(theme));
    // A persisted ID is the stable reference. Never silently apply a different
    // theme merely because a stale ID happens to have another theme's name.
    if (themeId && themeId !== "custom") {
        return candidates.find(theme => theme.id === themeId);
    }
    if (themeName && themeName !== "Custom Colors") {
        return candidates.find(theme => theme.name === themeName);
    }
    return undefined;
}
