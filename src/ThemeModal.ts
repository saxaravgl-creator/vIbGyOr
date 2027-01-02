import {App, Modal, Setting, Notice, TFile, ColorComponent, DropdownComponent, SliderComponent, stringifyYaml, normalizePath, parseYaml} from "obsidian";
import VibgyorPlugin from "./main";
import {isBackgroundCatalogEntry} from "./settings";
import {canReplaceExistingBackgroundComposition, runFrontmatterMutation} from "./paletteCatalog";
import {normalizeNewNotePath} from "./safeVaultPath";
import {BACKGROUND_PATTERNS, BACKGROUND_PATTERN_FAMILY_LABELS} from "./backgroundPatterns";

export class ThemeModal extends Modal {
    plugin: VibgyorPlugin;
    noteTitle: string = "";
    selectedThemeId: string = "custom";
    customPageColor: string = "#ffffff";
    customLinkColor: string = "#3366cc";
    customAccentColor: string = "#ff9900";
    customPenColor: string = "#000000";
    customPagePattern: string = "none";
    customPatternColor: string = "";
    customPatternScale: number = 1.0;
    selectedCategory: string = "";
    selectedPatternCategory: string = "";
    isEditMode: boolean = false;

    constructor(app: App, plugin: VibgyorPlugin, isEditMode: boolean = false) {
        super(app);
        this.plugin = plugin;
        this.isEditMode = isEditMode;
    }

    onOpen() {
        const {contentEl} = this;
        contentEl.empty();

        contentEl.createEl("h2", {text: this.isEditMode ? "Edit current note theme" : "Create themed note"});

        // Note Title
        if (!this.isEditMode) {
            new Setting(contentEl)
                .setName("Note title")
                .setDesc("Enter the name for the new note.")
                .addText(text => text
                    .setPlaceholder("Untitled")
                    .onChange(value => {
                        this.noteTitle = value;
                    }));
        } else {
            const activeFile = this.app.workspace.getActiveFile();
            if (activeFile) {
                contentEl.createEl("p", {text: `Editing theme for: ${activeFile.name}`});

                // Preload current frontmatter values if they exist
                const cache = this.app.metadataCache.getFileCache(activeFile);
                const rawFrontmatter: unknown = cache?.frontmatter;
                const frontmatter = rawFrontmatter !== null && typeof rawFrontmatter === 'object' && !Array.isArray(rawFrontmatter)
                    ? rawFrontmatter as Record<string, unknown>
                    : undefined;
                if (frontmatter) {
                    const gs = (key: string): string | undefined => {
                        const val: unknown = frontmatter[key];
                        return typeof val === 'string' ? val : undefined;
                    };

                    const pageColor = gs('page-color');
                    const linkColor = gs('link-color');
                    const accentColor = gs('accent-color');
                    const penColor = gs('pen-color');
                    const pagePattern = gs('page-pattern');
                    const fmThemeId = gs('theme-id');
                    const fmThemeName = gs('theme-name');

                    if (pageColor) this.customPageColor = pageColor;
                    if (linkColor) this.customLinkColor = linkColor;
                    if (accentColor) this.customAccentColor = accentColor;
                    if (penColor) this.customPenColor = penColor;
                    if (pagePattern) this.customPagePattern = pagePattern;
                    const patternColor = gs('pattern-color');
                    if (patternColor) this.customPatternColor = patternColor;
                    const fmPatternScale = frontmatter['pattern-scale'];
                    if (typeof fmPatternScale === 'number') {
                        this.customPatternScale = fmPatternScale;
                    } else if (typeof fmPatternScale === 'string') {
                        const parsed = parseFloat(fmPatternScale);
                        if (!isNaN(parsed)) this.customPatternScale = parsed;
                    }
                    if (fmThemeId) {
                        this.selectedThemeId = fmThemeId;
                    } else if (fmThemeName) {
                        const theme = this.plugin.settings.themes.find(t => t.name === fmThemeName);
                        if (theme) this.selectedThemeId = theme.id;
                    }

                    // Auto-identify categories for progressive disclosure
                    if (this.selectedThemeId !== "custom") {
                        const theme = this.plugin.settings.themes.find(t => t.id === this.selectedThemeId);
                        if (theme) this.selectedCategory = theme.category || "normal";
                    } else if (pageColor) {
                        this.selectedCategory = "custom";
                    }

                    if (this.customPagePattern !== "none") {
                        this.selectedPatternCategory = BACKGROUND_PATTERNS.find(pattern => pattern.id === this.customPagePattern)?.family ?? "";
                    } else {
                        this.selectedPatternCategory = "paper"; // Default to the registry's paper family if none
                    }
                }
            } else {
                contentEl.createEl("p", {text: `No active note open to edit.`});
                return;
            }
        }
        
        const selectionContainer = contentEl.createDiv();
        this.renderThemeSelection(selectionContainer);
    }

