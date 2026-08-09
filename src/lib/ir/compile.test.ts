import { describe, expect, test } from "bun:test";
import type { JSONContent } from "@tiptap/core";
import { demoContent } from "$lib/editor/demoContent";
import { compileToIr } from "./compile";
import { CompileIrError } from "./errors";
import { IR_A4_HEIGHT_MM, IR_A4_WIDTH_MM } from "./types";

function flowDoc(blocks: JSONContent[]): JSONContent {
	return {
		type: "doc",
		attrs: {
			pageDefaults: {
				format: "A4",
				marginMm: { top: 5, right: 5, bottom: 10, left: 5 },
				layout: { columns: 1 },
				typography: {
					h1: { sizePx: 26, weight: "bold" },
					h2: { sizePx: 22, weight: "regular" },
					h3: { sizePx: 17, weight: "regular" },
					h4: { sizePx: 15, weight: "regular" },
					body: { sizePx: 14, weight: "regular" },
					header: { sizePx: 13, weight: "regular" },
					footer: { sizePx: 12, weight: "regular" },
				},
				header: {
					left: "Matemática",
					center: "",
					right: "{page}",
					showPageNumber: true,
				},
				footer: { center: "Material do aluno" },
			},
		},
		content: [
			{
				type: "page",
				attrs: { mode: "flow" },
				content: blocks,
			},
		],
	};
}

