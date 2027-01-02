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
    const source = value as object;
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
        const beforeArray = before as unknown[];
        const afterArray = after as unknown[];
        const currentArray = current as unknown[];
        const getId = (value: unknown): string | undefined =>
            value && typeof value === "object" && !Array.isArray(value) &&
            typeof (value as {id?: unknown}).id === "string" ? (value as {id: string}).id : undefined;
        const allHaveIds = [...beforeArray, ...afterArray, ...currentArray].every(item => getId(item) !== undefined);
        if (allHaveIds) {
            const afterById = new Map(afterArray.map(item => [getId(item)!, item]));
            const currentById = new Map(currentArray.map(item => [getId(item)!, item]));
            const restored = beforeArray.map(item => {
                const id = getId(item)!;
                return afterById.has(id) && currentById.has(id)
                    ? mergeCatalogRollbackValue(item, afterById.get(id), currentById.get(id))
                    : cloneCatalogValue(item);
            });
            return [...restored, ...cloneCatalogValue(currentArray.filter(item => !afterById.has(getId(item)!)))];
        }
        const remaining: unknown[] = [...currentArray];
        for (const item of afterArray) {
            const match = remaining.findIndex(candidate => catalogValuesEqual(candidate, item));
            if (match >= 0) remaining.splice(match, 1);
        }
        return [...cloneCatalogValue(beforeArray), ...cloneCatalogValue(remaining)];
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
                if (beforeHas && !catalogValuesEqual(a, b)) result[key] = mergeCatalogRollbackValue(b, a, v);
                else if (beforeHas || !catalogValuesEqual(v, a)) result[key] = cloneCatalogValue(v);
            } else if (afterHas && !currentHas) {
                if (beforeHas) result[key] = cloneCatalogValue(b);
            } else if (!afterHas && currentHas) {
                result[key] = cloneCatalogValue(v);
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
        if (snapshot && afterMutation) {
            for (const key of Reflect.ownKeys(snapshot)) {
                if (Object.prototype.hasOwnProperty.call(afterMutation, key) &&
                    Object.prototype.hasOwnProperty.call(state, key)) {
                    const b = (snapshot as unknown as Record<PropertyKey, unknown>)[key];
                    const a = (afterMutation as unknown as Record<PropertyKey, unknown>)[key];
                    const v = (state as unknown as Record<PropertyKey, unknown>)[key];
                    (state as unknown as Record<PropertyKey, unknown>)[key] = mergeCatalogRollbackValue(b, a, v);
                } else if (Object.prototype.hasOwnProperty.call(snapshot, key) &&
                    !Object.prototype.hasOwnProperty.call(afterMutation, key) &&
                    !Object.prototype.hasOwnProperty.call(state, key)) {
                    (state as unknown as Record<PropertyKey, unknown>)[key] =
                        cloneCatalogValue((snapshot as unknown as Record<PropertyKey, unknown>)[key]);
                }
            }
            for (const key of Reflect.ownKeys(afterMutation)) {
                if (!Object.prototype.hasOwnProperty.call(snapshot, key) &&
                    Object.prototype.hasOwnProperty.call(state, key) &&
                    catalogValuesEqual((state as unknown as Record<PropertyKey, unknown>)[key],
                        (afterMutation as unknown as Record<PropertyKey, unknown>)[key])) Reflect.deleteProperty(state, key);
            }
        } else if (snapshot) Object.assign(state, cloneCatalogValue(snapshot));
        try { onError?.(error); } catch { /* Preserve the original persistence failure. */ }
        return false;
    } finally {
        release();
        if (catalogMutationQueues.get(state) === queued) catalogMutationQueues.delete(state);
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
export function normalizePaletteCatalogSettings<T extends CatalogThemeLike>(
    loaded: Partial<PaletteCatalogState<T>> | null | undefined,
    defaults: PaletteCatalogState<T>
): PaletteCatalogState<T> {
    const uniqueStrings = (values: unknown): string[] =>
        Array.isArray(values) ? [...new Set(values.filter((value): value is string => typeof value === "string" && value.length > 0))] : [];
    const removedThemeIds = uniqueStrings(loaded?.removedThemeIds);
    const removedCategoryIds = uniqueStrings(loaded?.removedCategoryIds).flatMap(id =>
        id === "builtin-280"
            ? ["builtin-280-vel", "builtin-280-sil", "builtin-280-blo", "builtin-280-opu"]
            : [id]
    );
    const isValidTheme = (value: unknown): value is T => {
        if (!value || typeof value !== "object") return false;
        const candidate = value as T;
        if (typeof candidate.id !== "string" || !candidate.id ||
            typeof candidate.name !== "string" || typeof candidate.category !== "string") return false;
        if (candidate.pageColor !== undefined && typeof candidate.pageColor !== "string") return false;
        for (const key of ["linkColor", "accentColor", "penColor", "patternColor", "gridColor"] as const) {
            const field = (candidate as Record<string, unknown>)[key];
            if (field !== undefined && typeof field !== "string") return false;
        }
        return true;
    };
    const isValidArchivedTheme = (value: unknown): value is T => {
        if (!value || typeof value !== "object") return false;
        const candidate = value as T;
        return typeof candidate.id === "string" && !!candidate.id &&
            typeof candidate.name === "string" && typeof candidate.category === "string" &&
            (candidate.pageColor === undefined || typeof candidate.pageColor === "string");
    };
    const normalizeLoadedTheme = (theme: T): T => {
        if (!isBackgroundCatalogEntry(theme)) {
            const safe = {...theme};
            if (typeof safe.linkColor !== "string") delete safe.linkColor;
            if (typeof safe.accentColor !== "string") delete safe.accentColor;
            if (typeof safe.penColor !== "string") delete safe.penColor;
            return safe;
        }
        const {linkColor: _linkColor, accentColor: _accentColor, penColor: _penColor, ...background} =
            theme as T & {linkColor?: string; accentColor?: string; penColor?: string};
        const prefix = theme.id.slice(0, 3).toLowerCase();
        const category = theme.category === "builtin-280"
            ? (["vel", "sil", "blo", "opu"].includes(prefix) ? "builtin-280-" + prefix : "custom")
            : theme.category;
        return {...background, category} as T;
    };
    const loadedThemes = (Array.isArray(loaded?.themes) ? loaded.themes.filter(isValidTheme) : [])
        .map(normalizeLoadedTheme);
    // Tombstones belong to the background catalog only. Never let them hide or
    // delete legacy full themes that happen to share an ID/category.
    const shouldKeepTheme = (theme: T): boolean => {
        if (isBackgroundCatalogEntry(theme)) {
            return !removedThemeIds.includes(theme.id) && !removedCategoryIds.includes(theme.category);
        }
        // An explicit per-theme tombstone always wins. Category tombstones never
        // resurrect a legacy theme that was individually removed.
        return !removedThemeIds.includes(theme.id);
    };
    const customThemes = loadedThemes.filter(theme => !theme.isPreset && shouldKeepTheme(theme));
    const combinedThemes = [
        ...defaults.themes.filter(shouldKeepTheme),
        ...customThemes
    ];
    const themes = [...new Map(combinedThemes.map(theme => [theme.id, theme])).values()];

    const categoryMap = new Map<string, {id: string; name: string}>();
    const addCategory = (category: unknown) => {
        if (!category || typeof category !== "object") return;
        const candidate = category as {id?: unknown; name?: unknown};
        if (typeof candidate.id !== "string" || !candidate.id ||
            typeof candidate.name !== "string" || !candidate.name) return;
        // Remove the retired combined classic category from persisted pre-split settings.
        if (candidate.id === "builtin-280") return;
        // Keep categories referenced by legacy themes even if the background
        // catalog has a tombstone for a category with the same ID.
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

    const archivedById = new Map<string, T>();
    if (Array.isArray(loaded?.archivedThemes)) {
        loaded.archivedThemes.forEach(theme => {
            if (isValidArchivedTheme(theme)) {
                archivedById.set(theme.id, normalizeLoadedTheme(theme));
            }
        });
    }
    const archivedThemes = [...archivedById.values()];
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
    state.removedThemeIds = [...new Set([
        ...state.removedThemeIds,
        ...removedBackgrounds.map(theme => theme.id)
    ])];
    if (!state.themes.some(theme => !isBackgroundCatalogEntry(theme) && theme.category === categoryId)) {
        state.themeCategories = state.themeCategories.filter(category => category.id !== categoryId);
    }
    state.removedCategoryIds = [...new Set([...state.removedCategoryIds, categoryId])];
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
    state.themes = state.themes.filter(item => item.id !== themeId);
    state.removedThemeIds = [...new Set([...state.removedThemeIds, themeId])];
    return true;
}

/** Resolve a note's legacy theme reference from the visible catalog or its hidden archive. */
export function findThemeForNote<T extends CatalogThemeLike>(
    themes: T[],
    archivedThemes: T[],
    themeId?: string,
    themeName?: string
): T | undefined {
    return [...themes, ...archivedThemes].find(theme =>
        !isBackgroundCatalogEntry(theme) && (
            (!!themeId && themeId !== "custom" && theme.id === themeId) ||
            (!!themeName && themeName !== "Custom Colors" && theme.name === themeName)
        )
    );
}
