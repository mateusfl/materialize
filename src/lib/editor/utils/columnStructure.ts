import type { Node as PMNode, Schema } from "@tiptap/pm/model";
import { Fragment } from "@tiptap/pm/model";
import type { ColumnCount } from "../types";

/** Extract per-column block lists from a page (flat content → one column). */
export function extractColumnBlocks(page: PMNode): PMNode[][] {
	const columns: PMNode[][] = [];
	const stray: PMNode[] = [];
	let sawLayout = false;

	page.forEach((child) => {
		if (child.type.name === "columnLayout") {
			sawLayout = true;
			child.forEach((col) => {
				const blocks: PMNode[] = [];
				col.forEach((block) => {
					blocks.push(block);
				});
				columns.push(blocks);
			});
			return;
		}
		stray.push(child);
	});

	if (sawLayout) {
		if (stray.length > 0) {
			if (columns[0]) columns[0].push(...stray);
			else columns.push(stray);
		}
		return columns.length > 0 ? columns : [[]];
	}

	return [stray];
}

export function resizeColumnBlocks(
	existing: PMNode[][],
	count: ColumnCount,
	emptyBlock: () => PMNode,
): PMNode[][] {
	if (count === 1) {
		const flat = existing.flat();
		return [flat.length > 0 ? flat : [emptyBlock()]];
	}

	const next: PMNode[][] = [];
	for (let i = 0; i < count; i++) {
		next.push(i < existing.length ? [...existing[i]] : [emptyBlock()]);
	}

	if (existing.length > count) {
		for (let i = count; i < existing.length; i++) {
			next[count - 1].push(...existing[i]);
		}
	}

	return next.map((blocks) => (blocks.length > 0 ? blocks : [emptyBlock()]));
}

/** Build the fragment that should be the direct content of a `page`. */
export function buildPageContentForColumns(
	schema: Schema,
	page: PMNode,
	columns: ColumnCount,
): Fragment {
	const paragraph = schema.nodes.paragraph;
	const columnType = schema.nodes.column;
	const layoutType = schema.nodes.columnLayout;

	if (!paragraph || !columnType || !layoutType) {
		return page.content;
	}

	const emptyBlock = () => paragraph.create();
	const resized = resizeColumnBlocks(
		extractColumnBlocks(page),
		columns,
		emptyBlock,
	);

	if (columns === 1) {
		return Fragment.from(resized[0] ?? [emptyBlock()]);
	}

	const columnNodes = resized.map((blocks) =>
		columnType.create(null, Fragment.from(blocks)),
	);

	return Fragment.from(
		layoutType.create({ columns }, Fragment.from(columnNodes)),
	);
}