    private renderThemeSelection(containerEl: HTMLElement) {
        containerEl.empty();

        // Theme Category Selection
        new Setting(containerEl).setName("Theme type")
            .addDropdown(dropdown => {
                dropdown.addOptions({
                    "": "Select theme type...",
                    "normal": "Minimal themes (Normal)",
                    "advanced": "Advanced themes",
                    "custom": "Custom palettes"
                });
                dropdown.setValue(this.selectedCategory);
                dropdown.onChange(value => {
                    this.selectedCategory = value;
                    this.renderThemeSelection(containerEl);
                });
            });

        if (!this.selectedCategory) return;

        const isAdvancedOnly = this.selectedCategory === "advanced";

        // Theme Selection Dropdown
        const options: Record<string, string> = isAdvancedOnly ? {} : { "custom": "Custom Colors..." };
        this.plugin.settings.themes
            .filter(t => !isBackgroundCatalogEntry(t) && (this.selectedCategory === "all" || t.category === this.selectedCategory))
            .forEach(t => {
                options[t.id] = t.name;
            });

        // If advanced only and no themes exist, show a message
        if (isAdvancedOnly && Object.keys(options).length === 0) {
            containerEl.createEl('p', {text: 'Coming soon...', cls: 'theme-empty-state'});
            return;
        }

        // If advanced, auto-select first available theme
        if (isAdvancedOnly && this.selectedThemeId === "custom") {
            this.selectedThemeId = Object.keys(options)[0] || "";
        }

        let pgSetting: Setting | null = null;
        let cPage: ColorComponent = null!;
        let cLink: ColorComponent = null!;
        let cAcc: ColorComponent = null!;
        let cPen: ColorComponent = null!;
        let patDropdown: DropdownComponent | null = null;
        let patScaleSlider: SliderComponent | null = null;

        new Setting(containerEl)
            .setName("Theme preset")
            .setClass("theme-dropdown-setting")
            .setDesc(isAdvancedOnly ? "Choose an advanced theme preset." : "Choose a preset or define custom colors.")
            .addDropdown(dropdown => {
                dropdown.addOptions(options);
                
                // If the currently selected theme is no longer in the filtered list, reset to custom
                if (this.selectedThemeId !== "custom" && !options[this.selectedThemeId]) {
                    this.selectedThemeId = isAdvancedOnly ? (Object.keys(options)[0] || "") : "custom";
                }
                
                dropdown.setValue(this.selectedThemeId);
                dropdown.onChange(value => {
                    this.selectedThemeId = value;
                    if (!isAdvancedOnly) {
                        this.updatePreview(value, pgSetting, cPage, cLink, cAcc, cPen, patDropdown, patScaleSlider);
                    }
                });
            });

        // For advanced themes, skip color pickers and page pattern entirely
        if (!isAdvancedOnly) {
            // Custom Settings
            pgSetting = new Setting(containerEl).setName("Custom theme colors")
                .setDesc('Left to right: page → link → accent → pen')
                .addColorPicker(c => { cPage = c; c.setValue(this.customPageColor).onChange(v => this.customPageColor = v); })
                .addColorPicker(c => { cLink = c; c.setValue(this.customLinkColor).onChange(v => this.customLinkColor = v); })
                .addColorPicker(c => { cAcc = c; c.setValue(this.customAccentColor).onChange(v => this.customAccentColor = v); })
                .addColorPicker(c => { cPen = c; c.setValue(this.customPenColor).onChange(v => this.customPenColor = v); });
                
            new Setting(containerEl).setName("Pattern type")
                .setDesc("Filter patterns by style.")
                .addDropdown(dropdown => {
                    dropdown.addOptions(Object.fromEntries([
                        ["", "Select pattern type..."],
                        ...Object.entries(BACKGROUND_PATTERN_FAMILY_LABELS)
                    ]));
                    dropdown.setValue(this.selectedPatternCategory);
                    dropdown.onChange(value => {
                        this.selectedPatternCategory = value;
                        this.renderThemeSelection(containerEl);
                    });
                });

            if (this.selectedPatternCategory) {
                const patternOptions: Record<string, string> = { "none": "None" };
                for (const pattern of BACKGROUND_PATTERNS) {
                    if (pattern.family === this.selectedPatternCategory) patternOptions[pattern.id] = pattern.name;
                }

                new Setting(containerEl).setName("Page pattern")
                    .setClass("theme-dropdown-setting")
                    .addDropdown(d => {
                        patDropdown = d;
                        d.addOptions(patternOptions).setValue(this.customPagePattern).onChange(v => {
                            this.customPagePattern = v;
                            this.renderThemeSelection(containerEl);
                        });
                    });

                // Pattern color picker — only show when a pattern is selected
                if (this.customPagePattern && this.customPagePattern !== "none") {
                    new Setting(containerEl).setName("Pattern color")
                        .setDesc("Override the pattern color. Leave empty to use default color.")
                        .addColorPicker(c => {
                            c.setValue(this.customPatternColor || this.customPenColor);
                            c.onChange(v => this.customPatternColor = v);
                        })
                        .addButton(btn => btn
                            .setButtonText("Reset")
                            .onClick(() => {
                                this.customPatternColor = "";
                                this.renderThemeSelection(containerEl);
                            }));

                    new Setting(containerEl).setName("Pattern scale")
                        .setDesc("Adjust the size/scale of the background pattern.")
                        .addSlider(slider => {
                            patScaleSlider = slider;
                            slider
                                .setLimits(0.5, 2.5, 0.1)
                                .setValue(this.customPatternScale)
                                .onChange(v => {
                                    this.customPatternScale = v;
                                });
                        })
                        .addButton(btn => btn
                            .setButtonText("Reset")
                            .onClick(() => {
                                this.customPatternScale = 1.0;
                                if (patScaleSlider) {
                                    patScaleSlider.setValue(1.0);
                                }
                            }));
                }
            }

            // Initialize preview based on current selection
            this.updatePreview(this.selectedThemeId, pgSetting, cPage, cLink, cAcc, cPen, patDropdown, patScaleSlider);
        }

        // Create/Save Button
        new Setting(containerEl)
            .addButton(btn => btn
                .setButtonText(this.isEditMode ? "Save theme" : "Create note")
                .setCta()
                .onClick(async () => {
                    await this.handleApply();
                }));
    }

