/**
 * Safe note-scoped adapter. YAML values never become arbitrary CSS property names.
 */
export const CSS_VARIABLES = Object.freeze({
  text: ["--text-normal", "--note-design-text"],
  muted: ["--text-muted", "--note-design-muted"],
  faint: ["--text-faint", "--note-design-faint"],
  accent: ["--text-accent", "--note-design-accent"],
  accentHover: ["--text-accent-hover", "--note-design-accent-hover"],
  link: ["--link-color", "--note-design-link"],
  linkHover: ["--link-color-hover", "--note-design-link-hover"],
  surface: ["--background-secondary", "--note-design-surface"],
  border: ["--background-modifier-border", "--note-design-border"],
  code: ["--code-normal", "--note-design-code"],
  quoteBorder: ["--blockquote-border", "--note-design-quote-border"],
  accentSoft: ["--note-design-accent-soft"],
  surfaceAlt: ["--note-design-surface-alt"],
  borderSoft: ["--note-design-border-soft"],
  codeBg: ["--note-design-code-bg"],
  quoteText: ["--note-design-quote-text"],
  interactive: ["--interactive-accent", "--note-design-interactive"],
  interactiveHover: ["--interactive-accent-hover", "--note-design-interactive-hover"],
  onAccent: ["--text-on-accent", "--note-design-on-accent"]
});

const SAFE_HEX = /^#(?:[\da-fA-F]{3}|[\da-fA-F]{6})$/;
const applied = new WeakMap();

export function isSafeColor(value) {
  return typeof value === "string" && SAFE_HEX.test(value.trim());
}

export function readNoteDesign(frontmatter) {
  if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) return {};
  const design = frontmatter.note_design;
  if (!design || typeof design !== "object" || Array.isArray(design) || design.schema !== 1) return {};
  const colors = design.colors;
  if (!colors || typeof colors !== "object" || Array.isArray(colors)) return {};

  const result = {};
  for (const [token, variables] of Object.entries(CSS_VARIABLES)) {
    const value = colors[token];
    if (isSafeColor(value)) {
      for (const variable of variables) result[variable] = value.trim();
    }
  }
  return result;
}

function restoreOne(element, variable, original) {
  if (original.value) element.style.setProperty(variable, original.value, original.priority);
  else element.style.removeProperty(variable);
}

export function applyNoteDesign(targets, frontmatter) {
  const next = readNoteDesign(frontmatter);
  for (const element of targets) {
    let state = applied.get(element);
    if (!state) { state = new Map(); applied.set(element, state); }

    for (const [variable, original] of [...state.entries()]) {
      if (!(variable in next)) {
        restoreOne(element, variable, original);
        state.delete(variable);
      }
    }

    for (const [variable, value] of Object.entries(next)) {
      if (!state.has(variable)) {
        state.set(variable, {
          value: element.style.getPropertyValue(variable),
          priority: element.style.getPropertyPriority(variable)
        });
      }
      element.style.setProperty(variable, value);
    }
    if (state.size === 0) applied.delete(element);
  }
}

export function clearNoteDesign(targets) {
  for (const element of targets) {
    const state = applied.get(element);
    if (!state) continue;
    for (const [variable, original] of state.entries()) restoreOne(element, variable, original);
    applied.delete(element);
  }
}