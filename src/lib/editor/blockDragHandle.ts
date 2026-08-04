import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { BLOCK_CATALOG_GROUPS } from "./blockCatalog";
import { convertBlock, getConversionOptions } from "./blockConversion";
import { filterInsertableEntries, insertBlockBelow } from "./insertBlockBelow";
import { extractColumnBlocks } from "./utils/columnStructure";
import { getPagePositions } from "./utils/pageGeometry";
import { FOCUS_NO_SCROLL, preserveScroll } from "./utils/preserveScroll";
import {
	findEnclosingResizableColumnLayout,
	isEmptyParagraph,
	replacementAfterEmptyingColumn,
} from "./utils/resizableColumnsCollapse";

type HoveredBlock = {
	node: PMNode;
	pos: number;
};

type DragHandleApi = {
	__bindEditor: (editor: Editor) => void;
	__setHovered: (next: HoveredBlock | null) => void;
	__onDragStart: () => void;
};

function isPageEffectivelyEmpty(page: PMNode): boolean {
	const columnBlocks = extractColumnBlocks(page);
	for (const blocks of columnBlocks) {
		for (const block of blocks) {
			if (!isEmptyParagraph(block)) return false;
		}
	}
	return true;
}

function findPageIndexAtPos(doc: PMNode, pos: number): number {
	let offset = 0;
	for (let i = 0; i < doc.childCount; i++) {
		const child = doc.child(i);
		const end = offset + child.nodeSize;
		if (pos >= offset && pos < end) return i;
		offset = end;
	}
	return -1;
}

function removeEmptyPageIfNeeded(editor: Editor, pageIndex: number): void {
	const doc = editor.state.doc;
	if (doc.childCount <= 1) return;
	if (pageIndex < 0 || pageIndex >= doc.childCount) return;

	const page = doc.child(pageIndex);
	if (!isPageEffectivelyEmpty(page)) return;

	const pagePos = getPagePositions(doc)[pageIndex];
	preserveScroll(() => {
		editor
			.chain()
			.focus(undefined, FOCUS_NO_SCROLL)
			.command(({ tr }) => {
				tr.delete(pagePos, pagePos + page.nodeSize);
				return true;
			})
			.run();
	});
}

const GRIP_SVG = `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/>
  <circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>
</svg>`;

const TRASH_SVG = `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>
</svg>`;

const MENU_ITEM_CLASS =
	"flex w-full flex-col rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-stone-50 disabled:pointer-events-none disabled:opacity-40";
const MENU_SECTION_LABEL_CLASS =
	"px-2 py-1 text-[10px] font-semibold tracking-wider text-stone-400 uppercase";
const MENU_DIVIDER_CLASS = "my-1 border-t border-stone-100";

function createMenuSectionLabel(text: string): HTMLElement {
	const label = document.createElement("div");
	label.className = MENU_SECTION_LABEL_CLASS;
	label.textContent = text;
	return label;
}

function createMenuDivider(): HTMLElement {
	const divider = document.createElement("div");
	divider.className = MENU_DIVIDER_CLASS;
	divider.setAttribute("role", "separator");
	return divider;
}

function createInsertMenuItem(
	label: string,
	hint: string,
	onSelect: () => void,
): HTMLButtonElement {
	const btn = document.createElement("button");
	btn.type = "button";
	btn.className = MENU_ITEM_CLASS;
	btn.setAttribute("role", "menuitem");

	const title = document.createElement("span");
	title.className = "text-xs font-medium text-stone-800";
	title.textContent = label;

	const subtitle = document.createElement("span");
	subtitle.className = "text-[10px] text-stone-500";
	subtitle.textContent = hint;

	btn.append(title, subtitle);
	btn.addEventListener("click", (event) => {
		event.preventDefault();
		event.stopPropagation();
		onSelect();
	});
	return btn;
}

function createConvertMenuItem(
	label: string,
	onSelect: () => void,
): HTMLButtonElement {
	const btn = document.createElement("button");
	btn.type = "button";
	btn.className =
		"flex w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50";
	btn.setAttribute("role", "menuitem");
	btn.textContent = label;
	btn.addEventListener("click", (event) => {
		event.preventDefault();
		event.stopPropagation();
		onSelect();
	});
	return btn;
}

function createDeleteMenuItem(onSelect: () => void): HTMLButtonElement {
	const btn = document.createElement("button");
	btn.type = "button";
	btn.className =
		"flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50";
	btn.setAttribute("role", "menuitem");
	btn.innerHTML = `${TRASH_SVG}<span>Remover bloco</span>`;
	btn.addEventListener("click", (event) => {
		event.preventDefault();
		event.stopPropagation();
		onSelect();
	});
	return btn;
}

