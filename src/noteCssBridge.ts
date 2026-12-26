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
const COLOR_SCHEME_VARIABLE = '--vibgyor-note-color-scheme';
const ACCENT_RGB_VARIABLE = '--vibgyor-note-accent-rgb';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSafeHexColor(value: unknown): value is string {
	return typeof value === 'string' && HEX_COLOR.test(value.trim());
}

/** Pick native control/scrollbar rendering from the note background, not the vault theme. */
function getColorScheme(background: string): 'light' | 'dark' {
	const hex = background.trim().slice(1);
	const fullHex = hex.length === 3 ? [...hex].map(char => char + char).join('') : hex;
	const red = parseInt(fullHex.slice(0, 2), 16) / 255;
	const green = parseInt(fullHex.slice(2, 4), 16) / 255;
	const blue = parseInt(fullHex.slice(4, 6), 16) / 255;
	const linearize = (channel: number) =>
		channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	const linearRed = linearize(red);
	const linearGreen = linearize(green);
	const linearBlue = linearize(blue);
	const luminance = 0.2126 * linearRed + 0.7152 * linearGreen + 0.0722 * linearBlue;
	return luminance > 0.5 ? 'light' : 'dark';
}

/** Clears only CSS properties and classes owned by the optional note bridge. */
export function clearNoteCssBridge(view: MarkdownView): void {
	const el = view.containerEl;
	el.classList.remove('vibgyor-note-bridge');
	Object.values(CSS_VARIABLES).forEach(variable => el.style.removeProperty(variable));
	el.style.removeProperty(COLOR_SCHEME_VARIABLE);
	el.style.removeProperty(ACCENT_RGB_VARIABLE);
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
	const accent = (colors.accent as string).trim().slice(1);
	const fullAccent = accent.length === 3 ? [...accent].map(char => char + char).join('') : accent;
	const accentRgb = [0, 2, 4].map(index => parseInt(fullAccent.slice(index, index + 2), 16)).join(', ');
	view.containerEl.style.setProperty(ACCENT_RGB_VARIABLE, accentRgb);
	view.containerEl.style.setProperty(COLOR_SCHEME_VARIABLE, getColorScheme((colors.background as string).trim()));
	view.containerEl.classList.add('vibgyor-note-bridge');
}
