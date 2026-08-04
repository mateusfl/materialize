import type { Node as PMNode } from "@tiptap/pm/model";
import {
	labelForBranchType,
	labelForLeafNode,
	labelForPage,
} from "./labels";
import {
	OUTLINE_BRANCH_TYPES,
	type OutlineNode,
} from "./types";

function walkBlock(
	node: PMNode,
	pos: number,
	path: string,
): OutlineNode {
	const typeName = node.type.name;
	const id = `${path}:${typeName}@${pos}`;

	if (OUTLINE_BRANCH_TYPES.has(typeName) && node.childCount > 0) {
		const children: OutlineNode[] = [];
		node.forEach((child, offset, index) => {
			if (!child.isBlock && child.type.name !== "freeformBlock") return;
			children.push(
				walkBlock(child, pos + 1 + offset, `${path}/${index}`),
			);
		});
		return {
			id,
			kind: "branch",
			typeName,
			label: labelForBranchType(typeName),
			pos,
			children,
		};
	}

	return {
		id,
		kind: "leaf",
		typeName,
		label: labelForLeafNode(node),
		pos,
	};
}

/**
 * Build a sidebar outline from the ProseMirror document (`doc > page+`).
 */
export function buildDocumentOutline(doc: PMNode): OutlineNode[] {
	const pages: OutlineNode[] = [];
	let pageIndex = 0;

	doc.forEach((child, offset) => {
		if (child.type.name !== "page") return;
		pageIndex += 1;
		const path = `p${pageIndex}`;
		const children: OutlineNode[] = [];
		child.forEach((block, blockOffset, blockIndex) => {
			if (!block.isBlock && block.type.name !== "freeformBlock") return;
			children.push(
				walkBlock(block, offset + 1 + blockOffset, `${path}/${blockIndex}`),
			);
		});
		pages.push({
			id: `${path}:page@${offset}`,
			kind: "page",
			typeName: "page",
			label: labelForPage(pageIndex, child.attrs.mode),
			pos: offset,
			children,
		});
	});

	return pages;
}
