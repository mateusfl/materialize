import { Node, mergeAttributes } from '@tiptap/core';
import { SvelteNodeViewRenderer } from 'svelte-tiptap';
import CalloutView from './CalloutView.svelte';
import { isCalloutVariant } from '../types';

export const Callout = Node.create({
	name: 'callout',
	group: 'block',
	content: 'block+',
	defining: true,

	addAttributes() {
		return {
			variant: {
				default: 'conceituacao',
				parseHTML: (element) => {
					const value = element.getAttribute('data-variant');
					return isCalloutVariant(value) ? value : 'conceituacao';
				},
				renderHTML: (attributes) => ({
					'data-variant': attributes.variant,
				}),
			},
			title: {
				default: null,
				parseHTML: (element) => element.getAttribute('data-title'),
				renderHTML: (attributes) =>
					attributes.title ? { 'data-title': attributes.title } : {},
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
		return [{ tag: 'div[data-type="callout"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			'div',
			mergeAttributes(HTMLAttributes, { 'data-type': 'callout' }),
			0,
		];
	},

	addNodeView() {
		return SvelteNodeViewRenderer(CalloutView);
	},
});
