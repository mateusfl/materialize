import type { Editor } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { FOCUS_NO_SCROLL, preserveScroll } from "./utils/preserveScroll";

export type ConversionOption = {
	id: string;
	label: string;
};

export function getConversionOptions(node: PMNode): ConversionOption[] {
	const name = node.type.name;

	if (name === "paragraph") {
		return [
			{ id: "heading-1", label: "Título H1" },
			{ id: "heading-2", label: "Título H2" },
			{ id: "heading-3", label: "Título H3" },
		];
	}

	if (name === "heading") {
		const level = node.attrs.level as number;
		const options: ConversionOption[] = [
			{ id: "paragraph", label: "Parágrafo" },
		];
		for (const nextLevel of [1, 2, 3] as const) {
			if (nextLevel !== level) {
				options.push({
					id: `heading-${nextLevel}`,
					label: `Título H${nextLevel}`,
				});
			}
		}
		return options;
	}

	if (name === "bulletList") {
		return [{ id: "orderedList", label: "Lista numerada" }];
	}

	if (name === "orderedList") {
		return [{ id: "bulletList", label: "Lista com marcadores" }];
	}

	return [];
}

export function convertBlock(
	editor: Editor,
	pos: number,
	node: PMNode,
	conversionId: string,
): void {
	preserveScroll(() => {
		editor
			.chain()
			.focus(undefined, FOCUS_NO_SCROLL)
			.command(({ tr, state }) => {
				const { schema } = state;

				if (conversionId === "paragraph") {
					tr.setNodeMarkup(pos, schema.nodes.paragraph);
					return true;
				}

				if (conversionId.startsWith("heading-")) {
					const level = Number.parseInt(
						conversionId.slice("heading-".length),
						10,
					);
					if (level < 1 || level > 3) return false;
					tr.setNodeMarkup(pos, schema.nodes.heading, { level });
					return true;
				}

				if (conversionId === "bulletList" || conversionId === "orderedList") {
					const target = schema.nodes[conversionId];
					if (!target) return false;
					tr.setNodeMarkup(pos, target, node.attrs);
					return true;
				}

				return false;
			})
			.run();
	});
}
