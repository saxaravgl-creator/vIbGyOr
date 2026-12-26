import {App, Modal, Notice, Setting} from "obsidian";
import VibgyorPlugin from "./main";
import {ThemeEntry} from "./settings";

type PaletteColors = {
    background: string;
    text: string;
    muted: string;
    accent: string;
    link: string;
    link_hover: string;
    border: string;
};

function mixHex(foreground: string, background: string, amount: number): string {
    const normalize = (value: string) => {
        const hex = value.replace("#", "");
        const full = hex.length === 3 ? [...hex].map(char => char + char).join("") : hex;
        return [0, 2, 4].map(index => parseInt(full.slice(index, index + 2), 16));
    };
    const a = normalize(foreground);
    const b = normalize(background);
    return "#" + a.map((channel, index) =>
        Math.round(channel * amount + (b[index] ?? 0) * (1 - amount)).toString(16).padStart(2, "0")
    ).join("");
}

function toBridgeColors(theme: ThemeEntry): PaletteColors {
    return {
        background: theme.pageColor,
        text: theme.penColor,
        muted: mixHex(theme.penColor, theme.pageColor, 0.62),
        accent: theme.accentColor,
        link: theme.linkColor,
        link_hover: theme.accentColor,
        border: mixHex(theme.penColor, theme.pageColor, 0.24),
    };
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
            .setName("Добавить шаблон")
            .setDesc("Создаст новый редактируемый фон в этой категории.")
            .addButton(button => button
                .setButtonText("+ Добавить фон")
                .setCta()
                .onClick(async () => this.addPalette(category.id)));
    }

    private renderCategories(container: HTMLElement): void {
        const list = container.createDiv({cls: "vibgyor-category-list"});
        this.plugin.settings.themeCategories.forEach(category => {
            const count = this.plugin.settings.themes.filter(theme => theme.category === category.id).length;
            const row = new Setting(list)
                .setName(category.name)
                .setDesc(`${count} шаблон(ов)`)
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
                    const id = this.createId(name);
                    if (this.plugin.settings.themeCategories.some(item => item.id === id)) {
                        new Notice("Такая категория уже существует.");
                        return;
                    }
                    this.plugin.settings.themeCategories.push({id, name});
                    await this.plugin.saveSettings();
                    this.newCategoryName = "";
                    new Notice("Категория создана.");
                    this.render();
                }));
    }

    private renderPaletteCard(parent: HTMLElement, theme: ThemeEntry): void {
        const card = parent.createDiv({cls: "vibgyor-palette-card"});
        const preview = card.createEl("button", {
            cls: "vibgyor-palette-preview",
            attr: {type: "button", "aria-label": `Применить палитру ${theme.name}`}
        });
        preview.style.backgroundColor = theme.pageColor;
        preview.style.color = theme.penColor;
        preview.style.borderColor = mixHex(theme.penColor, theme.pageColor, 0.24);

        const heading = preview.createEl("span", {text: "Aa", cls: "vibgyor-preview-heading"});
        heading.style.color = theme.accentColor;
        preview.createEl("span", {text: "Заголовок", cls: "vibgyor-preview-title"});
        preview.createEl("span", {text: "Текст заметки", cls: "vibgyor-preview-text"});
        const link = preview.createEl("span", {text: "Ссылка", cls: "vibgyor-preview-link"});
        link.style.color = theme.linkColor;
        preview.createEl("span", {text: "────────", cls: "vibgyor-preview-rule"});
        preview.createEl("span", {text: "Важная мысль", cls: "vibgyor-preview-muted"})
            .style.color = mixHex(theme.penColor, theme.pageColor, 0.62);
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
        const confirmed = await this.confirmDeletion(
            `Удалить категорию «${categoryName}» и все её шаблоны из каталога? Уже оформленные заметки не изменятся.`
        );
        if (!confirmed) return;
        const removedIds = new Set(
            this.plugin.settings.themes
                .filter(theme => theme.category === categoryId)
                .map(theme => theme.id)
        );
        this.plugin.settings.themes = this.plugin.settings.themes.filter(theme => !removedIds.has(theme.id));
        this.plugin.settings.removedThemeIds = [...new Set([
            ...this.plugin.settings.removedThemeIds,
            ...removedIds
        ])];
        this.plugin.settings.themeCategories = this.plugin.settings.themeCategories.filter(item => item.id !== categoryId);
        this.plugin.settings.removedCategoryIds = [...new Set([
            ...this.plugin.settings.removedCategoryIds,
            categoryId
        ])];
        await this.plugin.saveSettings();
        new Notice("Категория удалена.");
        this.render();
    }

    private async deletePalette(theme: ThemeEntry): Promise<void> {
        const confirmed = await this.confirmDeletion(`Удалить шаблон «${theme.name}» из каталога?`);
        if (!confirmed) return;
        this.plugin.settings.themes = this.plugin.settings.themes.filter(item => item.id !== theme.id);
        this.plugin.settings.removedThemeIds = [...new Set([...this.plugin.settings.removedThemeIds, theme.id])];
        await this.plugin.saveSettings();
        new Notice("Шаблон удалён.");
        this.render();
    }

    private async addPalette(categoryId: string): Promise<void> {
        const theme: ThemeEntry = {
            id: this.createId("palette"),
            name: "Новый фон",
            category: categoryId,
            pageColor: "#f4f1e8",
            linkColor: "#315f9b",
            accentColor: "#b46a35",
            penColor: "#292b30",
            isPreset: false
        };
        this.plugin.settings.themes.push(theme);
        await this.plugin.saveSettings();
        new Notice("Шаблон добавлен. Цвета и название можно изменить в настройках плагина.");
        this.render();
    }

    private async applyPalette(theme: ThemeEntry): Promise<void> {
        const file = this.app.workspace.getActiveFile();
        if (!file) {
            new Notice("Сначала откройте заметку.");
            return;
        }

        const colors = toBridgeColors(theme);
        this.plugin.settings.noteCssBridgeEnabled = true;
        await this.plugin.saveSettings();

        await this.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
            frontmatter.vibgyor_note = {schema: 1, colors};

            // Keep the existing VIBGYOR renderer working too (including its page patterns).
            frontmatter["theme-id"] = theme.id;
            frontmatter["theme-name"] = theme.name;
            frontmatter["page-color"] = theme.pageColor;
            frontmatter["link-color"] = theme.linkColor;
            frontmatter["accent-color"] = theme.accentColor;
            frontmatter["pen-color"] = theme.penColor;
            if (theme.pagePattern) frontmatter["page-pattern"] = theme.pagePattern;
            else delete frontmatter["page-pattern"];
            if (theme.patternColor) frontmatter["pattern-color"] = theme.patternColor;
            else delete frontmatter["pattern-color"];
            if (theme.gridColor) frontmatter["grid-color"] = theme.gridColor;
            else delete frontmatter["grid-color"];
            if (theme.patternScale !== undefined) frontmatter["pattern-scale"] = theme.patternScale;
            else delete frontmatter["pattern-scale"];
        });

        this.plugin.refreshNoteCssBridge();
        new Notice(`Фон «${theme.name}» применён к заметке.`);
        this.close();
    }

    private createId(value: string): string {
        const slug = value.toLowerCase()
            .replace(/[^a-z0-9а-яё]+/gi, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 32) || "category";
        return `${slug}-${Date.now().toString(36)}`;
    }

    onClose(): void {
        this.contentEl.empty();
    }
}
