import { Extension } from "@tiptap/core";

/**
 * TipTap's DragHandle hides itself on ProseMirror `mouseleave` when
 * `relatedTarget` is outside its wrapper. Crossing the gap (or hitting a
 * null relatedTarget) clears `currentNode` and breaks drag.
 *
 * When the pointer is moving onto our `[data-drag-handle]`, stop that
 * mouseleave from reaching ProseMirror/TipTap so the handle stays bound.
 */
export const DragHandleHoverBridge = Extension.create({
	name: "dragHandleHoverBridge",

	addStorage() {
		return {
			cleanup: null as (() => void) | null,
		};
	},

	onCreate() {
		const dom = this.editor.view.dom;

		const onMouseLeave = (event: MouseEvent) => {
			const related = event.relatedTarget;
			if (!(related instanceof Node)) return;

			const handle = dom.parentElement?.querySelector("[data-drag-handle]");
			if (handle?.contains(related)) {
				event.stopImmediatePropagation();
			}
		};

		dom.addEventListener("mouseleave", onMouseLeave, true);
		this.storage.cleanup = () => {
			dom.removeEventListener("mouseleave", onMouseLeave, true);
		};
	},

	onDestroy() {
		this.storage.cleanup?.();
		this.storage.cleanup = null;
	},
});
