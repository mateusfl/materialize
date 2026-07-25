import { Extension } from "@tiptap/core";
import {
	isHistoryTransaction,
	redo as pmRedo,
	undo as pmUndo,
} from "@tiptap/pm/history";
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
