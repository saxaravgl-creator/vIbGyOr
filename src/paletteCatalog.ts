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
        theme.linkColor?.toLowerCase() === "#315f9b" &&
        theme.accentColor?.toLowerCase() === "#b46a35" &&
        theme.penColor?.toLowerCase() === "#292b30";
}

/** Filter unsafe settings keys and normalize fields used by runtime array operations. */
export function sanitizeLoadedSettingsData(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const blockedKeys = new Set(["__proto__", "constructor", "prototype"]);
    const sanitized: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const [key, entry] of Object.entries(value)) {
        if (!blockedKeys.has(key) && key !== "noteCssBridgeEnabled") sanitized[key] = entry;
    }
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
    await previous;

    const clone = <V>(value: V): V => value && typeof value === "object"
        ? JSON.parse(JSON.stringify(value)) as V
        : value;
    const cloneArray = <V>(values: V[]): V[] => values.map(clone);
    const snapshot = {
        themes: cloneArray(state.themes), archivedThemes: cloneArray(state.archivedThemes),
        themeCategories: cloneArray(state.themeCategories), removedThemeIds: [...state.removedThemeIds],
        removedCategoryIds: [...state.removedCategoryIds]
    };
    let afterMutation: typeof snapshot | undefined;
    try {
        try {
            mutate();
        } finally {
            // Capture the mutation result deeply so in-place edits can be distinguished
            // from writes made by another settings path while save() was pending.
            afterMutation = {
                themes: cloneArray(state.themes), archivedThemes: cloneArray(state.archivedThemes),
                themeCategories: cloneArray(state.themeCategories), removedThemeIds: [...state.removedThemeIds],
                removedCategoryIds: [...state.removedCategoryIds]
            };
        }
        await save();
        return true;
    } catch (error) {
        const keyOf = <V>(item: V): string => {
            if (item && typeof item === "object" && "id" in item &&
                typeof (item as {id?: unknown}).id === "string") {
                return "id:" + (item as {id: string}).id;
            }
            return "value:" + String(item);
        };
        const same = (left: unknown, right: unknown): boolean => JSON.stringify(left) === JSON.stringify(right);
        const mergeRollback = <V>(before: V[], after: V[], current: V[]): V[] => {
            const beforeByKey = new Map(before.map(item => [keyOf(item), item]));
            const afterByKey = new Map(after.map(item => [keyOf(item), item]));
            const currentByKey = new Map(current.map(item => [keyOf(item), item]));
            // Restore items removed by the failed mutation.
            for (const [key, item] of beforeByKey) {
                if (!afterByKey.has(key) && !currentByKey.has(key)) currentByKey.set(key, clone(item));
                // Restore in-place edits only when no later writer changed that item.
                if (afterByKey.has(key) && currentByKey.has(key) &&
                    same(currentByKey.get(key), afterByKey.get(key)) &&
                    !same(item, afterByKey.get(key))) currentByKey.set(key, clone(item));
            }
            // Remove additions from the failed mutation, but preserve later edits to them.
            for (const [key, item] of afterByKey) {
                if (!beforeByKey.has(key) && currentByKey.has(key) && same(currentByKey.get(key), item)) {
                    currentByKey.delete(key);
                }
            }
            return [...currentByKey.values()];
        };
        const after = afterMutation ?? snapshot;
        state.themes = mergeRollback(snapshot.themes, after.themes, state.themes);
        state.archivedThemes = mergeRollback(snapshot.archivedThemes, after.archivedThemes, state.archivedThemes);
        state.themeCategories = mergeRollback(snapshot.themeCategories, after.themeCategories, state.themeCategories);
        state.removedThemeIds = mergeRollback(snapshot.removedThemeIds, after.removedThemeIds, state.removedThemeIds);
        state.removedCategoryIds = mergeRollback(snapshot.removedCategoryIds, after.removedCategoryIds, state.removedCategoryIds);
        try {
            onError?.(error);
        } catch {
            // Error reporting must not turn a handled persistence failure into an unhandled rejection.
        }
        return false;
    } finally {
        release();
        if (catalogMutationQueues.get(state) === queued) {
            catalogMutationQueues.delete(state);
        }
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
    const isValidTheme = (value: unknown): value is T =>
        !!value && typeof value === "object" &&
        typeof (value as T).id === "string" && !!(value as T).id &&
        typeof (value as T).name === "string" &&
        typeof (value as T).category === "string";
    const normalizeLoadedTheme = (theme: T): T => {
        if (!isBackgroundCatalogEntry(theme)) return theme;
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
            if (theme && typeof theme.id === "string" && theme.id &&
                typeof theme.name === "string" && typeof theme.category === "string") {
                archivedById.set(theme.id, theme);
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
