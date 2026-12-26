# Local Note Design Adapter

Независимый Obsidian-плагин. Не является частью VIBGYOR и не изменяет его код, настройки или каталог фонов.

## Frontmatter

```yaml
---
note_design:
  schema: 1
  colors:
    text: "#e8edf2"
    muted: "#aab6c2"
    faint: "#7f8b98"
    accent: "#79b8f2"
    accentHover: "#a2d0ff"
    link: "#78b7e8"
    linkHover: "#a8d5ff"
    surface: "#202b36"
    border: "#405160"
    code: "#e6c58a"
    quoteBorder: "#79b8f2"
    interactive: "#3978ad"
    interactiveHover: "#4b8fc9"
    onAccent: "#ffffff"
---
```

All fields are optional. Supported roles also include `accentSoft`, `surfaceAlt`, `borderSoft`, `codeBg` and `quoteText` for additional snippet components. Only `#RGB` and `#RRGGBB` are accepted. Invalid and unknown values are ignored independently. No background token is exposed: VIBGYOR remains the sole owner of note backgrounds.

## Behavior

- Reads only `note_design.schema: 1` from the current file's frontmatter.
- Applies a semantic allowlist to note-view content roots and Reading View / Live Preview descendants.
- Restores previous inline values when tokens are removed or the plugin unloads.
- Updates open split views for a changed source file.
- Never writes or migrates YAML; unknown tokens never become CSS property names.

## Build and install

Run `npm install` and `npm run build` inside this directory. Copy this directory (including `manifest.json` and generated `main.js`) to `.obsidian/plugins/local-note-design-adapter/`, then enable **Local Note Design Adapter** in Obsidian.

## Runtime verification status

The code and unit tests are added, but no Obsidian runtime is available in this task. Therefore this is not proof that every theme/component consumes every mapped variable. Themes can redeclare variables on nested component roots. Embeds and hover previews are not claimed as supported. Android/Desktop, Reading View and Live Preview require manual checks. No global Light/Dark independence is claimed.

The adapter exposes `--note-design-*` variables for the CSS snippet. The separate snippet branch still needs a compatible update before its extra components consume these values.
