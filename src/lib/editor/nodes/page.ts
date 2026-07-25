import { mergeAttributes, Node } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { Transaction } from "@tiptap/pm/state";
import { SvelteNodeViewRenderer } from "svelte-tiptap";
import {
	emptyFooter,
	emptyHeader,
	type LayoutApplyScope,
	marginMmFromPreset,
	type PageDefaults,
	type PageLayout,
} from "../types";
import { buildPageContentForColumns } from "../utils/columnStructure";
import {
	findPageDepth,
	mergePageLayout,
	normalizePageDefaults,
	normalizePageLayout,
} from "../utils/pageLayout";
import PageView from "./PageView.svelte";

function applyLayoutToPageNode(
	tr: Transaction,
	page: PMNode,
	pagePos: number,
	next: PageLayout,
	columnsChanged: boolean,
) {
	if (columnsChanged) {
		const content = buildPageContentForColumns(
			tr.doc.type.schema,
			page,
			next.columns,
		);
		const nextPage = page.type.create({ ...page.attrs, layout: next }, content);
		tr.replaceWith(pagePos, pagePos + page.nodeSize, nextPage);
		return;
	}

	tr.setNodeMarkup(pagePos, undefined, {
		...page.attrs,
		layout: next,
	});
}

export const Page = Node.create({
	name: "page",
	// Intentionally NOT in group "block" — pages only nest under doc (content: page+).
	content: "block+",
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
			layout: {
				default: null as PageLayout | null,
				parseHTML: (element) => {
					const raw = element.getAttribute("data-layout");
					if (!raw) return null;
					try {
						return normalizePageLayout(JSON.parse(raw));
					} catch {
						return null;
					}
				},
				renderHTML: (attributes) => {
					if (!attributes.layout) return {};
					return {
						"data-layout": JSON.stringify(
							normalizePageLayout(attributes.layout),
						),
					};
				},
			},
		};
	},

	parseHTML() {
		return [{ tag: 'section[data-type="page"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return [
			"section",
			mergeAttributes(HTMLAttributes, { "data-type": "page" }),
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
					const pageDepth = findPageDepth($from);
					const defaults = normalizePageDefaults(
						state.doc.attrs.pageDefaults as PageDefaults | undefined,
					);
					const paragraph = state.schema.nodes.paragraph?.create();
					if (!paragraph) return false;

					const attrs = {
						header: {
							...emptyHeader(),
							...defaults.header,
						},
						footer: {
							...emptyFooter(),
							...defaults.footer,
						},
						layout: { ...defaults.layout },
					};

					const shell = state.schema.nodes.page.create(attrs, paragraph);
					const content =
						defaults.layout.columns > 1
							? buildPageContentForColumns(
									state.schema,
									shell,
									defaults.layout.columns,
								)
							: paragraph;
					const json = state.schema.nodes.page.create(attrs, content).toJSON();

					if (pageDepth === -1) {
						return commands.insertContent(json);
					}

					const pagePos = $from.after(pageDepth);
					return editor
						.chain()
						.insertContentAt(pagePos, json)
						.focus(pagePos + 2)
						.run();
				},
			deletePage:
				() =>
				({ state, dispatch, tr }) => {
					const { $from } = state.selection;
					const pageDepth = findPageDepth($from);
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
			setPageLayout:
				(
					partial: Partial<PageLayout>,
					options?: { scope?: LayoutApplyScope },
				) =>
				({ state, dispatch, tr }) => {
					const scope: LayoutApplyScope = options?.scope ?? "page";
					const defaults = normalizePageDefaults(state.doc.attrs.pageDefaults);

					if (scope === "global") {
						const next = mergePageLayout(defaults.layout, partial);
						const columnsChanged =
							partial.columns !== undefined &&
							partial.columns !== defaults.layout.columns;

						if (dispatch) {
							tr.setDocAttribute("pageDefaults", {
								...defaults,
								layout: next,
								marginMm: marginMmFromPreset(next.marginPreset),
							});

							const pages: { node: PMNode; pos: number }[] = [];
							state.doc.forEach((child, offset) => {
								if (child.type.name === "page") {
									pages.push({ node: child, pos: offset });
								}
							});

							for (let i = pages.length - 1; i >= 0; i--) {
								const { pos } = pages[i];
								const mappedPos = tr.mapping.map(pos);
								const currentPage = tr.doc.nodeAt(mappedPos);
								if (currentPage?.type.name !== "page") continue;

								const pageColumns = currentPage.attrs.layout
									? normalizePageLayout(currentPage.attrs.layout).columns
									: defaults.layout.columns;
								applyLayoutToPageNode(
									tr,
									currentPage,
									mappedPos,
									next,
									columnsChanged || pageColumns !== next.columns,
								);
							}
							dispatch(tr);
						}
						return true;
					}

					const { $from } = state.selection;
					const pageDepth = findPageDepth($from);
					if (pageDepth === -1) return false;

					const page = $from.node(pageDepth);
					const current = page.attrs.layout
						? normalizePageLayout(page.attrs.layout)
						: { ...defaults.layout };
					const next = mergePageLayout(current, partial);
					const pagePos = $from.before(pageDepth);
					const columnsChanged =
						partial.columns !== undefined &&
						partial.columns !== current.columns;

					if (dispatch) {
						applyLayoutToPageNode(tr, page, pagePos, next, columnsChanged);
						dispatch(tr);
					}
					return true;
				},
		};
	},
});

declare module "@tiptap/core" {
	interface Commands<ReturnType> {
		page: {
			insertPage: () => ReturnType;
			deletePage: () => ReturnType;
			setPageLayout: (
				partial: Partial<PageLayout>,
				options?: { scope?: LayoutApplyScope },
			) => ReturnType;
		};
	}
}
