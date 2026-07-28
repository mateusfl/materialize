import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { collapseEmptyResizableColumns } from "../utils/resizableColumnsCollapse";

const key = new PluginKey("resizableColumnsCollapse");

/**
 * After drag/delete leaves a resizable column empty (placeholder paragraph only)
 * while siblings still have content, unwrap/collapse to a normal single flow
 * (or fewer columns).
 */
export const ResizableColumnsCollapse = Extension.create({
	name: "resizableColumnsCollapse",

	addProseMirrorPlugins() {
		return [
			new Plugin({
				key,
				appendTransaction(transactions, _oldState, newState) {
					if (!transactions.some((tr) => tr.docChanged)) return null;
					if (transactions.some((tr) => tr.getMeta(key))) return null;

					const tr = collapseEmptyResizableColumns(newState.tr);
					if (!tr.docChanged) return null;
					tr.setMeta(key, true);
					return tr;
				},
			}),
		];
	},
});