    private updatePreview(value: string, pgSetting: Setting | null, cPage: ColorComponent, cLink: ColorComponent, cAcc: ColorComponent, cPen: ColorComponent, patDropdown: DropdownComponent | null, patScaleSlider: SliderComponent | null) {
        if (value === "custom") {
            if (pgSetting) {
                pgSetting.nameEl.innerText = "Custom theme colors";
                pgSetting.settingEl.classList.remove("theme-preview-readonly");
            }
            if (cPage !== null) cPage.setValue(this.customPageColor);
            if (cLink !== null) cLink.setValue(this.customLinkColor);
            if (cAcc !== null) cAcc.setValue(this.customAccentColor);
            if (cPen !== null) cPen.setValue(this.customPenColor);
            if (patDropdown) patDropdown.setDisabled(false);
            if (patScaleSlider) {
                patScaleSlider.setValue(this.customPatternScale);
                patScaleSlider.setDisabled(false);
            }
        } else {
            const theme = this.plugin.settings.themes.find(t => t.id === value);
            if (theme && pgSetting) {
                pgSetting.nameEl.innerText = "Preset preview (read-only)";
                pgSetting.settingEl.classList.add("theme-preview-readonly");
                if (cPage !== null) cPage.setValue(theme.pageColor);
                if (cLink !== null) cLink.setValue(theme.linkColor ?? this.customLinkColor);
                if (cAcc !== null) cAcc.setValue(theme.accentColor ?? this.customAccentColor);
                if (cPen !== null) cPen.setValue(theme.penColor ?? this.customPenColor);
                if (patDropdown) {
                    if (theme.pagePattern) {
                        patDropdown.setValue(theme.pagePattern);
                        patDropdown.setDisabled(true);
                    } else {
                        patDropdown.setValue(this.customPagePattern);
                        patDropdown.setDisabled(false);
                    }
                }
                if (patScaleSlider) {
                    if (theme.patternScale !== undefined) {
                        patScaleSlider.setValue(theme.patternScale);
                        patScaleSlider.setDisabled(true);
                    } else {
                        patScaleSlider.setValue(this.customPatternScale);
                        patScaleSlider.setDisabled(false);
                    }
                }
            }
        }
    }

