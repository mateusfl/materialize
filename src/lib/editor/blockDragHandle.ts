import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";

type HoveredBlock = {
	node: PMNode;
	pos: number;
};

type DragHandleApi = {
	__bindEditor: (editor: Editor) => void;
	__setHovered: (next: HoveredBlock | null) => void;
	__onDragStart: () => void;
};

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

function asApi(element: HTMLElement): DragHandleApi {
	return element as unknown as DragHandleApi;
}

function deleteHoveredBlock(editor: Editor, hovered: HoveredBlock | null) {
	if (!hovered) return;

	const { node, pos } = hovered;
	const $pos = editor.state.doc.resolve(pos);
	const parent = $pos.parent;

	// Keep page/column/nested-container valid (content: block+) —
	// replace sole child with empty paragraph
	if (
		(parent.type.name === "page" ||
			parent.type.name === "column" ||
			parent.type.name === "callout" ||
			parent.type.name === "activityBlock") &&
		parent.childCount === 1
	) {
		const paragraph = editor.schema.nodes.paragraph?.create();
		if (!paragraph) return;
		editor
			.chain()
			.focus()
			.command(({ tr }) => {
				tr.replaceWith(pos, pos + node.nodeSize, paragraph);
				return true;
			})
			.run();
		return;
	}

	editor
		.chain()
		.focus()
		.deleteRange({ from: pos, to: pos + node.nodeSize })
		.run();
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
	grip.innerHTML = GRIP_SVG;

	const menu = document.createElement("div");
	menu.className =
		"drag-handle__menu absolute top-8 left-0 z-50 hidden min-w-[10rem] rounded-lg border border-stone-200 bg-white p-1 shadow-lg ring-1 ring-black/5";
	menu.setAttribute("role", "menu");

	const deleteBtn = document.createElement("button");
	deleteBtn.type = "button";
	deleteBtn.className =
		"flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50";
	deleteBtn.setAttribute("role", "menuitem");
	deleteBtn.innerHTML = `${TRASH_SVG}<span>Remover bloco</span>`;

	menu.append(deleteBtn);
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
		menuOpen = true;
		menu.classList.remove("hidden");
		grip.setAttribute("aria-expanded", "true");
		editorRef?.commands.lockDragHandle();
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

	deleteBtn.addEventListener("click", (event) => {
		event.preventDefault();
		event.stopPropagation();
		if (!editorRef) return;
		deleteHoveredBlock(editorRef, hovered);
		closeMenu();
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

	const api = asApi(root);
	api.__bindEditor = (editor) => {
		editorRef = editor;
	};
	api.__setHovered = (next) => {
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