describe("compileToIr flow", () => {
	test("heading + paragraph with chrome resolved", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "heading",
					attrs: { level: 1 },
					content: [{ type: "text", text: "Título" }],
				},
				{
					type: "paragraph",
					content: [
						{ type: "text", text: "Olá " },
						{ type: "text", marks: [{ type: "bold" }], text: "mundo" },
					],
				},
			]),
		);
		expect(ir.schemaVersion).toBe(1);
		expect(ir.pages).toHaveLength(1);
		const page = ir.pages[0]!;
		expect(page.widthMm).toBe(IR_A4_WIDTH_MM);
		expect(page.heightMm).toBe(IR_A4_HEIGHT_MM);
		expect(page.header?.left).toBe("Matemática");
		expect(page.header?.right).toBe("1");
		expect(page.footer?.center).toBe("Material do aluno");
		expect(page.boxes.some((b) => b.kind === "text")).toBe(true);
		const textBox = page.boxes.find((b) => b.kind === "text");
		expect(textBox?.kind).toBe("text");
		if (textBox?.kind === "text") {
			expect(textBox.blocks.length).toBeGreaterThanOrEqual(1);
			const bold = textBox.blocks
				.flatMap((b) => b.content)
				.find((i) => i.type === "text" && i.text === "mundo");
			expect(bold?.type === "text" && bold.style?.fontWeight).toBe(700);
		}
	});

	test("places columnLayout side by side with distinct x", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "columnLayout",
					attrs: { columns: 2, widths: [0.5, 0.5] },
					content: [
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "A" }],
								},
							],
						},
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "B" }],
								},
							],
						},
					],
				},
			]),
		);
		const textBoxes = ir.pages[0]!.boxes.filter((b) => b.kind === "text");
		expect(textBoxes.length).toBeGreaterThanOrEqual(2);
		const boxA = textBoxes.find((b) =>
			b.kind === "text" &&
			b.blocks.some((block) =>
				block.content.some((i) => i.type === "text" && i.text === "A"),
			),
		);
		const boxB = textBoxes.find((b) =>
			b.kind === "text" &&
			b.blocks.some((block) =>
				block.content.some((i) => i.type === "text" && i.text === "B"),
			),
		);
		expect(boxA).toBeDefined();
		expect(boxB).toBeDefined();
		expect(boxA!.rect.x).not.toBe(boxB!.rect.x);
		expect(Math.abs(boxA!.rect.y - boxB!.rect.y)).toBeLessThan(1);
	});

	test("columnLayout respects width fractions", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "columnLayout",
					attrs: { columns: 2, widths: [0.25, 0.75] },
					content: [
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "narrow" }],
								},
							],
						},
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "wide" }],
								},
							],
						},
					],
				},
			]),
		);
		const textBoxes = ir.pages[0]!.boxes.filter((b) => b.kind === "text");
		const narrow = textBoxes.find((b) =>
			b.kind === "text" &&
			b.blocks.some((block) =>
				block.content.some((i) => i.type === "text" && i.text === "narrow"),
			),
		);
		const wide = textBoxes.find((b) =>
			b.kind === "text" &&
			b.blocks.some((block) =>
				block.content.some((i) => i.type === "text" && i.text === "wide"),
			),
		);
		expect(narrow).toBeDefined();
		expect(wide).toBeDefined();
		expect(wide!.rect.w).toBeGreaterThan(narrow!.rect.w * 2);
	});

	test("asideLayout left 1-3 places aside narrower than main", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "asideLayout",
					attrs: { side: "left", ratio: "1-3" },
					content: [
						{
							type: "aside",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "aside text" }],
								},
							],
						},
						{
							type: "main",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "main text" }],
								},
							],
						},
					],
				},
			]),
		);
		const textBoxes = ir.pages[0]!.boxes.filter((b) => b.kind === "text");
		const aside = textBoxes.find((b) =>
			b.kind === "text" &&
			b.blocks.some((block) =>
				block.content.some((i) => i.type === "text" && i.text === "aside text"),
			),
		);
		const main = textBoxes.find((b) =>
			b.kind === "text" &&
			b.blocks.some((block) =>
				block.content.some((i) => i.type === "text" && i.text === "main text"),
			),
		);
		expect(aside).toBeDefined();
		expect(main).toBeDefined();
		expect(aside!.rect.x).toBeLessThan(main!.rect.x);
		expect(main!.rect.w).toBeGreaterThan(aside!.rect.w * 2);
		const shell = ir.pages[0]!.boxes.find(
			(b) => b.kind === "shape" && b.chrome.fill === "#faf5ff",
		);
		expect(shell?.kind).toBe("shape");
		if (shell?.kind === "shape") {
			expect(shell.chrome.border?.sides).toEqual({
				top: true,
				right: false,
				bottom: false,
				left: false,
			});
			expect(shell.rect.x).toBeLessThanOrEqual(aside!.rect.x);
			expect(shell.rect.w).toBeGreaterThanOrEqual(aside!.rect.w);
		}
	});

	test("demoContent page-1 has side-by-side columns", () => {
		const ir = compileToIr(demoContent);
		const page = ir.pages[0]!;
		const leftHeading = page.boxes.find(
			(b) =>
				b.kind === "text" &&
				b.blocks.some((block) =>
					block.content.some(
						(i) => i.type === "text" && i.text === "Frações equivalentes",
					),
				),
		);
		const image = page.boxes.find((b) => b.kind === "image");
		expect(leftHeading).toBeDefined();
		expect(image).toBeDefined();
		expect(leftHeading!.rect.x).not.toBe(image!.rect.x);
		expect(Math.abs(leftHeading!.rect.y - image!.rect.y)).toBeLessThan(1);
	});

	test("compiles callout with chrome on text box", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "callout",
					attrs: { variant: "conceituacao" },
					content: [
						{
							type: "paragraph",
							content: [{ type: "text", text: "Conceito pedagógico" }],
						},
					],
				},
			]),
		);
		const page = ir.pages[0]!;
		const panelBox = page.boxes.find(
			(b) => b.kind === "text" && b.chrome?.fill === "#f0fdf4",
		);
		expect(panelBox?.kind).toBe("text");
		if (panelBox?.kind === "text") {
			expect(panelBox.chrome?.border?.sides).toEqual({
				top: false,
				right: false,
				bottom: false,
				left: true,
			});
			const texts = panelBox.blocks
				.flatMap((b) => b.content)
				.filter((i) => i.type === "text")
				.map((i) => (i.type === "text" ? i.text : ""));
			expect(texts.join("")).toContain("Conceituação");
			expect(texts.join("")).toContain("Conceito pedagógico");
		}
		expect(page.diagnostics?.some((d) => d.code === "degraded")).toBeFalsy();
	});

	test("callout uses custom title and className chrome", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "callout",
					attrs: {
						variant: "atencao",
						title: "CUIDADO COM ESTA CONFUSÃO",
						className:
							"bg-amber-50 border-4 border-orange-500 rounded-full pt-3 pr-4 pb-3 pl-4",
					},
					content: [
						{
							type: "paragraph",
							content: [{ type: "text", text: "Corpo" }],
						},
					],
				},
			]),
		);
		const panel = ir.pages[0]!.boxes.find(
			(b) => b.kind === "text" && b.chrome?.fill === "#fffbeb",
		);
		expect(panel?.kind).toBe("text");
		if (panel?.kind === "text") {
			const texts = panel.blocks
				.flatMap((b) => b.content)
				.filter((i) => i.type === "text")
				.map((i) => (i.type === "text" ? i.text : ""));
			expect(texts[0]).toBe("CUIDADO COM ESTA CONFUSÃO");
			expect(panel.chrome?.border?.sides).toEqual({
				top: true,
				right: true,
				bottom: true,
				left: true,
			});
			expect(panel.chrome?.radiusMm).toBeGreaterThan(100);
		}
	});

	test("compiles figure with image box and caption", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "figure",
					attrs: {
						src: "https://example.com/pic.png",
						alt: "Diagrama",
						caption: "Figura 1 — exemplo",
					},
				},
			]),
		);
		const page = ir.pages[0]!;
		expect(page.boxes.some((b) => b.kind === "image")).toBe(true);
		const image = page.boxes.find((b) => b.kind === "image");
		expect(image?.kind === "image" && image.src).toContain("example.com");
		const caption = page.boxes
			.filter((b) => b.kind === "text")
			.flatMap((b) => (b.kind === "text" ? b.blocks : []))
			.flatMap((b) => b.content)
			.find((i) => i.type === "text" && i.text.includes("Figura 1"));
		expect(caption).toBeDefined();
	});

	test("compiles activityBlock with numbered items and chrome", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "activityBlock",
					attrs: {
						title: "Pratique",
						items: [
							{ id: "a", type: "open", label: "Primeira questão", lines: 2 },
							{ id: "b", type: "open", label: "Segunda questão", lines: 1 },
						],
					},
					content: [
						{
							type: "paragraph",
							content: [{ type: "text", text: "Resolva:" }],
						},
					],
				},
			]),
		);
		const activityBox = ir.pages[0]!.boxes.find(
			(b) =>
				b.kind === "text" &&
				b.chrome?.border?.sides?.top === true &&
				b.chrome?.border?.sides?.right === true,
		);
		expect(activityBox?.kind).toBe("text");
		const blocks =
			activityBox?.kind === "text" ? activityBox.blocks : [];
		const titled = blocks.find((b) =>
			b.content.some((i) => i.type === "text" && i.text === "Pratique"),
		);
		expect(titled).toBeDefined();
		const item = blocks.find((b) => b.marker?.text === "1.");
		expect(item?.content.some((i) => i.type === "text" && i.text === "Primeira questão")).toBe(
			true,
		);
	});

	test("compiles bulletList with markers", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "bulletList",
					content: [
						{
							type: "listItem",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "Item A" }],
								},
							],
						},
						{
							type: "listItem",
							content: [
								{
									type: "paragraph",
									content: [{ type: "text", text: "Item B" }],
								},
							],
						},
					],
				},
			]),
		);
		const blocks = ir.pages[0]!.boxes
			.filter((b) => b.kind === "text")
			.flatMap((b) => (b.kind === "text" ? b.blocks : []));
		const markers = blocks
			.map((b) => b.marker?.text)
			.filter((m): m is string => m != null);
		expect(markers).toContain("•");
		const texts = blocks
			.flatMap((b) => b.content)
			.filter((i) => i.type === "text")
			.map((i) => (i.type === "text" ? i.text : ""));
		expect(texts.join("")).toContain("Item A");
		expect(texts.join("")).toContain("Item B");
	});

	test("compiles demoContent without throwing", () => {
		const ir = compileToIr(demoContent);
		expect(ir.pages.length).toBeGreaterThanOrEqual(1);
		expect(ir.schemaVersion).toBe(1);
	});

	test("fail-closed names unsupported node type", () => {
		expect(() =>
			compileToIr(
				flowDoc([
					{
						type: "table",
						content: [
							{
								type: "paragraph",
								content: [{ type: "text", text: "x" }],
							},
						],
					},
				]),
			),
		).toThrow(CompileIrError);
		try {
			compileToIr(
				flowDoc([
					{
						type: "table",
						content: [
							{
								type: "paragraph",
								content: [{ type: "text", text: "x" }],
							},
						],
					},
				]),
			);
		} catch (e) {
			expect(e).toBeInstanceOf(CompileIrError);
			expect((e as CompileIrError).nodeType).toBe("table");
			expect((e as CompileIrError).message).toContain("table");
		}
	});
});

