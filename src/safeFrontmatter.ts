/**
 * Read and validate raw Obsidian frontmatter before processFrontMatter can serialize it.
 * A file without a frontmatter opening delimiter has no existing frontmatter; once
 * an opening delimiter is present, a missing/invalid closing delimiter fails closed.
 */
export function parseFrontmatterForPreflight(
    source: string,
    parseYaml: (yaml: string) => unknown
): Record<string, unknown> {
    const normalized = source.replace(/^\uFEFF/, "");
    const opening = /^---\r?\n/.exec(normalized);
    if (!opening) {
        if (normalized === "---" || normalized.startsWith("---\r") || normalized.startsWith("---\n")) {
            throw new Error("Frontmatter opening delimiter is incomplete.");
        }
        return {};
    }

    const bodyStart = opening[0].length;
    const remainder = normalized.slice(bodyStart);
    const closing = /(?:^|\r?\n)---(?=\r?\n|$)/.exec(remainder);
    if (!closing) throw new Error("Frontmatter closing delimiter is missing.");

    const yaml = remainder.slice(0, closing.index).replace(/\r?\n$/, "");
    const parsed: unknown = yaml.trim() ? parseYaml(yaml) : {};
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Frontmatter YAML is not an object.");
    }
    return parsed as Record<string, unknown>;
}
