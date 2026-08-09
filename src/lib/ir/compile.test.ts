import { describe, expect, test } from "bun:test";
import type { JSONContent } from "@tiptap/core";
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

	test("unwraps columnLayout without inventing columns", () => {
		const ir = compileToIr(
			flowDoc([
				{
					type: "columnLayout",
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
		const texts = ir.pages[0]!.boxes
			.filter((b) => b.kind === "text")
			.flatMap((b) => (b.kind === "text" ? b.blocks : []))
			.flatMap((block) => block.content)
			.filter((i) => i.type === "text")
			.map((i) => (i.type === "text" ? i.text : ""));
		expect(texts.join("")).toContain("A");
		expect(texts.join("")).toContain("B");
	});

	test("fail-closed names unsupported node type", () => {
		expect(() =>
			compileToIr(
				flowDoc([
					{
						type: "callout",
						attrs: { variant: "dica" },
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
						type: "callout",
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
			expect((e as CompileIrError).nodeType).toBe("callout");
			expect((e as CompileIrError).message).toContain("callout");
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
