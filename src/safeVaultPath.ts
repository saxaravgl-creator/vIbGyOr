/**
 * Normalize a user-entered note path and enforce a vault-relative, cross-platform
 * policy before passing it to Obsidian's Vault API.
 *
 * The supplied normalizePath function is Obsidian's own path normalizer. Decoding
 * is used only for validation so encoded and double-encoded traversal cannot hide.
 */
export function normalizeNewNotePath(
    value: string,
    normalizePath: (path: string) => string
): string | undefined {
    if (typeof value !== "string" || typeof normalizePath !== "function") return undefined;

    let decoded = value.trim();
    if (!decoded || decoded.length > 4096) return undefined;

    // Decode repeatedly so %2e%2e, %252e%252e and encoded separators are checked
    // in their effective form. Reject malformed or excessively nested encoding.
    for (let attempt = 0; attempt < 16; attempt++) {
        // Reject encoded separators at every decoding depth, including double encoding.
        if (/%(?:2f|5c)/i.test(decoded)) return undefined;
        let next: string;
        try {
            next = decodeURIComponent(decoded);
        } catch {
            return undefined;
        }
        if (next === decoded) break;
        decoded = next;
        if (attempt === 15 && /%[0-9a-f]{2}/i.test(decoded)) return undefined;
    }

    const title = decoded.replace(/\.md$/i, "");
    if (!title || title.length > 1024 || title.startsWith("/") ||
        title.includes("\\") || title.includes("\0") ||
        Array.from(title).some(character => character.charCodeAt(0) <= 31 || (character.charCodeAt(0) >= 127 && character.charCodeAt(0) <= 159)) ||
        /^[a-z]:/i.test(title) || /^[a-z][a-z0-9+.-]*:/i.test(title) ||
        /[<>:"|?*]/.test(title)) return undefined;

    const segments = title.split("/");
    if (segments.some(segment => {
        if (!segment || segment === "." || segment === ".." ||
            segment.startsWith(".") || /[. ]$/.test(segment) || segment.length > 255) return true;
        // Windows device names are invalid even when followed by an extension.
        return /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?$/i.test(segment);
    })) return undefined;

    let normalized: string;
    try {
        normalized = normalizePath(title);
    } catch {
        return undefined;
    }
    if (!normalized || normalized.startsWith("/") || normalized.includes("\\") ||
        normalized.includes("\0") ||
        Array.from(normalized).some(character => character.charCodeAt(0) <= 31 || (character.charCodeAt(0) >= 127 && character.charCodeAt(0) <= 159)) ||
        /^[a-z]:/i.test(normalized)) return undefined;

    const normalizedSegments = normalized.split("/");
    if (normalizedSegments.some(segment =>
        !segment || segment === "." || segment === ".." || segment.startsWith(".") ||
        /[. ]$/.test(segment) ||
        /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?$/i.test(segment)
    )) return undefined;

    return normalized.toLowerCase().endsWith(".md") ? normalized : normalized + ".md";
}
