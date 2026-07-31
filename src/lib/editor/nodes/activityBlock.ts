import { Node, mergeAttributes } from '@tiptap/core';
import { SvelteNodeViewRenderer } from 'svelte-tiptap';
import ActivityBlockView from './ActivityBlockView.svelte';

export const ActivityBlock = Node.create({
	name: 'activityBlock',
	group: 'block',
	content: 'block+',
	defining: true,

	addAttributes() {
		return {
			title: { default: 'Agora é com você' },
			items: {
				default: () => [
					{
						id: crypto.randomUUID(),
						type: 'open' as const,
						label: '',
						lines: 2,
					},
				],
			},
			className: {
				default: '',
				parseHTML: (element) => element.getAttribute('data-classname') ?? '',
				renderHTML: (attributes) =>
					attributes.className
						? { 'data-classname': attributes.className }
						: {},
			},
		};
	},

	parseHTML() {
		return [{ tag: 'div[data-type="activity-block"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			'div',
			mergeAttributes(HTMLAttributes, { 'data-type': 'activity-block' }),
			0,
		];
	},

	addNodeView() {
		return SvelteNodeViewRenderer(ActivityBlockView);
	},
});
