import type { JSONContent } from "@tiptap/core";
import { DEFAULT_PAGE_DEFAULTS } from "./types";

export const demoContent: JSONContent = {
	type: "doc",
	attrs: {
		version: 1,
		pageDefaults: DEFAULT_PAGE_DEFAULTS,
	},
	content: [
		{
			type: "page",
			attrs: {
				header: {
					left: "Matemática · 6º ano",
					center: "",
					right: "{page}",
					showPageNumber: true,
				},
				footer: { center: "Material do aluno" },
				layout: {
					columns: 2,
					marginPreset: "compact",
					spacingPreset: "tight",
				},
			},
			content: [
				{
					type: "columnLayout",
					attrs: { columns: 2 },
					content: [
						{
							type: "column",
							content: [
								{
									type: "heading",
									attrs: { level: 2 },
									content: [{ type: "text", text: "Frações equivalentes" }],
								},
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Duas frações representam a mesma quantidade quando seus numeradores e denominadores são proporcionais. Neste capítulo, você vai explorar essa ideia com modelos visuais e exemplos do cotidiano.",
										},
									],
								},
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Observe as figuras e reflita: quantas partes iguais o retângulo foi dividido? Qual fração cada parte representa?",
										},
									],
								},
								{
									type: "callout",
									attrs: { variant: "conceituacao", title: null },
									content: [
										{
											type: "paragraph",
											content: [
												{
													type: "text",
													text: "Frações equivalentes",
													marks: [{ type: "bold" }],
												},
												{
													type: "text",
													text: " são aquelas que representam a mesma parte do inteiro, mesmo com numeradores e denominadores diferentes.",
												},
											],
										},
									],
								},
							],
						},
						{
							type: "column",
							content: [
								{
									type: "figure",
									attrs: {
										src: "https://picsum.photos/500/320",
										alt: "Retângulo dividido em oitavos e quartos mostrando frações equivalentes",
										caption: "Figura 1 — Frações equivalentes",
									},
								},
								{
									type: "activityBlock",
									attrs: {
										title: "Agora é com você",
										items: [
											{
												id: "demo-item-1",
												type: "open",
												label: "Escreva duas frações equivalentes a 1/2.",
												lines: 2,
											},
											{
												id: "demo-item-2",
												type: "open",
												label: "Desenhe um modelo de área para 3/4.",
												lines: 4,
											},
											{
												id: "demo-item-3",
												type: "open",
												label:
													"Explique com suas palavras por que 2/4 e 1/2 são equivalentes.",
												lines: 3,
											},
										],
									},
									content: [
										{
											type: "paragraph",
											content: [{ type: "text", text: "Resolva no caderno:" }],
										},
									],
								},
							],
						},
					],
				},
			],
		},
		{
			type: "page",
			attrs: {
				header: {
					left: "Unidade 3 — Números racionais",
					center: "",
					right: "Matemática · 6º ano",
					showPageNumber: true,
				},
				footer: { center: "Material do aluno" },
				layout: {
					columns: 1,
					marginPreset: "compact",
					spacingPreset: "tight",
				},
			},
			content: [
				{
					type: "heading",
					attrs: { level: 3 },
					content: [{ type: "text", text: "Exercícios complementares" }],
				},
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "Continue praticando com os exercícios abaixo. Lembre-se de justificar suas respostas.",
						},
					],
				},
				{
					type: "callout",
					attrs: { variant: "dica", title: null },
					content: [
						{
							type: "paragraph",
							content: [
								{
									type: "text",
									text: "Passe o mouse sobre um bloco e use o handle à esquerda para reordenar o conteúdo.",
								},
							],
						},
					],
				},
			],
		},
	],
};
