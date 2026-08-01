import { mergeAttributes, Node } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { Transaction } from "@tiptap/pm/state";
import { SvelteNodeViewRenderer } from "svelte-tiptap";
import {
	emptyFooter,
	emptyHeader,
	type FooterConfig,
	type HeaderConfig,
	type LayoutApplyScope,
	type MarginMm,
	type PageDefaults,
	type PageLayout,
	type TypographyScale,
} from "../types";
import { normalizePageMode, type PageMode, DEFAULT_FREEFORM_GEOM, DEFAULT_FREEFORM_TEXT } from "../freeform/geometry";
import { buildPageContentForColumns } from "../utils/columnStructure";
import {
	findPageDepth,
	mergePageLayout,
	mergeTypography,
	normalizeMarginMm,
	normalizePageDefaults,
	normalizePageLayout,
	normalizeTypography,
} from "../utils/pageLayout";
import PageView from "./PageView.svelte";

function applyLayoutToPageNode(
	tr: Transaction,
	page: PMNode,
	pagePos: number,
	next: PageLayout,
	columnsChanged: boolean,
	options?: { writeLayoutAttr?: boolean },
) {
	const writeLayoutAttr = options?.writeLayoutAttr !== false;
	const nextAttrs = writeLayoutAttr
		? { ...page.attrs, layout: next }
		: { ...page.attrs };

	if (columnsChanged) {
		const content = buildPageContentForColumns(
			tr.doc.type.schema,
			page,
			next.columns,
		);
		const nextPage = page.type.create(nextAttrs, content);
		tr.replaceWith(pagePos, pagePos + page.nodeSize, nextPage);
		return;
	}

	if (!writeLayoutAttr) return;

	tr.setNodeMarkup(pagePos, undefined, nextAttrs);
}

function updatePageAtPos(
	tr: Transaction,
	pagePos: number,
	partial: Record<string, unknown>,
) {
	const page = tr.doc.nodeAt(pagePos);
	if (page?.type.name !== "page") return;

	tr.setNodeMarkup(pagePos, undefined, {
		...page.attrs,
		...partial,
	});
}

