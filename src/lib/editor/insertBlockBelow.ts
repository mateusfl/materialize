import type { Editor, JSONContent } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { BlockCatalogEntry } from "./blockCatalog";
import { FOCUS_NO_SCROLL, preserveScroll } from "./utils/preserveScroll";

export function getInsertPos(hoveredPos: number, hoveredNode: PMNode): number {
	return hoveredPos + hoveredNode.nodeSize;
}

export function canInsertNodeBelow(
	editor: Editor,
	hoveredPos: number,
	hoveredNode: PMNode,
	nodeTypeName: string,
): boolean {
	const nodeType = editor.schema.nodes[nodeTypeName];
	if (!nodeType) return false;

	const insertPos = getInsertPos(hoveredPos, hoveredNode);
	const $pos = editor.state.doc.resolve(insertPos);
	return $pos.parent.canReplaceWith($pos.index(), $pos.index(), nodeType);
}

/**
 * Catalog entries that may be inserted below the hovered block.
 *
 * Column layout is structural, so the parent at the insertion point — not the
 * page's declared column count — determines how wide the new block renders.
 */
export function filterInsertableEntries(
	editor: Editor,
	hoveredPos: number,
	hoveredNode: PMNode,
	entries: readonly BlockCatalogEntry[],
): BlockCatalogEntry[] {
	const insertPos = getInsertPos(hoveredPos, hoveredNode);
	const parentName = editor.state.doc.resolve(insertPos).parent.type.name;

	return entries.filter((entry) => {
		if (entry.allowedParents && !entry.allowedParents.includes(parentName)) {
			return false;
		}
		return canInsertNodeBelow(editor, hoveredPos, hoveredNode, entry.nodeType);
	});
}

export function insertBlockBelow(
	editor: Editor,
	hoveredPos: number,
	hoveredNode: PMNode,
	content: JSONContent | JSONContent[],
): boolean {
	if (!canInsertContentBelow(editor, hoveredPos, hoveredNode, content)) {
		return false;
	}

	const insertPos = getInsertPos(hoveredPos, hoveredNode);
	preserveScroll(() => {
		editor
			.chain()
			.focus(undefined, FOCUS_NO_SCROLL)
			.insertContentAt(insertPos, content)
			.run();
	});
	return true;
}

function canInsertContentBelow(
	editor: Editor,
	hoveredPos: number,
	hoveredNode: PMNode,
	content: JSONContent | JSONContent[],
): boolean {
	const items = Array.isArray(content) ? content : [content];
	return items.every((item) => {
		const nodeType = item.type;
		if (!nodeType) return false;
		return canInsertNodeBelow(editor, hoveredPos, hoveredNode, nodeType);
	});
}
