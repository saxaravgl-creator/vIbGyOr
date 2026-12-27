# VIBGYOR Universal Notes Snippet — audit 2026-12-27

## Scope

- Audited only `snippets/vibgyor-universal-notes.css` on `integration/vibgyor-complete`.
- No plugin/runtime code, background catalog, or CSS feature library was expanded.
- Target mode remains Obsidian Reading View, as defined by the design specification. Live Preview/Source mode is not claimed as supported.

## Result

The snippet is a substantial, color-neutral Reading View styling library. It is appropriately scoped to `.markdown-preview-view.note-design`, uses Obsidian's native Markdown/Callout structures, provides responsive rules, visible focus styling, and reduced-motion handling.

It is **not** a complete note-specific color engine and it cannot independently guarantee WCAG contrast. Its optional `--note-*` tokens must be supplied by content or another supported mechanism; most are not defined by this file. The default `inherit`/`currentColor` behavior deliberately avoids forcing a Light/Dark palette, but also means that content without authored colors can inherit the active Obsidian theme.

## Findings and changes

### Fixed in v0.4.1

1. **Native disclosure marker** — removed `display:flex` from `details > summary`. The native list-item rendering is preserved so the browser's disclosure marker remains available.
2. **Touch spoiler behavior** — hover-only blur reveal had no reliable touch activation while the mobile rule suggested a tap affordance. On devices with no hover capability, blur is now disabled and the text remains readable.
3. **Blur limitations** — documented that blur is visual-only, not secure concealment; keyboard reveal requires a focusable element. Native `details/summary` is the appropriate real disclosure mechanism.
4. **Callout aliases** — aligned the built-in aliases with Obsidian's current documentation: `important` follows `tip`, and `cite` follows `quote`. Removed the duplicate `done` mapping.
5. **Panel label cascade** — resolved the conflict where `.nd-panel-label` was first declared block-level and later overwritten as inline-block.
6. **High-contrast naming** — clarified in code that `nd-high-contrast` strengthens selected borders only; it does not guarantee text contrast.
7. **Direction-aware layout** — converted blockquote corner radii and pull-quote padding to logical properties so RTL layouts do not retain left-to-right assumptions.
8. **Dead width rule** — removed the earlier 78ch width token/rule that was always overridden later by the 72ch reading-width rule.
9. **Cascade cleanup** — removed repeated editorial preset rules and redundant mobile declarations.
10. **Color neutrality** — removed the fixed blue fallback from pull quotes; it now falls back to `currentColor`.
11. **Unused tokens** — removed spacing variables that had no consumers (`--nd-space-1`, `--nd-space-2`, `--nd-space-6`).

### Remaining design limitations (not defects introduced by this audit)

- **Reading View only:** all main selectors are scoped to `.markdown-preview-view.note-design`. The specification explicitly treats Reading View as the first target; Live Preview/Source mode needs a separate compatibility project and real tests.
- **No automatic note palette injection:** `cssclasses: note-design` activates the snippet, but does not populate the optional `--note-text`, `--note-link`, `--note-role-*`, and other per-note tokens. The snippet does not parse frontmatter or read the 280-palette catalog.
- **Callout role/geometry composition:** Obsidian exposes a single `data-callout` identifier for a Callout. The current CSS uses that identifier both for semantic role names and standalone geometry names (for example `warning` and `card`). Therefore a semantic role and a geometry preset cannot currently be selected independently on the same Callout. This is a genuine mismatch with the broader design goal and requires a deliberate syntax/API decision; this audit did not invent a new naming convention.
- **Contrast cannot be certified from this file:** the foreground/background values are inherited or supplied externally. WCAG contrast must be measured for each actual rendered text/surface pair, including translucent backgrounds and note background patterns. `nd-high-contrast` is not a WCAG mode.
- **Visual verification remains outstanding:** no Obsidian Desktop/Android screenshots or interactive manual tests were available in this audit. CSS parsing and GitHub CI do not replace in-app rendering tests.
- **CI does not validate CSS semantics:** the repository's normal build/test/lint workflow does not provide a dedicated CSS validator or visual regression suite.

## Static verification

- Final snippet version: `v0.4.1`.
- CSS source remains scoped to Reading View notes with `note-design`.
- Balanced delimiters: opening and closing braces are balanced (final count recorded by the latest source scan); parentheses/brackets/strings/comments passed the static delimiter scan.
- All 27 documented built-in Callout types/aliases are represented by selectors.
- No Obsidian theme color variables (`--background-*`, `--text-*`, `--interactive-*`, `--color-*`) are referenced as palette fallbacks.
- Focus-visible rules and `prefers-reduced-motion` support remain present.
- The CI run triggered by the first code commit completed successfully on Node 20 and Node 22: build, tests and lint passed; Node 22 packaging/artifact upload passed. GitHub did not attach a new workflow run to the final branch head after later CSS-only commits. The final head therefore has static delimiter verification, but no claim of a final-head CI pass.

## Public references compared

- [Obsidian CSS snippets](https://obsidian.md/help/snippets) — supported per-note `cssclasses` mechanism and snippet installation.
- [Obsidian Callouts](https://obsidian.md/help/callouts) — official built-in types, aliases, folding, nesting and custom callouts.
- [Obsidian Callout CSS variables](https://docs.obsidian.md/css/callout) — supported callout variables.
- [Obsidian HTML content](https://obsidian.md/help/html) — HTML sanitization and the limitation that Markdown is not parsed inside HTML elements.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — text contrast, non-text contrast, focus visibility and target-size criteria.
- [MDN: CSS specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity) and [inheritance](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance) — cascade and inherited color behavior.

## Delivery boundary

This branch changes the existing Snippet only and adds this audit report. It does not modify the plugin, merge into `integration/vibgyor-complete`, or merge any PR.