export const Page = Node.create({
	name: "page",
	/**
	 * Flow pages hold regular `block+` (paragraph, callout, …).
	 * Freeform pages hold only `freeformBlock+` (atom text/image objects).
	 * Mixing is rejected by the schema; see also FreeformPageGuard plugin.
	 */
	content: "freeformBlock+ | block+",
	defining: true,
	isolating: true,
	selectable: true,
	draggable: false,

	addAttributes() {
		return {
			mode: {
				default: "flow" as PageMode,
				parseHTML: (element) =>
					normalizePageMode(element.getAttribute("data-mode")),
				renderHTML: (attributes) => {
					const mode = normalizePageMode(attributes.mode);
					if (mode === "flow") return {};
					return { "data-mode": mode };
				},
			},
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
			marginMm: {
				default: null as MarginMm | null,
				parseHTML: (element) => {
					const raw = element.getAttribute("data-margin-mm");
					if (!raw) return null;
					try {
						const parsed = JSON.parse(raw);
						return normalizeMarginMm(parsed, { top: 0, right: 0, bottom: 0, left: 0 });
					} catch {
						return null;
					}
				},
				renderHTML: (attributes) => {
					if (!attributes.marginMm) return {};
					return {
						"data-margin-mm": JSON.stringify(attributes.marginMm),
					};
				},
			},
			typography: {
				default: null as Partial<TypographyScale> | null,
				parseHTML: (element) => {
					const raw = element.getAttribute("data-typography");
					if (!raw) return null;
					try {
						return JSON.parse(raw);
					} catch {
						return null;
					}
				},
				renderHTML: (attributes) => {
					if (!attributes.typography) return {};
					return {
						"data-typography": JSON.stringify(attributes.typography),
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

					// Inherit from pageDefaults: keep overrides null/empty so global edits apply.
					const attrs = {
						mode: "flow" as PageMode,
						header: emptyHeader(),
						footer: emptyFooter(),
						layout: null,
						marginMm: null,
						typography: null,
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
			insertFreeformPage:
				() =>
				({ editor, commands, state }) => {
					const { $from } = state.selection;
					const pageDepth = findPageDepth($from);
					const freeformType = state.schema.nodes.freeformBlock;
					if (!freeformType) return false;

					const block = freeformType.create({
						kind: "text",
						...DEFAULT_FREEFORM_GEOM,
						text: DEFAULT_FREEFORM_TEXT,
						src: "",
						alt: "",
					});
					const attrs = {
						mode: "freeform" as PageMode,
						header: emptyHeader(),
						footer: emptyFooter(),
						layout: null,
						marginMm: null,
						typography: null,
					};
					const json = state.schema.nodes.page.create(attrs, block).toJSON();

					if (pageDepth === -1) {
						return commands.insertContent(json);
					}

					const pagePos = $from.after(pageDepth);
					return editor
						.chain()
						.insertContentAt(pagePos, json)
						.focus(pagePos + 1)
						.run();
				},
			deletePage:
				(pos?: number) =>
				({ state, dispatch, tr }) => {
					let pageDepth = -1;
					let pageStart = -1;

					if (typeof pos === "number") {
						const page = state.doc.nodeAt(pos);
						if (page?.type.name !== "page") return false;
						pageStart = pos;
					} else {
						const { $from } = state.selection;
						pageDepth = findPageDepth($from);
						if (pageDepth === -1) return false;
						pageStart = $from.before(pageDepth);
					}

					const page = state.doc.nodeAt(pageStart);
					if (!page || page.type.name !== "page") return false;

					const pageCount = state.doc.childCount;
					if (pageCount <= 1) return false;

					if (dispatch) {
						dispatch(tr.delete(pageStart, pageStart + page.nodeSize));
					}
					return true;
				},
			setPageDefaults:
				(partial: Partial<PageDefaults>) =>
				({ state, dispatch, tr }) => {
					const defaults = normalizePageDefaults(state.doc.attrs.pageDefaults);
					const next: PageDefaults = {
						...defaults,
						...partial,
						layout: partial.layout
							? mergePageLayout(defaults.layout, partial.layout)
							: defaults.layout,
						marginMm: partial.marginMm
							? normalizeMarginMm(partial.marginMm, defaults.marginMm)
							: defaults.marginMm,
						typography: partial.typography
							? mergeTypography(defaults.typography, partial.typography)
							: defaults.typography,
						header: { ...defaults.header, ...(partial.header ?? {}) },
						footer: { ...defaults.footer, ...(partial.footer ?? {}) },
					};

					if (dispatch) {
						tr.setDocAttribute("pageDefaults", next);
						dispatch(tr);
					}
					return true;
				},
			setPageLayout:
				(
					partial: Partial<PageLayout>,
					options?: { scope?: LayoutApplyScope; pagePos?: number },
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
								if (normalizePageMode(currentPage.attrs.mode) === "freeform") {
									continue;
								}

								// Pages with an explicit layout override keep their own columns.
								if (currentPage.attrs.layout != null) continue;

								const pageColumns = defaults.layout.columns;
								applyLayoutToPageNode(
									tr,
									currentPage,
									mappedPos,
									next,
									columnsChanged || pageColumns !== next.columns,
									{ writeLayoutAttr: false },
								);
							}
							dispatch(tr);
						}
						return true;
					}

					let pagePos = options?.pagePos;
					let page: PMNode | null = null;

					if (typeof pagePos === "number") {
						page = state.doc.nodeAt(pagePos) ?? null;
					} else {
						const { $from } = state.selection;
						const pageDepth = findPageDepth($from);
						if (pageDepth === -1) return false;
						page = $from.node(pageDepth);
						pagePos = $from.before(pageDepth);
					}

					if (!page || page.type.name !== "page" || typeof pagePos !== "number") {
						return false;
					}

					if (normalizePageMode(page.attrs.mode) === "freeform") {
						return false;
					}

					const current = page.attrs.layout
						? normalizePageLayout(page.attrs.layout)
						: { ...defaults.layout };
					const next = mergePageLayout(current, partial);
					const columnsChanged =
						partial.columns !== undefined &&
						partial.columns !== current.columns;

					if (dispatch) {
						applyLayoutToPageNode(tr, page, pagePos, next, columnsChanged);
						dispatch(tr);
					}
					return true;
				},
			setPageMargins:
				(
					partial: Partial<MarginMm>,
					options?: { scope?: LayoutApplyScope; pagePos?: number },
				) =>
				({ state, dispatch, tr }) => {
					const scope: LayoutApplyScope = options?.scope ?? "page";
					const defaults = normalizePageDefaults(state.doc.attrs.pageDefaults);

					if (scope === "global") {
						const marginMm = normalizeMarginMm(partial, defaults.marginMm);
						if (dispatch) {
							tr.setDocAttribute("pageDefaults", {
								...defaults,
								marginMm,
							});
							dispatch(tr);
						}
						return true;
					}

					let pagePos = options?.pagePos;
					let page: PMNode | null = null;

					if (typeof pagePos === "number") {
						page = state.doc.nodeAt(pagePos) ?? null;
					} else {
						const { $from } = state.selection;
						const pageDepth = findPageDepth($from);
						if (pageDepth === -1) return false;
						page = $from.node(pageDepth);
						pagePos = $from.before(pageDepth);
					}

					if (!page || page.type.name !== "page" || typeof pagePos !== "number") {
						return false;
					}

					const current = normalizeMarginMm(
						page.attrs.marginMm ?? {},
						defaults.marginMm,
					);
					const marginMm = normalizeMarginMm(partial, current);

					if (dispatch) {
						updatePageAtPos(tr, pagePos, { marginMm });
						dispatch(tr);
					}
					return true;
				},
			setPageTypography:
				(
					partial: Partial<TypographyScale>,
					options?: { scope?: LayoutApplyScope; pagePos?: number },
				) =>
				({ state, dispatch, tr }) => {
					const scope: LayoutApplyScope = options?.scope ?? "page";
					const defaults = normalizePageDefaults(state.doc.attrs.pageDefaults);

					if (scope === "global") {
						const typography = mergeTypography(defaults.typography, partial);
						if (dispatch) {
							tr.setDocAttribute("pageDefaults", {
								...defaults,
								typography,
							});
							dispatch(tr);
						}
						return true;
					}

					let pagePos = options?.pagePos;
					let page: PMNode | null = null;

					if (typeof pagePos === "number") {
						page = state.doc.nodeAt(pagePos) ?? null;
					} else {
						const { $from } = state.selection;
						const pageDepth = findPageDepth($from);
						if (pageDepth === -1) return false;
						page = $from.node(pageDepth);
						pagePos = $from.before(pageDepth);
					}

					if (!page || page.type.name !== "page" || typeof pagePos !== "number") {
						return false;
					}

					const current = mergeTypography(
						defaults.typography,
						(page.attrs.typography as Partial<TypographyScale> | null) ?? {},
					);
					const typography = mergeTypography(current, partial);

					if (dispatch) {
						updatePageAtPos(tr, pagePos, { typography });
						dispatch(tr);
					}
					return true;
				},
			setPageHeader:
				(
					partial: Partial<HeaderConfig>,
					options?: { pagePos?: number },
				) =>
				({ state, dispatch, tr }) => {
					let pagePos = options?.pagePos;
					let page: PMNode | null = null;

					if (typeof pagePos === "number") {
						page = state.doc.nodeAt(pagePos) ?? null;
					} else {
						const { $from } = state.selection;
						const pageDepth = findPageDepth($from);
						if (pageDepth === -1) return false;
						page = $from.node(pageDepth);
						pagePos = $from.before(pageDepth);
					}

					if (!page || page.type.name !== "page" || typeof pagePos !== "number") {
						return false;
					}

					const header = {
						...(page.attrs.header as HeaderConfig),
						...partial,
					};

					if (dispatch) {
						updatePageAtPos(tr, pagePos, { header });
						dispatch(tr);
					}
					return true;
				},
			setPageFooter:
				(
					partial: Partial<FooterConfig>,
					options?: { pagePos?: number },
				) =>
				({ state, dispatch, tr }) => {
					let pagePos = options?.pagePos;
					let page: PMNode | null = null;

					if (typeof pagePos === "number") {
						page = state.doc.nodeAt(pagePos) ?? null;
					} else {
						const { $from } = state.selection;
						const pageDepth = findPageDepth($from);
						if (pageDepth === -1) return false;
						page = $from.node(pageDepth);
						pagePos = $from.before(pageDepth);
					}

					if (!page || page.type.name !== "page" || typeof pagePos !== "number") {
						return false;
					}

					const footer = {
						...(page.attrs.footer as FooterConfig),
						...partial,
					};

					if (dispatch) {
						updatePageAtPos(tr, pagePos, { footer });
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
			insertFreeformPage: () => ReturnType;
			deletePage: (pos?: number) => ReturnType;
			setPageDefaults: (partial: Partial<PageDefaults>) => ReturnType;
			setPageLayout: (
				partial: Partial<PageLayout>,
				options?: { scope?: LayoutApplyScope; pagePos?: number },
			) => ReturnType;
			setPageMargins: (
				partial: Partial<MarginMm>,
				options?: { scope?: LayoutApplyScope; pagePos?: number },
			) => ReturnType;
			setPageTypography: (
				partial: Partial<TypographyScale>,
				options?: { scope?: LayoutApplyScope; pagePos?: number },
			) => ReturnType;
			setPageHeader: (
				partial: Partial<HeaderConfig>,
				options?: { pagePos?: number },
			) => ReturnType;
			setPageFooter: (
				partial: Partial<FooterConfig>,
				options?: { pagePos?: number },
			) => ReturnType;
		};
	}
}
