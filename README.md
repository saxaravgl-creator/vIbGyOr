# vibgyor

> **Customize your Obsidian notes with custom color palettes and built-in background patterns.**

![GitHub release](https://img.shields.io/github/v/release/ZeroDark-0/vIbGyOr?color=7c3aed)
![License](https://img.shields.io/github/license/ZeroDark-0/vIbGyOr)
![GitHub stars](https://img.shields.io/github/stars/ZeroDark-0/vIbGyOr?style=social)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/ZeroDark-0?style=social)](https://github.com/sponsors/ZeroDark-0)

Give each note its own personality ->  apply custom page colors, text colors, link colors, accent colors, and background patterns through a simple visual interface or frontmatter properties.

![Preview](./assets/demo-create-note.gif)

---

## Features

- **Per-note theming :** Set unique background, text, link, and accent colors for individual notes
- **Background patterns :** Apply textures like Grid, Blueprint, Cosmos, Starfield, Zen Waves, and more
- **Image color matching :** Automatically tints transparent-background images to match your note's pen color, with a one-click toggle to view originals
- **10 legacy theme presets:** Ready-to-use full-theme presets including Dark Mode, Vampire, Nord Dark, Neon Noir, and more (kept for backward compatibility)
- **280 classic + 695 new background recipes:** Two separate background-only libraries. The classic recipes preserve their original CSS gradients, light fields, patterns, and textures; applying either library changes only the note background.
- **Custom palettes :** Create and save your own reusable color combinations
- **Real-time updates :** Changes to frontmatter are applied instantly

---

## Getting Started

### Ribbon Icons & Usage
The plugin provides two main entry points in your left ribbon:

| Icon | Name | Purpose |
| :--- | :--- | :--- |
| ![paintbrush](assets/icon-brush.svg) | **Create Themed Note** | Opens a modal to name a new note and pick its initial theme/pattern. |
| ![palette](assets/icon-palette.svg) | **Edit Active Theme** | Modifies the theme and pattern of the note you are currently viewing. |

---

### 🎨 Creating a Themed Note

Use the **Paintbrush** ribbon icon or the command palette (`Create themed note`) to open the creation modal:

1. Enter a **note title**
2. Pick a **theme type :** Minimal, Advanced, or Custom Palettes
3. Choose a **preset** or define **custom colors** (page, link, accent, pen)
4. Select a **background pattern** (optional)
5. Click **Create note**

![Creating a themed note](./assets/demo-create-note.gif)

---

### ✏️ Editing an Existing Note's Theme

1. Navigate to the **Edit active note theme** at the left sidebar.
2. Pick the new **theme type** and the **new palette** or **custom colors**.
3. Modify as you wish.
4. Click on **Save theme** button to apply the changes.

![Editing a note theme](./assets/demo-edit-theme.gif)

---

### 🖌️ Create Custom Palettes

1. Navigate to the Obsidian **Settings tab**.
2. Under **Community plugins** search for **vibgyor**, hit the settings icon.
3. Under **Custom palettes**, click **Add custom palette**, name it and define your own color combinations.
4. Navigate back to the Edit active theme tab, select Custom Palettes and use your custom colors.

![Creating a new Palette](./assets/demo-custom-theme.gif)

---

### 🖼️ Image Color Toggle

When a note has a theme applied, images with transparent backgrounds are automatically tinted to match the pen color. Hover over or tap any image to reveal a toggle button at the top-left corner:

- Click to **view original colors**
- Click again to **re-apply theme tinting**

The plugin remembers your choice per image.

![Image color toggle](./assets/demo-image-toggle.gif)

---

## Built-in Theme Presets

| Theme | Palette Preview (Page, Pen, Link, Accent) |
|:---|:---|
| **Dark Mode** | <img src="https://placehold.co/60x20/202020/202020.png"/><img src="https://placehold.co/60x20/ffffff/ffffff.png"/><img src="https://placehold.co/60x20/5588ff/5588ff.png"/><img src="https://placehold.co/60x20/ff9900/ff9900.png"/> |
| **Light Mode** | <img src="https://placehold.co/60x20/ffffff/ffffff.png"/><img src="https://placehold.co/60x20/000000/000000.png"/><img src="https://placehold.co/60x20/4f46e5/4f46e5.png"/><img src="https://placehold.co/60x20/ff9900/ff9900.png"/> |
| **Vampire** | <img src="https://placehold.co/60x20/1a1112/1a1112.png"/><img src="https://placehold.co/60x20/eeefef/eeefef.png"/><img src="https://placehold.co/60x20/d74241/d74241.png"/><img src="https://placehold.co/60x20/85161a/85161a.png"/> |
| **Sepia** | <img src="https://placehold.co/60x20/f4ecd8/f4ecd8.png"/><img src="https://placehold.co/60x20/433422/433422.png"/><img src="https://placehold.co/60x20/5c4331/5c4331.png"/><img src="https://placehold.co/60x20/d97742/d97742.png"/> |
| **Nord Dark** | <img src="https://placehold.co/60x20/2e3440/2e3440.png"/><img src="https://placehold.co/60x20/eceff4/eceff4.png"/><img src="https://placehold.co/60x20/88c0d0/88c0d0.png"/><img src="https://placehold.co/60x20/5e81ac/5e81ac.png"/> |
| **Neon Noir** | <img src="https://placehold.co/60x20/000000/000000.png"/><img src="https://placehold.co/60x20/cfffe2/cfffe2.png"/><img src="https://placehold.co/60x20/00e5ff/00e5ff.png"/><img src="https://placehold.co/60x20/ffffff/ffffff.png"/> |
| **Crimson Ember** | <img src="https://placehold.co/60x20/0c0c0c/0c0c0c.png"/><img src="https://placehold.co/60x20/f2613f/f2613f.png"/><img src="https://placehold.co/60x20/ff7b54/ff7b54.png"/><img src="https://placehold.co/60x20/c4391a/c4391a.png"/> |
| **Twilight Harbor** | <img src="https://placehold.co/60x20/fbe4d6/fbe4d6.png"/><img src="https://placehold.co/60x20/0c0950/0c0950.png"/><img src="https://placehold.co/60x20/4338ca/4338ca.png"/><img src="https://placehold.co/60x20/261fb3/261fb3.png"/> |
| **Imperial Noir** | <img src="https://placehold.co/60x20/121312/121312.png"/><img src="https://placehold.co/60x20/a67d43/a67d43.png"/><img src="https://placehold.co/60x20/ad0013/ad0013.png"/><img src="https://placehold.co/60x20/ad0013/ad0013.png"/> |
| **Midnight Mint** | <img src="https://placehold.co/60x20/091413/091413.png"/><img src="https://placehold.co/60x20/b0e4cc/b0e4cc.png"/><img src="https://placehold.co/60x20/285a48/285a48.png"/><img src="https://placehold.co/60x20/408a71/408a71.png"/> |

---

## Background Patterns

### 🗒️ Note / Paper

- **Lined :** Horizontal ruled lines
- **Dotted :** Evenly spaced dot grid
- **Grid :** Square grid overlay
- **Cornell :** Ruled lines with a left margin
- **Blueprint :** Fine + coarse grid (engineering style)

### 📐 Geometric

- **Woven :** 45° crosshatch texture
- **Hexagonal :** Sci-fi hexagonal grid

### 🌌 Artistic / Space

- **Cosmos :** Scattered stars and sparkles
- **Starfield :** Dense 4-pointed star field
- **Zen Waves :** Concentric ripple circles
- **Cyber Maze :** Thick maze-like corridors
- **Cyber Circuit :** Circuit board traces with nodes

---

## Settings

Open **Settings** → **vibgyor** to manage your theme library:

- **Custom palettes :** Create, edit, and delete your own color combinations
- **Minimal themes :** View built-in preset themes (read-only)

---

## Frontmatter Reference

The background catalog writes only `page-color`, `vibgyor-background-only`, and optional `page-pattern`. The legacy full-theme editor still recognizes the older properties below for existing notes and backward compatibility:

```yaml
---
theme-name: "Vampire Palette"   # Name of the selected preset
page-pattern: "grid"            # Background pattern
page-color: "#1a1a1a"           # Page background (custom colors only)
pen-color: "#ffffff"            # Text color (custom colors only)
link-color: "#3366cc"           # Link color (custom colors only)
accent-color: "#ff9900"         # Headings & accent (custom colors only)
grid-color: "#333333"           # Pattern grid color (optional)
---
```

> **Note:** When using a preset, only `theme-name` and `page-pattern` are stored. The colors are resolved from the preset at runtime, so updating a preset automatically updates all notes using it.

---


## Background-only catalog

The **Фоны** catalog applies only the note background. New background entries write `page-color`, `vibgyor-background-only: true`, and, for layered backgrounds, a versioned `vibgyor-background` composition. A legacy single-pattern background may also use `page-pattern`. They do not assign text, link, accent, or component colors.

The versioned composition currently uses `version: 1` and an ordered `layers` array. Each layer has an ID, kind, color, opacity, scale, angle, position, blend mode and enabled flag. Pattern layers also store `patternId`; classic 280 compatibility layers store validated `cssImage`, `cssSize`, `cssPosition` and `cssRepeat`. Unknown or damaged compositions are preserved and must be explicitly resolved before replacing the background. Legacy CSS image strings and companion metadata are checked against an allowlist of gradient functions and bounded metadata lists; URL-like protocols, escapes, comments and non-gradient functions are rejected. The serialized composition payload is limited to 4,000,000 UTF-8 bytes for resource safety. There is no fixed layer-count ceiling.

The old optional seven-color `vibgyor_note` CSS Bridge is not part of the current architecture. Existing legacy theme tools and their frontmatter remain available for backward compatibility, but they are separate from the background catalog. For content styling, use the independent [universal CSS snippet](./snippets/vibgyor-universal-notes.css) and Obsidian's native Markdown/Callouts; the snippet does not read YAML or receive colors from VIBGYOR. The CSS file is present in this development branch and is included in PR #2. The companion guide and gallery are maintained in the separate [snippet branch](https://github.com/saxaravgl-creator/vIbGyOr/tree/feat/universal-note-design-snippet). The current install ZIP workflow does not package the snippet; install it separately as an Obsidian CSS snippet.

**Validation:** automated build, tests, and lint run in GitHub Actions. Visual verification in Obsidian Desktop/Android remains a separate manual acceptance step.

## Installation

### 📦 From Obsidian Community Plugins

1. Open **Settings** → **Community plugins** → **Browse**
2. Search for **vibgyor**
3. Click **Install**, then **Enable**

### 🔧 Manual Installation

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/ZeroDark-0/vIbGyOr/releases)
2. Create a folder named `vibgyor` (matching the plugin ID) in your vault's `.obsidian/plugins/` directory
3. Move the downloaded files into that folder
4. Reload Obsidian and enable the plugin in **Settings** → **Community plugins**

---

## Development

Requires Node.js 22.22.2+, 24.15.0+, or 26.0.0+; this is the runtime range supported by the pinned npm 12.2.3 toolchain.

```bash
git clone https://github.com/ZeroDark-0/vIbGyOr.git
cd vIbGyOr
npm install --global --ignore-scripts npm@12.2.3
npm ci --strict-allow-scripts
npm run dev       # Start compilation in watch mode
npm run build     # Production build
npm run lint      # Run ESLint
```

---

## Contributing

Found a bug or have a suggestion? All feedback is welcome!

- 🐛 **GitHub Issues:** [Having any issues, tell me!!](https://github.com/ZeroDark-0/vIbGyOr/issues)
- 💬 **Discord:** [Boldness](https://discordapp.com/users/659447909208686632)
- 💡 **Ideas & Brainstorming:** [Discussions](https://github.com/ZeroDark-0/vIbGyOr/discussions)
- ✉️ **Email:** [Slide into my inbox](mailto:zerodark.hopium@gmail.com)

---

## Support

If you enjoy vIbGyOr and want to support its development, any support means a lot! <br>

[![GitHub Sponsors](https://img.shields.io/github/sponsors/ZeroDark-0?style=social)](https://github.com/sponsors/ZeroDark-0)
[<img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="BuyMeACoffee" width="100">](https://www.buymeacoffee.com/ZeroDark)

---

## Acknowledgements

> [!IMPORTANT]
> 🎨 The image background removal feature is handled by [Inkporter](https://github.com/AmadeussSystem/Inkporter) -> a fantastic plugin by AmadeussSystem. If you enjoy that feature, go show their plugin some love! ⭐

---

## License

MIT License -> [MIT](LICENSE) © [ZeroDark-0](https://github.com/ZeroDark-0)

---

## Фоны и оформление содержимого заметок

В текущей ветке разработки доступен отдельный каталог **«Фоны»**: просмотр по категориям, добавление и удаление категорий/фонов, предпросмотр и применение фонового оформления. Он предназначен только для фона заметки и не должен назначать цвета текста, ссылок или компонентов.

- [Текущий статус проекта, установка, проверки и откат](docs/CURRENT_PROJECT_STATE.md)
- [Техническое задание каталога «Фоны»](docs/BACKGROUNDS_CATALOG_SPEC.md)
- [AI handoff](docs/PALETTE_BROWSER_AI_HANDOFF.md)
- [Отдельный CSS-snippet v0.4.0](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/snippets/vibgyor-universal-notes.css) и [руководство](https://github.com/saxaravgl-creator/vIbGyOr/blob/feat/universal-note-design-snippet/docs/UNIVERSAL_NOTES_DESIGN_SNIPPET.md).

**Важно:** каталог находится в ветке разработки и в PR #2; он ещё не объединён в `main`. CSS-файл snippet присутствует в ветке и PR, но не включается в install ZIP; руководство и галерея находятся в отдельной ветке snippet. CI успешен, но ручная приёмка в Obsidian Android/Desktop остаётся обязательной. Два изменения legacy-поведения (обработчик metadata и ограничение `pattern-scale`) отдельно отмечены для регрессионной проверки в [актуальном состоянии проекта](docs/CURRENT_PROJECT_STATE.md).
