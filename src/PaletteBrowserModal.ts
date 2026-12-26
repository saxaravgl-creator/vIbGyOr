import {App, Modal, Notice, Setting} from "obsidian";
import VibgyorPlugin from "./main";
import {ThemeEntry} from "./settings";
import {removeCategoryFromCatalog, removeThemeFromCatalog} from "./paletteCatalog";

const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;

function getPreviewTextColor(background: string): string {
    const hex = HEX_COLOR.test(background) ? background.slice(1) : "f4f1e8";
    const fullHex = hex.length === 3 ? [...hex].map(char => char + char).join("") : hex;
    const channels = [0, 2, 4].map(index => parseInt(fullHex.slice(index, index + 2), 16) / 255);
    const linear = channels.map(channel =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
    const luminance = 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
    const blackContrast = (luminance + 0.05) / 0.05;
    const whiteContrast = 1.05 / (luminance + 0.05);
    return blackContrast >= whiteContrast ? "#000000" : "#ffffff";
}

class BackgroundEditorModal extends Modal {
    private name = "";
    private color = "#f4f1e8";
    private onSave: (name: string, color: string) => Promise<boolean>;

    constructor(app: App, onSave: (name: string, color: string) => Promise<boolean>) {
        super(app);
        this.onSave = onSave;
    }

    onOpen(): void {
        this.contentEl.createEl("h2", {text: "Добавить фон"});
        new Setting(this.contentEl)
            .setName("Название")
            .addText(text => text
                .setPlaceholder("Например: Тёплая бумага")
                .onChange(value => this.name = value.trim()));
        new Setting(this.contentEl)
            .setName("Цвет фона")
            .addColorPicker(picker => picker
                .setValue(this.color)
                .onChange(value => this.color = value));
        new Setting(this.contentEl)
            .addButton(button => button
                .setButtonText("Отмена")
                .onClick(() => this.close()))
            .addButton(button => button
                .setButtonText("Добавить")
                .setCta()
                .onClick(async () => {
                    if (!this.name) {
                        new Notice("Введите название фона.");
                        return;
                    }
                    if (!HEX_COLOR.test(this.color)) {
                        new Notice("Укажите корректный шестнадцатеричный цвет.");
                        return;
                    }
                    if (await this.onSave(this.name, this.color)) this.close();
                }));
    }

    onClose(): void {
        this.contentEl.empty();
    }
}

class PaletteConfirmModal extends Modal {
    private message: string;
    private resolver: ((confirmed: boolean) => void) | null = null;

    constructor(app: App, message: string) {
        super(app);
        this.message = message;
    }

    ask(): Promise<boolean> {
        return new Promise(resolve => {
            this.resolver = resolve;
            this.open();
        });
    }

    onOpen(): void {
        this.contentEl.createEl("p", {text: this.message});
        new Setting(this.contentEl)
            .addButton(button => button
                .setButtonText("Отмена")
                .onClick(() => this.finish(false)))
            .addButton(button => button
                .setButtonText("Удалить")
                .setWarning()
                .onClick(() => this.finish(true)));
    }

    private finish(confirmed: boolean): void {
        const resolve = this.resolver;
        this.resolver = null;
        this.close();
        resolve?.(confirmed);
    }

    onClose(): void {
        this.contentEl.empty();
        const resolve = this.resolver;
        this.resolver = null;
        resolve?.(false);
    }
}

export class PaletteBrowserModal extends Modal {
    private plugin: VibgyorPlugin;
    private activeCategoryId: string | null = null;
    private newCategoryName = "";

    constructor(app: App, plugin: VibgyorPlugin) {
        super(app);
        this.plugin = plugin;
        this.modalEl.addClass("vibgyor-palette-browser-modal");
    }

    onOpen(): void {
        this.render();
    }

    private render(): void {
        const {contentEl} = this;
        contentEl.empty();

        if (!this.activeCategoryId) {
            contentEl.createEl("h2", {text: "Фоны"});
            contentEl.createEl("p", {
                text: "Выберите категорию, чтобы просмотреть и применить фон заметки.",
                cls: "vibgyor-palette-description"
            });
            this.renderCategories(contentEl);
            this.renderCategoryCreator(contentEl);
            return;
        }

        const category = this.plugin.settings.themeCategories.find(item => item.id === this.activeCategoryId);
        if (!category) {
            this.activeCategoryId = null;
            this.render();
            return;
        }

        new Setting(contentEl)
            .setName(category.name)
            .addButton(button => button
                .setButtonText("← Назад")
                .onClick(() => {
                    this.activeCategoryId = null;
                    this.render();
                }));

        contentEl.createEl("p", {
            text: "Нажмите на карточку, чтобы применить фон к открытой заметке.",
            cls: "vibgyor-palette-description"
        });

        const themes = this.plugin.settings.themes.filter(theme => theme.category === category.id);
        const grid = contentEl.createDiv({cls: "vibgyor-palette-grid"});

        if (themes.length === 0) {
            grid.createEl("p", {text: "В этой категории пока нет шаблонов.", cls: "theme-empty-state"});
        }

        themes.forEach(theme => this.renderPaletteCard(grid, theme));

        new Setting(contentEl)
            .setName("Добавить фон")
            .setDesc("Создаст новый редактируемый фон в этой категории.")
            .addButton(button => button
                .setButtonText("+ Добавить фон")
                .setCta()
                .onClick(async () => this.addPalette(category.id)));
    }

    private snapshotCatalogSettings() {
        return {
            themes: [...this.plugin.settings.themes],
            archivedThemes: [...(this.plugin.settings.archivedThemes || [])],
            themeCategories: [...this.plugin.settings.themeCategories],
            removedThemeIds: [...this.plugin.settings.removedThemeIds],
            removedCategoryIds: [...this.plugin.settings.removedCategoryIds]
        };
    }

    private async persistCatalogChanges(
        snapshot: ReturnType<PaletteBrowserModal["snapshotCatalogSettings"]>,
        successMessage: string
    ): Promise<boolean> {
        try {
            await this.plugin.saveSettings();
            new Notice(successMessage);
            return true;
        } catch (error) {
            this.plugin.settings.themes = snapshot.themes;
            this.plugin.settings.archivedThemes = snapshot.archivedThemes;
            this.plugin.settings.themeCategories = snapshot.themeCategories;
            this.plugin.settings.removedThemeIds = snapshot.removedThemeIds;
            this.plugin.settings.removedCategoryIds = snapshot.removedCategoryIds;
            const reason = error instanceof Error ? ` ${error.message}` : "";
            new Notice(`Не удалось сохранить изменения.${reason} Изменения отменены; попробуйте ещё раз.`);
            return false;
        }
    }

    private renderCategories(container: HTMLElement): void {
        const list = container.createDiv({cls: "vibgyor-category-list"});
        this.plugin.settings.themeCategories.forEach(category => {
            const count = this.plugin.settings.themes.filter(theme => theme.category === category.id).length;
            const row = new Setting(list)
                .setName(category.name)
                .setDesc(`${count} фонов`)
                .addButton(button => button
                    .setButtonText("Открыть")
                    .onClick(() => {
                        this.activeCategoryId = category.id;
                        this.render();
                    }));

            row.addButton(button => button
                .setButtonText("Удалить")
                .setWarning()
                .onClick(() => {
                    void this.deleteCategory(category.id, category.name);
                }));
        });
    }

    private renderCategoryCreator(container: HTMLElement): void {
        new Setting(container)
            .setName("Новая категория")
            .setDesc("Категории можно добавлять и удалять без изменения кода.")
            .addText(text => text
                .setPlaceholder("Например: Пастельные")
                .onChange(value => this.newCategoryName = value.trim()))
            .addButton(button => button
                .setButtonText("Создать")
                .setCta()
                .onClick(async () => {
                    const name = this.newCategoryName.trim();
                    if (!name) {
                        new Notice("Введите название категории.");
                        return;
                    }
                    if (this.plugin.settings.themeCategories.some(item => item.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
                        new Notice("Категория с таким названием уже существует.");
                        return;
                    }
                    const snapshot = this.snapshotCatalogSettings();
                    const id = this.createId(name);
                    this.plugin.settings.themeCategories.push({id, name});
                    if (!(await this.persistCatalogChanges(snapshot, "Категория создана."))) {
                        this.render();
                        return;
                    }
                    this.newCategoryName = "";
                    this.render();
                }));
    }

    private renderPaletteCard(parent: HTMLElement, theme: ThemeEntry): void {
        const card = parent.createDiv({cls: "vibgyor-palette-card"});
        const preview = card.createEl("button", {
            cls: "vibgyor-palette-preview",
            attr: {type: "button", "aria-label": `Применить фон ${theme.name}`}
        });
        const previewText = getPreviewTextColor(theme.pageColor);
        preview.style.backgroundColor = theme.pageColor;
        preview.style.color = previewText;
        preview.style.borderColor = previewText;

        preview.createEl("span", {text: "Заголовок", cls: "vibgyor-preview-heading"});
        preview.createEl("span", {text: "Подзаголовок", cls: "vibgyor-preview-title"});
        preview.createEl("span", {text: "Пример обычного текста на выбранном фоне.", cls: "vibgyor-preview-text"});
        preview.addEventListener("click", () => void this.applyPalette(theme));

        const footer = card.createDiv({cls: "vibgyor-palette-card-footer"});
        footer.createEl("span", {text: theme.name, cls: "vibgyor-palette-name"});
        const remove = footer.createEl("button", {text: "Удалить", cls: "vibgyor-palette-delete"});
        remove.type = "button";
        remove.addEventListener("click", event => {
            event.stopPropagation();
            void this.deletePalette(theme);
        });
    }

    private async confirmDeletion(message: string): Promise<boolean> {
        return new PaletteConfirmModal(this.app, message).ask();
    }

    private async deleteCategory(categoryId: string, categoryName: string): Promise<void> {
        const backgroundCount = this.plugin.settings.themes.filter(theme => theme.category === categoryId).length;
        const confirmed = await this.confirmDeletion(
            `Удалить категорию «${categoryName}» и ${backgroundCount} фонов из каталога? Уже оформленные заметки не изменятся.`
        );
        if (!confirmed) return;
        const snapshot = this.snapshotCatalogSettings();
        removeCategoryFromCatalog(this.plugin.settings, categoryId);
        if (!(await this.persistCatalogChanges(snapshot, "Категория удалена."))) {
            this.render();
            return;
        }
        this.render();
    }

    private async deletePalette(theme: ThemeEntry): Promise<void> {
        const confirmed = await this.confirmDeletion(`Удалить фон «${theme.name}» из каталога?`);
        if (!confirmed) return;
        const snapshot = this.snapshotCatalogSettings();
        if (!removeThemeFromCatalog(this.plugin.settings, theme.id)) return;
        if (!(await this.persistCatalogChanges(snapshot, "Фон удалён из каталога."))) {
            this.render();
            return;
        }
        this.render();
    }

    private async addPalette(categoryId: string): Promise<void> {
        new BackgroundEditorModal(this.app, async (name, color) => {
            if (this.plugin.settings.themes.some(theme =>
                theme.category === categoryId && theme.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
            )) {
                new Notice("Фон с таким названием уже есть в этой категории.");
                return false;
            }
            const snapshot = this.snapshotCatalogSettings();
            const theme: ThemeEntry = {
                id: this.createId(name),
                name,
                category: categoryId,
                pageColor: color,
                // Legacy fields remain in the stored type for old ThemeModal compatibility.
                // The background catalog never applies or writes these values to notes.
                linkColor: "#315f9b",
                accentColor: "#b46a35",
                penColor: "#292b30",
                isPreset: false,
                isBackgroundOnly: true
            };
            this.plugin.settings.themes.push(theme);
            if (!(await this.persistCatalogChanges(snapshot, "Фон добавлен."))) return false;
            this.render();
            return true;
        }).open();
    }

    private async applyPalette(theme: ThemeEntry): Promise<void> {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension.toLowerCase() !== "md") {
            new Notice("Откройте Markdown-заметку, чтобы применить фон.");
            return;
        }

        try {
            await this.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
                // The new catalog owns only the page background. Preserve all legacy
                // properties and pattern settings already present on the note.
                frontmatter["page-color"] = theme.pageColor;
                frontmatter["vibgyor-background-only"] = true;
            });
        } catch (error) {
            const reason = error instanceof Error ? ` ${error.message}` : "";
            new Notice(`Не удалось применить фон.${reason} Проверьте доступ к заметке и повторите попытку.`);
            return;
        }

        this.plugin.applyThemeToLeaf(file);
        new Notice(`Фон «${theme.name}» применён к заметке.`);
        this.close();
    }

    private createId(value: string): string {
        const slug = value.toLowerCase()
            .replace(/[^a-z0-9а-яё]+/gi, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 32) || "category";
        let attempt = 0;
        let id = "";
        do {
            id = slug + "-" + (Date.now() + attempt).toString(36);
            attempt += 1;
        } while (
            this.plugin.settings.themes.some(theme => theme.id === id) ||
            this.plugin.settings.themeCategories.some(category => category.id === id)
        );
        return id;
    }

    onClose(): void {
        this.contentEl.empty();
    }
}
