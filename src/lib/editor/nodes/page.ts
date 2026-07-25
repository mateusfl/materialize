import { Node, mergeAttributes } from '@tiptap/core';
import { SvelteNodeViewRenderer } from 'svelte-tiptap';
import PageView from './PageView.svelte';
import { emptyFooter, emptyHeader } from '../types';

export const Page = Node.create({
	name: 'page',
	// Intentionally NOT in group "block" — pages only nest under doc (content: page+).
	content: 'block+',
	defining: true,
	isolating: true,
	selectable: true,
	draggable: false,

	addAttributes() {
		return {
			header: {
				default: emptyHeader,
			},
			footer: {
				default: emptyFooter,
			},
		};
	},

	parseHTML() {
		return [{ tag: 'section[data-type="page"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			'section',
			mergeAttributes(HTMLAttributes, { 'data-type': 'page' }),
			0,
		];
	},

	addNodeView() {
		return SvelteNodeViewRenderer(PageView);
	},

	addCommands() {
		return {
			insertPage:
				() =>
				({ editor, commands, state }) => {
					const { $from } = state.selection;
					let pageDepth = -1;
					for (let d = $from.depth; d >= 0; d--) {
						if ($from.node(d).type.name === 'page') {
							pageDepth = d;
							break;
						}
					}

					const defaults = state.doc.attrs.pageDefaults as
						| {
								header?: Record<string, unknown>;
								footer?: Record<string, unknown>;
						  }
						| undefined;

					const pageNode = {
						type: this.name,
						attrs: {
							header: {
								...emptyHeader(),
								...(defaults?.header ?? {}),
							},
							footer: {
								...emptyFooter(),
								...(defaults?.footer ?? {}),
							},
						},
						content: [{ type: 'paragraph' }],
					};

					if (pageDepth === -1) {
						return commands.insertContent(pageNode);
					}

					const pagePos = $from.after(pageDepth);
					return editor
						.chain()
						.insertContentAt(pagePos, pageNode)
						.focus(pagePos + 2)
						.run();
				},
			deletePage:
				() =>
				({ state, dispatch, tr }) => {
					const { $from } = state.selection;
					let pageDepth = -1;
					for (let d = $from.depth; d >= 0; d--) {
						if ($from.node(d).type.name === 'page') {
							pageDepth = d;
							break;
						}
					}
					if (pageDepth === -1) return false;

					const page = $from.node(pageDepth);
					const pageStart = $from.before(pageDepth);
					const pageCount = state.doc.childCount;
					if (pageCount <= 1) return false;

					if (dispatch) {
						dispatch(tr.delete(pageStart, pageStart + page.nodeSize));
					}
					return true;
				},
		};
	},
});

declare module '@tiptap/core' {
	interface Commands<ReturnType> {
		page: {
			insertPage: () => ReturnType;
			deletePage: () => ReturnType;
		};
	}
}
