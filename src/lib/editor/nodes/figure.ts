import { Node, mergeAttributes } from '@tiptap/core';
import { SvelteNodeViewRenderer } from 'svelte-tiptap';
import FigureView from './FigureView.svelte';

export const Figure = Node.create({
	name: 'figure',
	group: 'block',
	atom: true,
	draggable: true,

	addAttributes() {
		return {
			src: { default: '' },
			alt: { default: '' },
			caption: { default: '' },
		};
	},

	parseHTML() {
		return [{ tag: 'figure[data-type="figure"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			'figure',
			mergeAttributes(HTMLAttributes, { 'data-type': 'figure' }),
		];
	},

	addNodeView() {
		return SvelteNodeViewRenderer(FigureView);
	},
});
