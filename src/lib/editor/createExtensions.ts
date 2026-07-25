import { StarterKit } from '@tiptap/starter-kit';
import { NodeRange } from '@tiptap/extension-node-range';
import { DragHandle } from '@tiptap/extension-drag-handle';
import type { Editor } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import { ExtendedDocument } from './extensions/document';
import { Page } from './nodes/page';
import { Callout } from './nodes/callout';
import { Figure } from './nodes/figure';
import { ActivityBlock } from './nodes/activityBlock';
import {
	bindBlockDragHandle,
	createBlockDragHandleElement,
	notifyBlockDragHandleDragStart,
} from './blockDragHandle';

export function createEditorExtensions() {
	let dragHandleEl: HTMLElement | null = null;

	return [
		StarterKit.configure({
			document: false,
		}),
		ExtendedDocument,
		Page,
		Callout,
		Figure,
		ActivityBlock,
		NodeRange,
		DragHandle.configure({
			render: () => {
				dragHandleEl = createBlockDragHandleElement();
				return dragHandleEl;
			},
			computePositionConfig: {
				placement: 'left-start',
				strategy: 'absolute',
			},
			nested: {
				defaultRules: true,
				rules: [
					{
						id: 'skipPageContainers',
						evaluate: ({ node }) => {
							if (node.type.name === 'page') return 1000;
							return 0;
						},
					},
				],
			},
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
				if (!node || typeof pos !== 'number' || pos < 0) {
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
