import { offset } from "@floating-ui/dom";
import type { Editor } from "@tiptap/core";
import { DragHandle } from "@tiptap/extension-drag-handle";
import { NodeRange } from "@tiptap/extension-node-range";
import { Placeholder } from "@tiptap/extension-placeholder";
import type { Node as PMNode } from "@tiptap/pm/model";
import { StarterKit } from "@tiptap/starter-kit";
import {
	bindBlockDragHandle,
	createBlockDragHandleElement,
	notifyBlockDragHandleDragStart,
} from "./blockDragHandle";
import { ExtendedDocument } from "./extensions/document";
import { DragHandleHoverBridge } from "./extensions/dragHandleHoverBridge";
import { PageSettingsUi } from "./extensions/pageSettingsUi";
import { PageOverflowIndicator } from "./extensions/pageOverflowIndicator";
import { ResizableColumnsCollapse } from "./extensions/resizableColumnsCollapse";
import { SelectPage } from "./extensions/selectPage";
import {
	SLASH_PLACEHOLDER,
	SlashCommands,
} from "./extensions/slashCommands";
import { ActivityBlock } from "./nodes/activityBlock";
import { Aside, AsideLayout, Main } from "./nodes/aside";
import { Callout } from "./nodes/callout";
import { Column, ColumnLayout } from "./nodes/columns";
import { Figure } from "./nodes/figure";
import { FreeformBlock } from "./nodes/freeformBlock";
import { Page } from "./nodes/page";

/**
 * Nested drag-handle config — stable reference (TipTap reinits if object identity changes).
 *
 * edgeDetection: 'none' — default 'left' steals the target to the parent when the
 * cursor moves toward the handle (also on the left), which makes nested handles
 * jump/disappear. With 'none', deeper nodes win on score ties (TipTap default).
 */
const NESTED_DRAG_HANDLE = {
	defaultRules: true,
	edgeDetection: "none" as const,
	rules: [
		{
			id: "skipPageContainers",
			evaluate: ({ node }: { node: PMNode }) => {
				if (node.type.name === "page") return 1000;
				return 0;
			},
		},
		{
			id: "skipFreeformBlocks",
			evaluate: ({ node }: { node: PMNode }) => {
				// Freeform blocks use their own drag chrome.
				if (node.type.name === "freeformBlock") return 1000;
				return 0;
			},
		},
		{
			id: "skipColumnLayout",
			evaluate: ({ node }: { node: PMNode }) => {
				if (node.type.name === "columnLayout") return 1000;
				return 0;
			},
		},
		{
			// Columns are shells like aside/main — drag the inner blocks, not the cell.
			id: "skipColumnCells",
			evaluate: ({ node }: { node: PMNode }) => {
				if (node.type.name === "column") return 1000;
				return 0;
			},
		},
		{
			// Cells are not valid delete/drag targets alone (asideLayout requires
			// both). Prefer inner blocks; fall back to asideLayout on padding.
			id: "skipAsideCells",
			evaluate: ({ node }: { node: PMNode }) => {
				if (node.type.name === "aside" || node.type.name === "main") {
					return 1000;
				}
				return 0;
			},
		},
		{
			id: "deprioritizeAsideLayout",
			evaluate: ({ node }: { node: PMNode }) => {
				if (node.type.name === "asideLayout") return 100;
				return 0;
			},
		},
	],
};

/** Keep NodeRange for drag handles, but drop its Mod-a (selects whole doc, invisible). */
const NodeRangeWithoutSelectAll = NodeRange.extend({
	addKeyboardShortcuts() {
		const parent = this.parent?.() ?? {};
		const shortcuts = { ...parent };
		delete shortcuts["Mod-a"];
		return shortcuts;
	},
});

export function createEditorExtensions() {
	let dragHandleEl: HTMLElement | null = null;

	return [
		StarterKit.configure({
			document: false,
		}),
		ExtendedDocument,
		Page,
		ColumnLayout,
		Column,
		AsideLayout,
		Aside,
		Main,
		Callout,
		Figure,
		ActivityBlock,
		FreeformBlock,
		PageOverflowIndicator,
		PageSettingsUi,
		ResizableColumnsCollapse,
		DragHandleHoverBridge,
		NodeRangeWithoutSelectAll,
		SelectPage,
		Placeholder.configure({
			placeholder: SLASH_PLACEHOLDER,
			showOnlyWhenEditable: true,
			showOnlyCurrent: true,
			includeChildren: true,
		}),
		SlashCommands,
		DragHandle.configure({
			render: () => {
				dragHandleEl = createBlockDragHandleElement();
				return dragHandleEl;
			},
			computePositionConfig: {
				placement: "left-start",
				strategy: "absolute",
				// Overlap into the block so there is no dead gap (mouseleave
				// relatedTarget stays the handle → TipTap won't hide it).
				middleware: [offset({ mainAxis: -10, crossAxis: 0 })],
			},
			nested: NESTED_DRAG_HANDLE,
			onNodeChange: ({
				editor,
				node,
				pos,
			}: {
				editor: Editor;
				node: PMNode | null;
				pos?: number;
			}) => {
				if (!dragHandleEl) return;
				if (!node || typeof pos !== "number" || pos < 0) {
					bindBlockDragHandle(dragHandleEl, editor, null);
					return;
				}
				bindBlockDragHandle(dragHandleEl, editor, { node, pos });
			},
			onElementDragStart: () => {
				if (dragHandleEl) notifyBlockDragHandleDragStart(dragHandleEl);
			},
		}),
	];
}
