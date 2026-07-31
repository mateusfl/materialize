import type { Editor, JSONContent } from "@tiptap/core";
import type { BlockCatalogEntry } from "./blockCatalog";
import { FOCUS_NO_SCROLL, preserveScroll } from "./utils/preserveScroll";

/**
 * Whether `nodeTypeName` can live in the parent of the caret textblock —
 * either replacing it or as a sibling after a split (slash insert).
 */
export function canReplaceCurrentTextblock(
	editor: Editor,
	nodeTypeName: string,
): boolean {
	const { $from } = editor.state.selection;
	if (!$from.parent.isTextblock) return false;

	const nodeType = editor.schema.nodes[nodeTypeName];
	if (!nodeType) return false;

	const depth = $from.depth;
	const parent = $from.node(depth - 1);
	const index = $from.index(depth - 1);
	return (
		parent.canReplaceWith(index, index + 1, nodeType) ||
		parent.canReplaceWith(index + 1, index + 1, nodeType)
	);
}

/**
 * Catalog entries that may replace the textblock containing the caret
 * (slash-command insert).
 */
export function filterSlashInsertableEntries(
	editor: Editor,
	entries: readonly BlockCatalogEntry[],
): BlockCatalogEntry[] {
	const { $from } = editor.state.selection;
	if (!$from.parent.isTextblock) return [];

	const parentName = $from.node($from.depth - 1).type.name;

	return entries.filter((entry) => {
		if (entry.allowedParents && !entry.allowedParents.includes(parentName)) {
			return false;
		}
		return canReplaceCurrentTextblock(editor, entry.nodeType);
	});
}

export function matchesSlashQuery(
	query: string,
	entry: Pick<BlockCatalogEntry, "id" | "label" | "hint">,
): boolean {
	const q = query.trim().toLocaleLowerCase("pt-BR");
	if (!q) return true;
	return [entry.id, entry.label, entry.hint].some((field) =>
		field.toLocaleLowerCase("pt-BR").includes(q),
	);
}

/**
 * Delete the `/query` range, then insert the block content at the caret.
 * Empty paragraphs are replaced by TipTap/ProseMirror when inserting a block node.
 */
export function insertBlockFromSlash(
	editor: Editor,
	range: { from: number; to: number },
	content: JSONContent | JSONContent[],
): boolean {
	const items = Array.isArray(content) ? content : [content];
	if (
		!items.every(
			(item) =>
				typeof item.type === "string" &&
				canReplaceCurrentTextblock(editor, item.type),
		)
	) {
		return false;
	}

	preserveScroll(() => {
		editor
			.chain()
			.focus(undefined, FOCUS_NO_SCROLL)
			.deleteRange(range)
			.insertContent(content)
			.run();
	});
	return true;
}
