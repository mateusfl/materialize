import { Extension } from "@tiptap/core";
import { PAGE_REFLOW_META } from "../utils/pageGeometry";
import { schedulePageReflow } from "../utils/pageReflow";

export const PageReflow = Extension.create({
	name: "pageReflow",

	onCreate() {
		schedulePageReflow(this.editor);
	},

	onTransaction({ transaction }) {
		if (transaction.getMeta(PAGE_REFLOW_META)) return;
		if (!transaction.docChanged) return;
		schedulePageReflow(this.editor, { resetCascade: true });
	},
});
