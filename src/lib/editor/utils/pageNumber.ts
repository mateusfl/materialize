import type { Editor } from '@tiptap/core';

/** 1-based page index for the page node at `pos`, or 1 if unknown. */
export function getPageNumberAtPos(
	editor: Editor | null | undefined,
	pos: number | null | undefined,
): number {
	if (!editor || typeof pos !== 'number') return 1;

	let pageIndex = 0;
	let offset = 0;
	const { doc } = editor.state;

	for (let i = 0; i < doc.childCount; i++) {
		const child = doc.child(i);
		if (child.type.name === 'page') {
			pageIndex += 1;
			if (offset === pos) return pageIndex;
		}
		offset += child.nodeSize;
	}

	return Math.max(pageIndex, 1);
}
