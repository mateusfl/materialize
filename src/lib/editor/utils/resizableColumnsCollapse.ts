import type { Node as PMNode, Schema } from "@tiptap/pm/model";
import { Fragment } from "@tiptap/pm/model";
import type { Transaction } from "@tiptap/pm/state";
import { equalWidths } from "./columnWidths";

export function isEmptyParagraph(node: PMNode): boolean {
	return node.type.name === "paragraph" && node.content.size === 0;
}

/** Column with no blocks, or only an empty paragraph placeholder. */
export function isColumnEffectivelyEmpty(column: PMNode): boolean {
	if (column.type.name !== "column") return true;
	if (column.childCount === 0) return true;
	if (column.childCount === 1) return isEmptyParagraph(column.child(0));
	return false;
}

export function findEnclosingResizableColumnLayout(
	doc: PMNode,
	pos: number,
): { layout: PMNode; pos: number; columnIndex: number } | null {
	const $pos = doc.resolve(pos);
	let columnIndex = -1;

	for (let depth = $pos.depth; depth > 0; depth -= 1) {
		const node = $pos.node(depth);
		if (node.type.name === "column" && columnIndex < 0) {
			columnIndex = $pos.index(depth - 1);
		}
		if (node.type.name === "columnLayout" && node.attrs.resizable === true) {
			if (columnIndex < 0) return null;
			return { layout: node, pos: $pos.before(depth), columnIndex };
		}
	}

	return null;
}

/**
 * Build replacement for a resizable `columnLayout` after `emptyColumnIndex`
 * is treated as empty. One surviving column → flat blocks; two+ → smaller layout.
 */
export function replacementAfterEmptyingColumn(
	schema: Schema,
	layout: PMNode,
	emptyColumnIndex: number,
): Fragment {
	const paragraph = schema.nodes.paragraph;
	const columnType = schema.nodes.column;
	const layoutType = schema.nodes.columnLayout;
	if (!paragraph || !columnType || !layoutType) {
		return Fragment.from(paragraph?.create() ?? []);
	}

	const keepers: PMNode[] = [];
	layout.forEach((col, _offset, index) => {
		if (index === emptyColumnIndex) return;
		if (!isColumnEffectivelyEmpty(col)) {
			keepers.push(col);
		}
	});

	if (keepers.length === 0) {
		return Fragment.from(paragraph.create());
	}

	if (keepers.length === 1) {
		return keepers[0].content;
	}

	const columns = keepers.length === 3 ? 3 : 2;
	const trimmed = keepers.slice(0, columns);
	return Fragment.from(
		layoutType.create(
			{
				columns,
				widths: equalWidths(columns),
				resizable: true,
			},
			Fragment.from(trimmed),
		),
	);
}

/**
 * Scan the doc for resizable layouts that have both empty and non-empty columns;
 * collapse each (empty columns dropped; one survivor → flat).
 */
export function collapseEmptyResizableColumns(tr: Transaction): Transaction {
	const { schema } = tr.doc.type;
	const targets: { pos: number; layout: PMNode }[] = [];

	tr.doc.descendants((node, pos) => {
		if (node.type.name !== "columnLayout" || node.attrs.resizable !== true) {
			return;
		}

		let emptyCount = 0;
		let richCount = 0;
		node.forEach((col) => {
			if (isColumnEffectivelyEmpty(col)) emptyCount += 1;
			else richCount += 1;
		});

		// Fresh insert: all columns empty — leave alone.
		if (emptyCount > 0 && richCount > 0) {
			targets.push({ pos, layout: node });
		}
	});

	// Apply from end so positions stay valid.
	for (let i = targets.length - 1; i >= 0; i--) {
		const { pos, layout } = targets[i];
		let emptyIndex = -1;
		layout.forEach((col, _o, index) => {
			if (emptyIndex < 0 && isColumnEffectivelyEmpty(col)) {
				emptyIndex = index;
			}
		});
		if (emptyIndex < 0) continue;

		const replacement = replacementAfterEmptyingColumn(
			schema,
			layout,
			emptyIndex,
		);
		tr.replaceWith(pos, pos + layout.nodeSize, replacement);
	}

	return tr;
}
