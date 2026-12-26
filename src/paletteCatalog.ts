export interface CatalogThemeLike {
    id: string;
    name: string;
    category: string;
    isBackgroundOnly?: boolean;
    linkColor?: string;
    accentColor?: string;
    penColor?: string;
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

/** Persist a catalog mutation atomically from the UI's perspective. */
export async function persistCatalogMutation<T extends CatalogThemeLike>(
    state: PaletteCatalogState<T>,
    mutate: () => void,
    save: () => Promise<void>,
    onError?: (error: unknown) => void
): Promise<boolean> {
    const snapshot = {
        themes: [...state.themes],
        archivedThemes: [...state.archivedThemes],
        themeCategories: [...state.themeCategories],
        removedThemeIds: [...state.removedThemeIds],
        removedCategoryIds: [...state.removedCategoryIds]
    };
    try {
        mutate();
        await save();
        return true;
    } catch (error) {
        onError?.(error);
        state.themes = snapshot.themes;
        state.archivedThemes = snapshot.archivedThemes;
        state.themeCategories = snapshot.themeCategories;
        state.removedThemeIds = snapshot.removedThemeIds;
        state.removedCategoryIds = snapshot.removedCategoryIds;
        return false;
    }
}

/** Write only the background contract while preserving every unrelated frontmatter property. */
export async function writeBackgroundToNote(
    write: (mutate: (frontmatter: Record<string, unknown>) => void) => Promise<void>,
    pageColor: string
): Promise<void> {
    if (!/^#(?:[\\da-f]{3}|[\\da-f]{6})$/i.test(pageColor)) {
        throw new Error("Invalid background color.");
    }
    await write(frontmatter => {
        frontmatter["page-color"] = pageColor;
        frontmatter["vibgyor-background-only"] = true;
    });
}

/** Remove a category from the visible catalog while retaining legacy definitions for existing notes. */
export function removeCategoryFromCatalog<T extends CatalogThemeLike>(
    state: PaletteCatalogState<T>,
    categoryId: string
): number {
    const removedThemes = state.themes.filter(theme => theme.category === categoryId);
    const archivedIds = new Set(state.archivedThemes.map(theme => theme.id));
    state.archivedThemes = [
        ...state.archivedThemes,
        ...removedThemes.filter(theme => !isBackgroundCatalogEntry(theme) && !archivedIds.has(theme.id))
    ];
    state.themes = state.themes.filter(theme => theme.category !== categoryId);
    state.removedThemeIds = [...new Set([...state.removedThemeIds, ...removedThemes.map(theme => theme.id)])];
    state.themeCategories = state.themeCategories.filter(category => category.id !== categoryId);
    state.removedCategoryIds = [...new Set([...state.removedCategoryIds, categoryId])];
    return removedThemes.length;
}

/** Remove one catalog entry, archiving its definition only when legacy notes may still reference it. */
export function removeThemeFromCatalog<T extends CatalogThemeLike>(
    state: PaletteCatalogState<T>,
    themeId: string
): boolean {
    const theme = state.themes.find(item => item.id === themeId);
    if (!theme) return false;
    if (!isBackgroundCatalogEntry(theme) && !state.archivedThemes.some(item => item.id === theme.id)) {
        state.archivedThemes = [...state.archivedThemes, theme];
    }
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