function rebuildBlockMenu(
	menu: HTMLElement,
	editor: Editor,
	hovered: HoveredBlock,
	closeMenu: () => void,
): void {
	menu.replaceChildren();

	for (const group of BLOCK_CATALOG_GROUPS) {
		const insertable = filterInsertableEntries(
			editor,
			hovered.pos,
			hovered.node,
			group.entries,
		);
		if (insertable.length === 0) continue;

		if (menu.childElementCount > 0) menu.append(createMenuDivider());
		menu.append(createMenuSectionLabel(group.label));
		for (const entry of insertable) {
			menu.append(
				createInsertMenuItem(entry.label, entry.hint, () => {
					closeMenu();
					insertBlockBelow(
						editor,
						hovered.pos,
						hovered.node,
						entry.createContent(),
					);
				}),
			);
		}
	}

	const conversions = getConversionOptions(hovered.node);
	if (conversions.length > 0) {
		if (menu.childElementCount > 0) menu.append(createMenuDivider());
		menu.append(createMenuSectionLabel("Converter"));
		for (const option of conversions) {
			menu.append(
				createConvertMenuItem(option.label, () => {
					closeMenu();
					convertBlock(editor, hovered.pos, hovered.node, option.id);
				}),
			);
		}
	}

	if (menu.childElementCount > 0) menu.append(createMenuDivider());
	menu.append(
		createDeleteMenuItem(() => {
			closeMenu();
			deleteHoveredBlock(editor, hovered);
		}),
	);
}

function asApi(element: HTMLElement): DragHandleApi {
	return element as unknown as DragHandleApi;
}

function findEnclosingAsideLayout(
	doc: PMNode,
	pos: number,
	node: PMNode,
): { layout: PMNode; pos: number } | null {
	if (node.type.name === "asideLayout") {
		return { layout: node, pos };
	}

	if (node.type.name !== "aside" && node.type.name !== "main") {
		return null;
	}

	const $pos = doc.resolve(pos);
	for (let depth = $pos.depth; depth > 0; depth -= 1) {
		if ($pos.node(depth).type.name === "asideLayout") {
			return { layout: $pos.node(depth), pos: $pos.before(depth) };
		}
	}

	return null;
}

/**
 * Remove the lateral section chrome but keep `main` children as normal blocks.
 */
function unwrapAsideLayoutKeepingMain(
	editor: Editor,
	layoutPos: number,
	layout: PMNode,
) {
	const main = layout.childCount >= 2 ? layout.child(1) : null;
	const paragraph = editor.schema.nodes.paragraph?.create();
	const replacement = main && main.childCount > 0 ? main.content : paragraph;
	if (!replacement) return;

	const pageIndex = findPageIndexAtPos(editor.state.doc, layoutPos);
	preserveScroll(() => {
		editor
			.chain()
			.focus(undefined, FOCUS_NO_SCROLL)
			.command(({ tr }) => {
				tr.replaceWith(layoutPos, layoutPos + layout.nodeSize, replacement);
				return true;
			})
			.run();
	});
	removeEmptyPageIfNeeded(editor, pageIndex);
}

function deleteHoveredBlock(editor: Editor, hovered: HoveredBlock | null) {
	if (!hovered) return;

	const { node, pos } = hovered;

	// Removing the aside (or the section wrapper) must not wipe the main column —
	// lift main's blocks into the parent as a normal single flow.
	const asideSection = findEnclosingAsideLayout(editor.state.doc, pos, node);
	if (
		asideSection &&
		(node.type.name === "aside" ||
			node.type.name === "asideLayout" ||
			node.type.name === "main")
	) {
		unwrapAsideLayoutKeepingMain(editor, asideSection.pos, asideSection.layout);
		return;
	}

	const pageIndex = findPageIndexAtPos(editor.state.doc, pos);
	const $pos = editor.state.doc.resolve(pos);
	const parent = $pos.parent;

	// Last block in a resizable column → drop that column and keep sibling content
	// as a normal single-column flow (or fewer columns if 3→2).
	const resizableSection = findEnclosingResizableColumnLayout(
		editor.state.doc,
		pos,
	);
	if (
		resizableSection &&
		parent.type.name === "column" &&
		parent.childCount === 1
	) {
		const replacement = replacementAfterEmptyingColumn(
			editor.schema,
			resizableSection.layout,
			resizableSection.columnIndex,
		);
		preserveScroll(() => {
			editor
				.chain()
				.focus(undefined, FOCUS_NO_SCROLL)
				.command(({ tr }) => {
					tr.replaceWith(
						resizableSection.pos,
						resizableSection.pos + resizableSection.layout.nodeSize,
						replacement,
					);
					return true;
				})
				.run();
		});
		removeEmptyPageIfNeeded(editor, pageIndex);
		return;
	}

	// Keep page/column/nested-container valid (content: block+) —
	// replace sole child with empty paragraph
	if (
		(parent.type.name === "page" ||
			parent.type.name === "column" ||
			parent.type.name === "aside" ||
			parent.type.name === "main" ||
			parent.type.name === "callout" ||
			parent.type.name === "activityBlock") &&
		parent.childCount === 1
	) {
		const paragraph = editor.schema.nodes.paragraph?.create();
		if (!paragraph) return;
		preserveScroll(() => {
			editor
				.chain()
				.focus(undefined, FOCUS_NO_SCROLL)
				.command(({ tr }) => {
					tr.replaceWith(pos, pos + node.nodeSize, paragraph);
					return true;
				})
				.run();
		});
		removeEmptyPageIfNeeded(editor, pageIndex);
		return;
	}

	preserveScroll(() => {
		editor
			.chain()
			.focus(undefined, FOCUS_NO_SCROLL)
			.deleteRange({ from: pos, to: pos + node.nodeSize })
			.run();
	});
	removeEmptyPageIfNeeded(editor, pageIndex);
}

