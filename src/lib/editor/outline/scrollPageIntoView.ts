import type { Editor } from "@tiptap/core";

/**
 * Scroll the editor canvas so the page node at `pagePos` is visible.
 * Prefer the nearest scrollable ancestor of the page DOM (canvas), not the window alone.
 */
export function scrollPageIntoView(editor: Editor, pagePos: number): boolean {
	const dom = editor.view.nodeDOM(pagePos);
	if (!(dom instanceof HTMLElement)) return false;

	const scrollParent = findScrollParent(dom);
	if (scrollParent) {
		const parentRect = scrollParent.getBoundingClientRect();
		const nodeRect = dom.getBoundingClientRect();
		const nextTop =
			scrollParent.scrollTop + (nodeRect.top - parentRect.top) - 16;
		scrollParent.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
		return true;
	}

	dom.scrollIntoView({ block: "start", behavior: "smooth", inline: "nearest" });
	return true;
}

function findScrollParent(el: HTMLElement): HTMLElement | null {
	let parent = el.parentElement;
	while (parent) {
		const { overflowY } = getComputedStyle(parent);
		const scrollable =
			overflowY === "auto" ||
			overflowY === "scroll" ||
			overflowY === "overlay";
		if (scrollable && parent.scrollHeight > parent.clientHeight) {
			return parent;
		}
		parent = parent.parentElement;
	}
	return null;
}