    private async handleApply() {
        let pg = this.customPageColor, lnk = this.customLinkColor;
        let acc = this.customAccentColor, pen = this.customPenColor;
        let pat = this.customPagePattern;
        let patternCol = this.customPatternColor;
        let patScale = this.customPatternScale;
        let gridCol = "";

        let themeName = "Custom Colors";
        if (this.selectedThemeId !== "custom") {
            const theme = this.plugin.settings.themes.find(t => t.id === this.selectedThemeId);
            if (theme) {
                themeName = theme.name;
                pg = theme.pageColor; lnk = theme.linkColor ?? lnk;
                acc = theme.accentColor ?? acc; pen = theme.penColor ?? pen;
                if (theme.pagePattern) pat = theme.pagePattern;
                if (theme.patternColor) patternCol = patternCol || theme.patternColor;
                if (theme.gridColor) gridCol = theme.gridColor;
                if (theme.patternScale !== undefined) patScale = theme.patternScale;
            }
        }

        if (this.isEditMode) {
            const activeFile = this.app.workspace.getActiveFile();
            if (activeFile) {
                // processFrontMatter serializes and writes after its callback. Inspect
                // the raw YAML first so unknown compositions never enter that path.
                let currentFrontmatter: Record<string, unknown> = {};
                try {
                    const source = await this.app.vault.read(activeFile);
                    const match = source.replace(/^\\uFEFF/, "").match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---(?:\\r?\\n|$)/);
                    if (match) {
                        const yaml = match[1]!;
                        const parsed = yaml.trim() ? parseYaml(yaml) : {};
                        if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
                            currentFrontmatter = parsed as Record<string, unknown>;
                        } else {
                            throw new Error("Frontmatter YAML is not an object.");
                        }
                    }
                } catch (error) {
                    const reason = error instanceof Error ? ` ${error.message}` : "";
                    new Notice(`Не удалось безопасно проверить frontmatter.${reason} Данные не изменены.`);
                    return;
                }
                if (!canReplaceExistingBackgroundComposition(currentFrontmatter)) {
                    new Notice("Фон содержит неизвестную или повреждённую композицию. YAML не перезаписывался; сначала восстановите или мигрируйте композицию.");
                    return;
                }
                const updateResult = await runFrontmatterMutation(
                    mutateFrontmatter => this.app.fileManager.processFrontMatter(activeFile, mutateFrontmatter),
                    (frontmatter: Record<string, unknown>) => {
                        if (!canReplaceExistingBackgroundComposition(frontmatter)) {
                            throw new Error("Unknown or damaged background composition; frontmatter write aborted.");
                        }
                        // An explicit legacy-theme apply replaces a valid versioned background renderer atomically.
                        delete frontmatter['vibgyor-background'];
                        delete frontmatter['vibgyor-background-only'];
                        // Delete old properties first to help with cleanup/ordering.
                        const keysToDelete = ['page-color', 'link-color', 'accent-color', 'pen-color', 'grid-color', 'theme-id', 'theme-name', 'page-pattern', 'pattern-color', 'pattern-scale', 'theme-images'];
                        keysToDelete.forEach(k => delete frontmatter[k]);

                        // Set properties in desired order: 1. theme-name, 2. page-pattern.
                        frontmatter['theme-name'] = themeName;
                        frontmatter['page-pattern'] = pat;
                        if (patternCol) frontmatter['pattern-color'] = patternCol;
                        if (pat !== "none" && patScale !== 1.0) frontmatter['pattern-scale'] = patScale;

                        // If custom, we still need the colors to function.
                        if (this.selectedThemeId === "custom") {
                            frontmatter['page-color'] = pg;
                            frontmatter['link-color'] = lnk;
                            frontmatter['accent-color'] = acc;
                            frontmatter['pen-color'] = pen;
                            if (gridCol) frontmatter['grid-color'] = gridCol;
                        }
                    }
                );
                if (!updateResult.ok) {
                    const reason = updateResult.error instanceof Error ? ` ${updateResult.error.message}` : "";
                    new Notice(`Не удалось изменить frontmatter заметки.${reason} Данные не были успешно сохранены.`);
                    return;
                }
                new Notice("Theme rules updated!");
                this.close();
            }
        } else {
            if (!this.noteTitle) {
                new Notice("Please enter a note title.");
                return;
            }
            const fileName = normalizeNewNotePath(this.noteTitle, normalizePath);
            if (!fileName) {
                new Notice("Недопустимый путь заметки. Используйте имя или безопасный относительный путь внутри хранилища; сегменты '..', абсолютные пути и URL запрещены.");
                return;
            }
            
            const frontmatter: Record<string, string | number> = {
                "theme-name": themeName,
                "page-pattern": pat
            };
            if (patternCol) frontmatter["pattern-color"] = patternCol;
            if (pat !== "none" && patScale !== 1.0) frontmatter["pattern-scale"] = patScale;
            if (this.selectedThemeId === "custom") {
                frontmatter["page-color"] = pg;
                frontmatter["link-color"] = lnk;
                frontmatter["accent-color"] = acc;
                frontmatter["pen-color"] = pen;
                if (gridCol) frontmatter["grid-color"] = gridCol;
            }
            const fileContent = `---\n${stringifyYaml(frontmatter)}---\n\n`;

            try {
                const file = await this.app.vault.create(fileName, fileContent);
                if (file instanceof TFile) {
                    const leaf = this.app.workspace.getLeaf(false);
                    await leaf.openFile(file);
                }
                this.close();
            } catch (err) {
                new Notice("Failed to create file: " + (err as Error).message);
            }
        }
    }

    onClose() {
        this.contentEl.empty();
    }
}
