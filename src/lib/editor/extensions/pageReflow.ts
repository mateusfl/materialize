import { Extension } from "@tiptap/core";
import {
	isHistoryTransaction,
	redo as pmRedo,
	undo as pmUndo,
} from "@tiptap/pm/history";
import { Plugin } from "@tiptap/pm/state";
import { PAGE_REFLOW_META } from "../utils/pageGeometry";
import {
	isPageReflowSuppressed,
	schedulePageReflow,
	suppressPageReflow,
} from "../utils/pageReflow";

export const PageReflow = Extension.create({
	name: "pageReflow",

	onCreate() {
		schedulePageReflow(this.editor, { recordHistory: false });
	},

	addProseMirrorPlugins() {
		const editor = this.editor;

		return [
			new Plugin({
				view(editorView) {
					const requestReflowForImage = (img: HTMLImageElement) => {
						if (!editorView.dom.contains(img)) return;
						if (!img.closest(".page-body")) return;
						if (editor.isDestroyed) return;
						schedulePageReflow(editor, { resetCascade: true });
					};

					const onMediaLoaded = (event: Event) => {
						if (!(event.target instanceof HTMLImageElement)) return;
						requestReflowForImage(event.target);
					};

					const onImageAdded = (node: Node) => {
						if (node instanceof HTMLImageElement) {
							if (node.complete) requestReflowForImage(node);
							return;
						}
						if (node instanceof HTMLElement) {
							for (const img of node.querySelectorAll("img")) {
								if (img.complete) requestReflowForImage(img);
							}
						}
					};

					const mediaObserver = new MutationObserver((mutations) => {
						for (const mutation of mutations) {
							for (const node of mutation.addedNodes) {
								onImageAdded(node);
							}
						}
					});

					editorView.dom.addEventListener("load", onMediaLoaded, true);
					editorView.dom.addEventListener("error", onMediaLoaded, true);
					mediaObserver.observe(editorView.dom, {
						childList: true,
						subtree: true,
					});

					// Cached images may already be complete before `load` fires.
					requestAnimationFrame(() => {
						for (const img of editorView.dom.querySelectorAll("img")) {
							if (img.complete) requestReflowForImage(img);
						}
					});

					return {
						destroy() {
							mediaObserver.disconnect();
							editorView.dom.removeEventListener("load", onMediaLoaded, true);
							editorView.dom.removeEventListener("error", onMediaLoaded, true);
						},
					};
				},
			}),
		];
	},

	addCommands() {
		return {
			// Override StarterKit undo/redo so we cancel pending reflow *before*
			// the history transaction lands (onTransaction alone races with rAF).
			undo:
				() =>
				({ state, dispatch }) => {
					suppressPageReflow();
					return pmUndo(state, dispatch);
				},
			redo:
				() =>
				({ state, dispatch }) => {
					suppressPageReflow();
					return pmRedo(state, dispatch);
				},
		};
	},

	onTransaction({ transaction }) {
		if (transaction.getMeta(PAGE_REFLOW_META)) return;
		if (!transaction.docChanged) return;
		if (isPageReflowSuppressed()) return;

		// Undo/redo must not re-run layout — that re-applies moves and makes
		// Ctrl+Z on block drags look like a no-op.
		if (isHistoryTransaction(transaction)) {
			suppressPageReflow();
			return;
		}

		schedulePageReflow(this.editor, { resetCascade: true });
	},
});
