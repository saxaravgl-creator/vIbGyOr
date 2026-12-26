import {MarkdownView} from 'obsidian';

type NoteColorKey = 'background' | 'text' | 'muted' | 'accent' | 'link' | 'link_hover' | 'border';

const CSS_VARIABLES: Record<NoteColorKey, string> = {
	background: '--vibgyor-note-bg',
	text: '--vibgyor-note-text',
	muted: '--vibgyor-note-muted',
	accent: '--vibgyor-note-accent',
	link: '--vibgyor-note-link',
	link_hover: '--vibgyor-note-link-hover',
	border: '--vibgyor-note-border',
};

const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSafeHexColor(value: unknown): value is string {
	return typeof value === 'string' && HEX_COLOR.test(value.trim());
}

/** Clears only CSS properties and classes owned by the optional note bridge. */
export function clearNoteCssBridge(view: MarkdownView): void {
	const el = view.containerEl;
	el.classList.remove('vibgyor-note-bridge');
	Object.values(CSS_VARIABLES).forEach(variable => el.style.removeProperty(variable));
}

/**
 * Applies the opt-in per-note color contract to one MarkdownView.
 * YAML is treated as untrusted data; only allowlisted hex color tokens pass.
 */
export function applyNoteCssBridge(
	view: MarkdownView,
	frontmatter: Record<string, unknown> | undefined,
	enabled: boolean,
): void {
	clearNoteCssBridge(view);
	if (!enabled || !isRecord(frontmatter)) return;

	const noteConfig = frontmatter.vibgyor_note;
	if (!isRecord(noteConfig) || noteConfig.schema !== 1 || !isRecord(noteConfig.colors)) return;

	const colors = noteConfig.colors;
	const keys = Object.keys(CSS_VARIABLES) as NoteColorKey[];

	// A partial palette cannot guarantee independence from the active Obsidian theme.
	// Require every token so no component falls back to theme-dependent colors.
	if (!keys.every(key => isSafeHexColor(colors[key]))) return;

	for (const key of keys) {
		view.containerEl.style.setProperty(CSS_VARIABLES[key], (colors[key] as string).trim());
	}
	view.containerEl.classList.add('vibgyor-note-bridge');
}
