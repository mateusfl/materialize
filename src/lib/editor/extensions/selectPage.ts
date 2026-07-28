import { Extension } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import { findPageDepth } from "../utils/pageLayout";

function getPageContentRange(
	doc: PMNode,
	pageDepth: number,
	$pos: { start: (d: number) => number; end: (d: number) => number },
): { from: number; to: number } | null {
	const pageStart = $pos.start(pageDepth);
	const pageEnd = $pos.end(pageDepth);
	if (pageStart >= pageEnd) return null;

	let from: number | null = null;
	let to: number | null = null;

	doc.nodesBetween(pageStart, pageEnd, (node, pos) => {
		if (!node.isTextblock) return;
		const start = pos + 1;
		const end = pos + 1 + node.content.size;
		if (from === null) from = start;
		to = end;
	});

	if (from === null || to === null) {
		// Page has only non-text blocks — fall back to content span.
		return { from: pageStart, to: pageEnd };
	}
	return { from, to };
}

/**
 * Ctrl/Cmd+A selects the current page's text, not the whole document.
 *
 * TipTap Keymap and NodeRange both bind Mod-a; each extension gets its own
 * keymap plugin. If our command returns false or throws, theirs still run —
 * NodeRange's handler creates an invisible NodeRangeSelection over the whole
 * doc (cursor vanishes; a second Mod-a falls through to the browser).
 */
export const SelectPage = Extension.create({
	name: "selectPage",
	// Prefer this keymap plugin when TipTap reverses+sorts the extension list.
	priority: 1000,

	addCommands() {
		return {
			selectPageContent:
				() =>
				({ editor, tr, dispatch }) => {
					const { selection, doc } = editor.state;
					const { $from } = selection;
					const pageDepth = findPageDepth($from);
					if (pageDepth < 1) return false;

					const range = getPageContentRange(doc, pageDepth, $from);
					if (!range || range.from > range.to) return false;

					if (dispatch) {
						try {
							tr.setSelection(TextSelection.create(doc, range.from, range.to));
						} catch {
							tr.setSelection(TextSelection.near(doc.resolve(range.from)));
						}
						dispatch(tr.scrollIntoView());
					}
					return true;
				},
			// TipTap Keymap binds Mod-a → selectAll(). Override so that path
			// selects the page even if another keymap plugin runs first.
			selectAll:
				() =>
				({ editor }) =>
					editor.commands.selectPageContent(),
		};
	},

	addKeyboardShortcuts() {
		return {
			"Mod-a": () => this.editor.commands.selectPageContent(),
		};
	},

	addProseMirrorPlugins() {
		const editor = this.editor;

		return [
			new Plugin({
				key: new PluginKey("selectPageKeydown"),
				props: {
					// Runs among plugin props; return true to stop other keymaps
					// and the browser default (whole-page HTML select).
					handleKeyDown(_view, event) {
						const isModA =
							(event.metaKey || event.ctrlKey) &&
							!event.altKey &&
							event.key.toLowerCase() === "a";
						if (!isModA) return false;
						if (!editor.isEditable) return false;

						// Always consume Mod-a while the editor is focused so the
						// browser cannot select the whole page (sidebar included).
						event.preventDefault();
						editor.commands.selectPageContent();
						return true;
					},
				},
			}),
		];
	},
});

declare module "@tiptap/core" {
	interface Commands<ReturnType> {
		selectPage: {
			selectPageContent: () => ReturnType;
		};
	}
}
