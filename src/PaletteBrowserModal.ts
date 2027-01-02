import {App, Modal, Notice, Setting} from "obsidian";
import VibgyorPlugin from "./main";
import {ThemeEntry, isBackgroundCatalogEntry} from "./settings";
import {createBackgroundCatalogEntry, createUniqueCatalogId, persistCatalogMutation, removeCategoryFromCatalog, removeThemeFromCatalog, writeBackgroundToNote} from "./paletteCatalog";
import {BACKGROUND_PATTERNS, BACKGROUND_PATTERN_FAMILY_LABELS, isBackgroundPatternId} from "./backgroundPatterns";
import {createBackgroundLayer, normalizeBackgroundComposition, applyBackgroundCompositionStyles, setBackgroundLayerKind} from "./backgroundComposition";
import type {BackgroundComposition, BackgroundLayer} from "./backgroundComposition";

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
    private layers: BackgroundLayer[] = [];
    private onSave: (name: string, color: string, composition?: BackgroundComposition) => Promise<boolean>;
    private initial?: ThemeEntry;
    private invalidInitialComposition = false;

    constructor(
        app: App,
        onSave: (name: string, color: string, composition?: BackgroundComposition) => Promise<boolean>,
        initial?: ThemeEntry
    ) {
        super(app);
        this.onSave = onSave;
        this.initial = initial;
        this.name = initial?.name ?? "";
        this.color = initial?.pageColor ?? "#f4f1e8";
        const saved = normalizeBackgroundComposition(initial?.backgroundComposition);
        const hasSavedComposition = initial?.backgroundComposition !== undefined;
        const hasLegacyPattern = initial?.pagePattern !== undefined && initial.pagePattern !== "";
        const unknownLegacyPattern = hasLegacyPattern && !isBackgroundPatternId(initial.pagePattern ?? "");
        this.invalidInitialComposition = (hasSavedComposition && !saved) || unknownLegacyPattern;
        this.layers = saved ? saved.layers.map(layer => ({...layer})) : [];
        if (initial && !saved && hasLegacyPattern && typeof initial.pagePattern === "string" && isBackgroundPatternId(initial.pagePattern)) {
            const legacyPatternColor = initial.patternColor;
            const legacyLayer = createBackgroundLayer(
                "pattern",
                initial.pagePattern,
                typeof legacyPatternColor === "string" && HEX_COLOR.test(legacyPatternColor)
                    ? legacyPatternColor
                    : getPreviewTextColor(this.color)
            );
            const legacyScale = Number(initial.patternScale);
            legacyLayer.scale = Number.isFinite(legacyScale)
                ? Math.min(5, Math.max(0.2, legacyScale))
                : 1;
            this.layers = [legacyLayer];
        }
    }

    onOpen(): void {
        this.contentEl.createEl("h2", {text: this.initial ? "Редактировать фон" : "Добавить фон"});
        new Setting(this.contentEl)
            .setName("Название")
            .addText(text => text
                .setValue(this.name)
                .setPlaceholder("Например: Тёплая бумага")
                .onChange(value => this.name = value.trim()));
        new Setting(this.contentEl)
            .setName("Цвет основы")
            .setDesc("Базовый цвет заметки. Слои накладываются поверх него.")
            .addColorPicker(picker => picker
                .setValue(this.color)
                .onChange(value => { this.color = value; this.updatePreview(); }));

        this.renderLayers();
        if (this.invalidInitialComposition) {
            this.contentEl.createEl("p", {text: "Сохранённый фон содержит неизвестную или повреждённую схему либо старый неизвестный узор. Редактирование заблокировано, чтобы не потерять данные.", cls: "mod-warning"});
        }
        new Setting(this.contentEl)
            .setName("Добавить слой")
            .setDesc("Количество слоёв не ограничено форматом композиции.")
            .addButton(button => button
                .setButtonText("+ Добавить слой")
                .setCta()
                .onClick(() => {
                    this.layers.push(createBackgroundLayer("pattern", "dotted", getPreviewTextColor(this.color)));
                    this.renderLayers();
                }));
        new Setting(this.contentEl)
            .addButton(button => button
                .setButtonText("Отмена")
                .onClick(() => this.close()))
            .addButton(button => button
                .setButtonText(this.initial ? "Сохранить" : "Добавить")
                .setCta()
                .onClick(async () => {
                    if (this.invalidInitialComposition) {
                        new Notice("Нельзя перезаписать неизвестную схему композиции. Сначала требуется отдельная миграция.");
                        return;
                    }
                    if (!this.name.trim()) {
                        new Notice("Введите название фона.");
                        return;
                    }
                    if (!HEX_COLOR.test(this.color)) {
                        new Notice("Укажите корректный шестнадцатеричный цвет.");
                        return;
                    }
                    const raw = this.layers.length ? {version: 1 as const, layers: this.layers} : undefined;
                    const composition = raw ? normalizeBackgroundComposition(raw) : undefined;
                    if (raw && !composition) {
                        new Notice("Не удалось проверить параметры композиции. Проверьте слои и повторите попытку.");
                        return;
                    }
                    if (await this.onSave(this.name.trim(), this.color, composition)) this.close();
                }));
    }

    private renderLayers(): void {
        const editor = this.contentEl.querySelector<HTMLElement>(".vibgyor-background-layer-editor") ??
            this.contentEl.createDiv({cls: "vibgyor-background-layer-editor"});
        const active = editor.contains(editor.ownerDocument.activeElement) ? editor.ownerDocument.activeElement as HTMLElement : null;
        const focusedKey = active?.getAttribute("data-vibgyor-focus-key") ?? null;
        editor.empty();
        editor.createEl("h3", {text: `Слои композиции (${this.layers.length})`});
        editor.createEl("p", {
            text: "Слои накладываются по порядку: верхние элементы списка рисуются поверх нижних.",
            cls: "vibgyor-palette-description"
        });
        const preview = editor.createDiv({cls: "vibgyor-background-composition-preview"});
        preview.setAttribute("role", "img");
        preview.setAttribute("aria-label", "Живой предпросмотр композиции фона");
        preview.createSpan({text: "Предпросмотр заметки", cls: "vibgyor-background-preview-label"});
        const list = editor.createDiv({cls: "vibgyor-background-layer-list"});
        if (this.layers.length > 12) {
            editor.createEl("p", {text: "Много слоёв могут замедлить прокрутку на мобильных устройствах. Формат не ограничивает их количество.", cls: "mod-warning"});
        }
        if (this.layers.length === 0) {
            list.createEl("p", {text: "Пока только базовый цвет. Добавьте слой, чтобы создать узор или световой эффект.", cls: "theme-empty-state"});
        }

        this.layers.forEach((layer, index) => {
            const row = list.createDiv({cls: "vibgyor-background-layer"});
            const header = row.createDiv({cls: "vibgyor-background-layer-header"});
            header.createEl("strong", {text: `Слой ${index + 1}`});
            const actions = header.createDiv({cls: "vibgyor-background-layer-actions"});
            const action = (label: string, title: string, callback: () => void, disabled = false) => {
                const button = actions.createEl("button", {
                    text: label,
                    attr: {type: "button", title, "aria-label": title}
                });
                button.disabled = disabled;
                button.setAttribute("data-vibgyor-focus-key", `action:${layer.id}:${title}`);
                button.addEventListener("click", callback);
            };
            action("↑", "Переместить выше", () => this.moveLayer(index, -1), index === 0);
            action("↓", "Переместить ниже", () => this.moveLayer(index, 1), index === this.layers.length - 1);
            action("Копия", "Дублировать слой", () => {
                const duplicate = {...layer, id: createBackgroundLayer().id};
                this.layers.splice(index + 1, 0, duplicate);
                this.renderLayers();
            });
            action("Удалить", "Удалить слой", () => {
                this.layers.splice(index, 1);
                this.renderLayers();
            });

            const field = (label: string): HTMLElement => {
                const wrapper = row.createDiv({cls: "vibgyor-background-layer-field"});
                // Nest each native control in its label so assistive technology
                // receives a programmatic name without relying on visual proximity.
                return wrapper.createEl("label", {text: label});
            };
            const select = (wrapper: HTMLElement, value: string, options: Array<[string, string]>, onChange: (value: string) => void) => {
                const input = wrapper.createEl("select");
                input.setAttribute("data-vibgyor-focus-key", `field:${layer.id}:${wrapper.textContent?.trim() ?? "select"}`);
                options.forEach(([optionValue, label]) => input.createEl("option", {value: optionValue, text: label}));
                input.value = value;
                input.addEventListener("change", () => onChange(input.value));
                return input;
            };
            const range = (wrapper: HTMLElement, value: number, min: number, max: number, step: number, onChange: (value: number) => void, suffix = "") => {
                const input = wrapper.createEl("input", {attr: {type: "range", min: String(min), max: String(max), step: String(step), value: String(value)}});
                input.setAttribute("data-vibgyor-focus-key", `field:${layer.id}:${wrapper.textContent?.trim() ?? "range"}`);
                const output = wrapper.createSpan({text: `${value}${suffix}`});
                input.addEventListener("input", () => {
                    const next = Number(input.value);
                    output.setText(`${next}${suffix}`);
                    onChange(next);
                    this.updatePreview();
                });
                return input;
            };

            if (layer.kind === "css") {
                row.createEl("p", {
                    text: "Исходный CSS-слой классического фона (280) доступен только для просмотра. Тип и геометрия защищены от случайного изменения.",
                    cls: "vibgyor-palette-description"
                });
                row.createEl("pre", {
                    text: [
                        `cssImage: ${layer.cssImage ?? ""}`,
                        `cssSize: ${layer.cssSize ?? ""}`,
                        `cssPosition: ${layer.cssPosition ?? ""}`,
                        `cssRepeat: ${layer.cssRepeat ?? ""}`
                    ].join("\\n"),
                    cls: "vibgyor-legacy-css-readonly"
                });
                return;
            }

            const layerTypeOptions: Array<[string, string]> = [
                ["pattern", "Узор"],
                ["linear-gradient", "Линейный градиент"],
                ["radial-gradient", "Световое пятно"]
            ];
            select(field("Тип слоя"), layer.kind, layerTypeOptions, value => {
                setBackgroundLayerKind(layer, value as BackgroundLayer["kind"]);
                this.renderLayers();
            });

            if (layer.kind === "pattern") {
                select(field("Узор"), layer.patternId ?? "dotted",
                    BACKGROUND_PATTERNS.map(pattern => [
                        pattern.id,
                        `${BACKGROUND_PATTERN_FAMILY_LABELS[pattern.family]} · ${pattern.name}`
                    ] as [string, string]),
                    value => {
                        if (isBackgroundPatternId(value)) { layer.patternId = value; this.updatePreview(); }
                    });
            }

            const enabledField = field("Видимость слоя");
            const enabledInput = enabledField.createEl("input", {attr: {type: "checkbox"}});
            enabledInput.setAttribute("data-vibgyor-focus-key", `field:${layer.id}:Видимость слоя`);
            enabledInput.checked = layer.enabled;
            enabledInput.addEventListener("change", () => { layer.enabled = enabledInput.checked; this.updatePreview(); });
            const colorField = field("Цвет слоя");
            const colorInput = colorField.createEl("input", {attr: {type: "color", value: layer.color}});
            colorInput.setAttribute("data-vibgyor-focus-key", `field:${layer.id}:Цвет слоя`);
            colorInput.value = layer.color;
            colorInput.addEventListener("input", () => { layer.color = colorInput.value; this.updatePreview(); });
            range(field("Непрозрачность"), layer.opacity, 0, 100, 1, value => layer.opacity = value, "%");
            range(field("Масштаб"), layer.scale, 0.2, 5, 0.1, value => layer.scale = value, "×");
            if (layer.kind === "linear-gradient") {
                range(field("Угол"), layer.angle, 0, 360, 1, value => layer.angle = value, "°");
            }
            if (layer.kind === "radial-gradient" ||
                (layer.kind === "pattern" && layer.patternId === "radial-light")) {
                range(field("Позиция по горизонтали"), layer.positionX, 0, 100, 1, value => layer.positionX = value, "%");
                range(field("Позиция по вертикали"), layer.positionY, 0, 100, 1, value => layer.positionY = value, "%");
            }
            select(field("Смешивание"), layer.blendMode, [
                ["normal", "Обычное"],
                ["multiply", "Умножение"],
                ["screen", "Осветление"],
                ["overlay", "Перекрытие"],
                ["soft-light", "Мягкий свет"]
            ], value => { layer.blendMode = value as BackgroundLayer["blendMode"]; this.updatePreview(); });
        });
        this.updatePreview();
        if (focusedKey) {
            const nextFocus = Array.from(editor.querySelectorAll<HTMLElement>("[data-vibgyor-focus-key]"))
                .find(element => element.getAttribute("data-vibgyor-focus-key") === focusedKey);
            (nextFocus ?? editor.querySelector<HTMLElement>("[data-vibgyor-focus-key]"))?.focus();
        }
    }

    private updatePreview(): void {
        const preview = this.contentEl.querySelector<HTMLElement>(".vibgyor-background-composition-preview");
        if (!preview) return;
        preview.style.backgroundColor = this.color;
        applyBackgroundCompositionStyles(preview, this.layers.length ? {version: 1, layers: this.layers} : undefined);
    }

    private moveLayer(index: number, direction: -1 | 1): void {
        const target = index + direction;
        if (target < 0 || target >= this.layers.length) return;
        [this.layers[index], this.layers[target]] = [this.layers[target]!, this.layers[index]!];
        this.renderLayers();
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
            .addButton(button => {
                button.setButtonText("Удалить").onClick(() => this.finish(true));
                button.buttonEl.classList.add("mod-warning");
            });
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

        const category = this.plugin.settings.themeCategories.find(item =>
            item.id === this.activeCategoryId && !this.plugin.settings.removedCategoryIds.includes(item.id)
        );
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

        const themes = this.plugin.settings.themes.filter(theme =>
            theme.category === category.id && isBackgroundCatalogEntry(theme)
        );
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

    private async persistCatalogChanges(
        mutate: () => void,
        successMessage: string
    ): Promise<boolean> {
        let saveError: unknown;
        const saved = await persistCatalogMutation(
            this.plugin.settings,
            mutate,
            () => this.plugin.saveSettings(),
            error => saveError = error
        );
        if (saved) {
            new Notice(successMessage);
            return true;
        }
        const reason = saveError instanceof Error ? ` ${saveError.message}` : "";
        new Notice(`Не удалось сохранить изменения.${reason} Изменения отменены; попробуйте ещё раз.`);
        return false;
    }

    private renderCategories(container: HTMLElement): void {
        const list = container.createDiv({cls: "vibgyor-category-list"});
        this.plugin.settings.themeCategories
            .filter(category => !this.plugin.settings.removedCategoryIds.includes(category.id))
            .forEach(category => {
            const count = this.plugin.settings.themes.filter(theme =>
                theme.category === category.id && isBackgroundCatalogEntry(theme)
            ).length;
            const row = new Setting(list)
                .setName(category.name)
                .setDesc(`${count} фонов`)
                .addButton(button => button
                    .setButtonText("Открыть")
                    .onClick(() => {
                        this.activeCategoryId = category.id;
                        this.render();
                    }));

            row.addButton(button => {
                button.setButtonText("Удалить").onClick(() => {
                    void this.deleteCategory(category.id, category.name);
                });
                button.buttonEl.classList.add("mod-warning");
            });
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
                    if (this.plugin.settings.themeCategories.some(item =>
                        !this.plugin.settings.removedCategoryIds.includes(item.id) &&
                        item.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
                    )) {
                        new Notice("Категория с таким названием уже существует.");
                        return;
                    }
                    if (!(await this.persistCatalogChanges(() => {
                        const id = this.createId(name);
                        this.plugin.settings.themeCategories.push({id, name});
                    }, "Категория создана."))) {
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
        if (theme.backgroundComposition) {
            applyBackgroundCompositionStyles(preview, theme.backgroundComposition);
        } else if (theme.pagePattern) {
            preview.classList.add(`pattern-${theme.pagePattern}`);
            const approximateLegacyPatterns = new Set(["cosmos", "stars", "waves", "maze", "circuit"]);
            const previewDescription = approximateLegacyPatterns.has(theme.pagePattern)
                ? "; предпросмотр приблизительный, итоговый узор может отличаться"
                : "";
            preview.setAttribute("aria-label", `Применить фон ${theme.name}, узор: ${theme.pagePattern}${previewDescription}`);
            if (approximateLegacyPatterns.has(theme.pagePattern)) {
                preview.setAttribute("title", "Приблизительный предпросмотр. Итоговый узор отрисовывается в заметке.");
            }
            preview.style.setProperty("--note-pattern-color", previewText);
            preview.style.setProperty("--note-grid-color", previewText);
        }
        preview.style.backgroundColor = theme.pageColor;
        preview.style.color = previewText;
        preview.style.borderColor = previewText;
        preview.createSpan({text: "Заголовок", cls: "vibgyor-preview-heading"});
        preview.createSpan({text: "Подзаголовок", cls: "vibgyor-preview-title"});
        preview.createSpan({text: "Пример обычного текста на выбранном фоне.", cls: "vibgyor-preview-text"});
        preview.addEventListener("click", () => void this.applyPalette(theme));

        const footer = card.createDiv({cls: "vibgyor-palette-card-footer"});
        footer.createSpan({text: theme.name, cls: "vibgyor-palette-name"});
        const edit = footer.createEl("button", {text: "Изменить", cls: "vibgyor-palette-edit"});
        edit.type = "button";
        edit.addEventListener("click", event => {
            event.stopPropagation();
            void this.editPalette(theme);
        });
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
        const backgroundCount = this.plugin.settings.themes.filter(theme =>
            theme.category === categoryId && isBackgroundCatalogEntry(theme)
        ).length;
        const confirmed = await this.confirmDeletion(
            `Удалить категорию «${categoryName}» и ${backgroundCount} фонов из каталога? Уже оформленные заметки не изменятся.`
        );
        if (!confirmed) return;
        if (!(await this.persistCatalogChanges(
            () => { removeCategoryFromCatalog(this.plugin.settings, categoryId); },
            "Категория удалена."
        ))) {
            this.render();
            return;
        }
        this.render();
    }

    private async deletePalette(theme: ThemeEntry): Promise<void> {
        const confirmed = await this.confirmDeletion(`Удалить фон «${theme.name}» из каталога?`);
        if (!confirmed) return;
        if (!this.plugin.settings.themes.some(item => item.id === theme.id)) return;
        if (!(await this.persistCatalogChanges(
            () => { removeThemeFromCatalog(this.plugin.settings, theme.id); },
            "Фон удалён из каталога."
        ))) {
            this.render();
            return;
        }
        this.render();
    }

    private async addPalette(categoryId: string): Promise<void> {
        new BackgroundEditorModal(this.app, async (name, color, composition) => {
            if (this.plugin.settings.themes.some(theme =>
                isBackgroundCatalogEntry(theme) &&
                theme.category === categoryId &&
                theme.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
            )) {
                new Notice("Фон с таким названием уже есть в этой категории.");
                return false;
            }
            if (!this.plugin.settings.themeCategories.some(category =>
                category.id === categoryId && !this.plugin.settings.removedCategoryIds.includes(category.id)
            )) {
                new Notice("Категория больше не существует. Обновите каталог и повторите попытку.");
                return false;
            }
            const theme = createBackgroundCatalogEntry(
                this.createId(name), name, categoryId, color, undefined, composition
            ) as ThemeEntry;
            if (!(await this.persistCatalogChanges(
                () => { this.plugin.settings.themes.push(theme); },
                "Фон добавлен."
            ))) return false;
            this.render();
            return true;
        }).open();
    }

    private async editPalette(theme: ThemeEntry): Promise<void> {
        new BackgroundEditorModal(this.app, async (name, color, composition) => {
            const currentIndex = this.plugin.settings.themes.findIndex(item =>
                item.id === theme.id && isBackgroundCatalogEntry(item)
            );
            if (currentIndex < 0) {
                new Notice("Этот фон больше не найден в каталоге.");
                return false;
            }
            if (this.plugin.settings.themes.some(item =>
                item.id !== theme.id &&
                isBackgroundCatalogEntry(item) &&
                item.category === theme.category &&
                item.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
            )) {
                new Notice("Фон с таким названием уже есть в этой категории.");
                return false;
            }
            const updated = {
                ...this.plugin.settings.themes[currentIndex]!,
                name,
                pageColor: color,
                pagePattern: undefined,
                backgroundComposition: composition
            } as ThemeEntry;
            if (!(await this.persistCatalogChanges(
                () => { this.plugin.settings.themes[currentIndex] = updated; },
                "Фон обновлён."
            ))) return false;
            this.render();
            return true;
        }, theme).open();
    }

    private async applyPalette(theme: ThemeEntry): Promise<void> {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension.toLowerCase() !== "md") {
            new Notice("Откройте Markdown-заметку, чтобы применить фон.");
            return;
        }

        const composition = theme.backgroundComposition === undefined
            ? undefined
            : normalizeBackgroundComposition(theme.backgroundComposition);
        if (theme.backgroundComposition !== undefined && !composition) {
            new Notice("Композиция фона повреждена или использует неизвестную версию. Фон не применён, данные заметки не изменены.");
            return;
        }

        try {
            await writeBackgroundToNote(
                mutate => this.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => mutate(frontmatter)),
                theme.pageColor,
                theme.pagePattern,
                composition
            );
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
        return createUniqueCatalogId(value, this.plugin.settings);
    }

    onClose(): void {
        this.contentEl.empty();
    }
}