describe("compileToIr freeform", () => {
	test("maps freeformBlock text and image with px→mm rects", () => {
		const ir = compileToIr({
			type: "doc",
			content: [
				{
					type: "page",
					attrs: { mode: "freeform" },
					content: [
						{
							type: "freeformBlock",
							attrs: {
								kind: "text",
								x: 79.4,
								y: 112.3,
								w: 210,
								h: 80,
								text: "Livre",
							},
						},
						{
							type: "freeformBlock",
							attrs: {
								kind: "image",
								x: 0,
								y: 0,
								w: 100,
								h: 50,
								src: "data:image/png;base64,aaa",
								alt: "pic",
							},
						},
					],
				},
			],
		});
		expect(ir.pages).toHaveLength(1);
		const boxes = ir.pages[0]!.boxes;
		expect(boxes).toHaveLength(2);
		const text = boxes.find((b) => b.kind === "text");
		const image = boxes.find((b) => b.kind === "image");
		expect(text?.rect.x).toBeCloseTo(21, 0);
		expect(text?.rect.y).toBeCloseTo(29.7, 0);
		expect(image?.kind === "image" && image.src).toContain("data:image");
	});

	test("fail-closed when freeform image lacks src", () => {
		expect(() =>
			compileToIr({
				type: "doc",
				content: [
					{
						type: "page",
						attrs: { mode: "freeform" },
						content: [
							{
								type: "freeformBlock",
								attrs: {
									kind: "image",
									x: 0,
									y: 0,
									w: 40,
									h: 40,
									src: "",
								},
							},
						],
					},
				],
			}),
		).toThrow(CompileIrError);
	});

	test("mixed flow + freeform document", () => {
		const ir = compileToIr({
			type: "doc",
			content: [
				{
					type: "page",
					attrs: { mode: "flow" },
					content: [
						{
							type: "paragraph",
							content: [{ type: "text", text: "Flow" }],
						},
					],
				},
				{
					type: "page",
					attrs: { mode: "freeform" },
					content: [
						{
							type: "freeformBlock",
							attrs: {
								kind: "text",
								x: 10,
								y: 10,
								w: 100,
								h: 40,
								text: "FF",
							},
						},
					],
				},
			],
		});
		expect(ir.pages).toHaveLength(2);
		expect(ir.pages[0]!.boxes.every((b) => b.kind === "text")).toBe(true);
		expect(ir.pages[1]!.boxes).toHaveLength(1);
	});
});

describe("compileToIr overflow", () => {
	test("emits overflow diagnostic when content exceeds mancha", () => {
		const many = Array.from({ length: 80 }, (_, i) => ({
			type: "paragraph" as const,
			content: [
				{
					type: "text" as const,
					text: `Parágrafo ${i} com texto longo o bastante para empilhar além da mancha útil da página A4 neste MVP de compile.`,
				},
			],
		}));
		const ir = compileToIr(flowDoc(many));
		const page = ir.pages[0]!;
		const overflow = page.diagnostics?.find((d) => d.code === "overflow");
		expect(overflow).toBeDefined();
		expect(overflow?.level).toBe("warning");
		for (const box of page.boxes) {
			expect(box.rect.y + box.rect.h).toBeLessThanOrEqual(
				IR_A4_HEIGHT_MM + 0.01,
			);
		}
	});
});
