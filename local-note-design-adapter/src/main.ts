import { MarkdownView, Plugin, TFile } from "obsidian";
import { applyNoteDesign, clearNoteDesign } from "./colorAdapter.mjs";

export default class LocalNoteDesignAdapter extends Plugin {
  async onload() {
    this.registerEvent(this.app.workspace.on("file-open", (file) => {
      if (file) this.applyFile(file);
      else this.refreshAll();
    }));
    this.registerEvent(this.app.metadataCache.on("changed", (file) => this.applyFile(file)));
    this.app.workspace.onLayoutReady(() => this.refreshAll());
  }

  onunload() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf.view instanceof MarkdownView) clearNoteDesign(this.getTargets(leaf.view));
    });
  }

  private getTargets(view: MarkdownView): HTMLElement[] {
    const targets = new Set<HTMLElement>();
    view.containerEl.querySelectorAll<HTMLElement>(
      ".view-content, .markdown-preview-view, .markdown-source-view, .cm-editor"
    ).forEach((element) => targets.add(element));
    return [...targets];
  }

  private applyFile(file: TFile) {
    const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (!(leaf.view instanceof MarkdownView)) return;
      const view = leaf.view;
      if (view.file?.path === file.path) applyNoteDesign(this.getTargets(view), frontmatter);
    });
  }

  private refreshAll() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (!(leaf.view instanceof MarkdownView)) return;
      const view = leaf.view;
      if (!view.file) {
        clearNoteDesign(this.getTargets(view));
        return;
      }
      applyNoteDesign(
        this.getTargets(view),
        this.app.metadataCache.getFileCache(view.file)?.frontmatter
      );
    });
  }
}