export function createBlockDragHandleElement(): HTMLElement {
	const root = document.createElement("div");
	root.className =
		"drag-handle relative flex flex-col items-stretch gap-0.5 select-none";
	root.setAttribute("data-drag-handle", "");

	const grip = document.createElement("button");
	grip.type = "button";
	grip.className =
		"drag-handle__grip flex h-7 w-6 items-center justify-center rounded-md text-stone-400 transition-colors hover:bg-stone-200/80 hover:text-stone-700";
	grip.title = "Arrastar ou abrir menu";
	grip.setAttribute("aria-label", "Menu do bloco");
	grip.setAttribute("aria-haspopup", "menu");
	grip.setAttribute("aria-expanded", "false");
	grip.setAttribute("data-testid", "block-drag-grip");
	grip.innerHTML = GRIP_SVG;

	const menu = document.createElement("div");
	menu.className =
		"drag-handle__menu absolute top-8 left-0 z-50 hidden w-56 max-h-[min(24rem,70vh)] overflow-y-auto rounded-lg border border-stone-200 bg-white p-1 shadow-lg ring-1 ring-black/5";
	menu.setAttribute("role", "menu");

	root.append(grip, menu);

	let editorRef: Editor | null = null;
	let hovered: HoveredBlock | null = null;
	let menuOpen = false;
	let pointerDownAt: { x: number; y: number } | null = null;
	let didDrag = false;

	const closeMenu = () => {
		menuOpen = false;
		menu.classList.add("hidden");
		grip.setAttribute("aria-expanded", "false");
		editorRef?.commands.unlockDragHandle();
	};

	const openMenu = () => {
		if (!editorRef || !hovered) return;
		rebuildBlockMenu(menu, editorRef, hovered, closeMenu);
		menuOpen = true;
		menu.classList.remove("hidden");
		grip.setAttribute("aria-expanded", "true");
		editorRef.commands.lockDragHandle();
	};

	const toggleMenu = () => {
		if (menuOpen) closeMenu();
		else openMenu();
	};

	grip.addEventListener("pointerdown", (event) => {
		pointerDownAt = { x: event.clientX, y: event.clientY };
		didDrag = false;
		// Ensure drag is allowed — lock is only for the dropdown menu.
		if (!menuOpen) {
			editorRef?.commands.unlockDragHandle();
		}
	});

	grip.addEventListener("pointermove", (event) => {
		if (!pointerDownAt) return;
		const dx = Math.abs(event.clientX - pointerDownAt.x);
		const dy = Math.abs(event.clientY - pointerDownAt.y);
		if (dx > 4 || dy > 4) didDrag = true;
	});

	grip.addEventListener("click", (event) => {
		event.preventDefault();
		event.stopPropagation();
		if (didDrag) {
			didDrag = false;
			return;
		}
		toggleMenu();
	});

	document.addEventListener(
		"pointerdown",
		(event) => {
			if (!menuOpen) return;
			const target = event.target as Node | null;
			if (target && root.contains(target)) return;
			closeMenu();
		},
		true,
	);

	document.addEventListener("keydown", (event) => {
		if (!menuOpen || event.key !== "Escape") return;
		event.preventDefault();
		closeMenu();
	});

	const api = asApi(root);
	api.__bindEditor = (editor) => {
		editorRef = editor;
	};
	api.__setHovered = (next) => {
		// Keep the target while the menu is open so "Remover bloco" still works
		// if TipTap briefly reports null during lock/click.
		if (!next && menuOpen) return;
		hovered = next;
		if (!next) closeMenu();
	};
	api.__onDragStart = () => {
		didDrag = true;
		closeMenu();
	};

	return root;
}

export function bindBlockDragHandle(
	element: HTMLElement,
	editor: Editor,
	hovered: HoveredBlock | null,
) {
	const api = asApi(element);
	api.__bindEditor?.(editor);
	api.__setHovered?.(hovered);
}

export function notifyBlockDragHandleDragStart(element: HTMLElement) {
	asApi(element).__onDragStart?.();
}
