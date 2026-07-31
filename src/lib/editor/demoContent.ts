import type { JSONContent } from "@tiptap/core";
import {
	ACTIVITY_DEFAULT_CLASS_NAME,
	CALLOUT_VARIANT_CLASS_NAME,
	FIGURE_DEFAULT_CLASS_NAME,
} from "./blockStyle";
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
				},
			},
			content: [
				{
					type: "columnLayout",
					attrs: { columns: 2, resizable: false },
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
									attrs: {
										variant: "conceituacao",
										title: null,
										className: CALLOUT_VARIANT_CLASS_NAME.conceituacao,
									},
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
										className: FIGURE_DEFAULT_CLASS_NAME,
									},
								},
								{
									type: "activityBlock",
									attrs: {
										title: "Agora é com você",
										className: ACTIVITY_DEFAULT_CLASS_NAME,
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
					type: "asideLayout",
					attrs: { side: "left", ratio: "1-3" },
					content: [
						{
							type: "aside",
							content: [
								{
									type: "heading",
									attrs: { level: 4 },
									content: [
										{
											type: "text",
											text: "Para saber mais",
										},
									],
								},
								{
									type: "figure",
									attrs: {
										src: "https://picsum.photos/280/360",
										alt: "Capa sugerida de material de apoio",
										caption: "Leitura complementar",
										className: FIGURE_DEFAULT_CLASS_NAME,
									},
								},
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Explore o material indicado e anote as ideias principais sobre equivalência de frações.",
										},
									],
								},
							],
						},
						{
							type: "main",
							content: [
								{
									type: "activityBlock",
									attrs: {
										title: "Pratique",
										className: ACTIVITY_DEFAULT_CLASS_NAME,
										items: [
											{
												id: "demo-aside-1",
												type: "open",
												label:
													"Cite um exemplo do cotidiano em que você usa frações equivalentes.",
												lines: 2,
											},
											{
												id: "demo-aside-2",
												type: "open",
												label:
													"Compare 3/6 e 1/2: o que permanece igual e o que muda?",
												lines: 3,
											},
										],
									},
									content: [
										{
											type: "paragraph",
											content: [
												{
													type: "text",
													text: "Responda com base no texto ao lado:",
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
					type: "callout",
					attrs: {
						variant: "dica",
						title: null,
						className: CALLOUT_VARIANT_CLASS_NAME.dica,
					},
					content: [
						{
							type: "paragraph",
							content: [
								{
									type: "text",
									text: "A seção com lateral é um bloco TipTap (asideLayout) — distinta das colunas da Diagramação.",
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
					left: "Experimento",
					center: "",
					right: "Colunas redimensionáveis",
					showPageNumber: true,
				},
				footer: { center: "Sandbox — branch experiment/resizable-columns" },
				layout: {
					columns: 1,
				},
			},
			content: [
				{
					type: "heading",
					attrs: { level: 2 },
					content: [
						{ type: "text", text: "Bloco: colunas redimensionáveis" },
					],
				},
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "Insira pelo menu do bloco (“Colunas redimensionáveis”) ou use os exemplos abaixo. Arraste blocos entre as colunas esquerda e direita; use o divisor ↔ para mudar as proporções. Compare com a Seção com lateral na página anterior.",
						},
					],
				},
				{
					type: "heading",
					attrs: { level: 4 },
					content: [{ type: "text", text: "Proporção 1:1" }],
				},
				{
					type: "columnLayout",
					attrs: {
						columns: 2,
						widths: [0.5, 0.5],
						resizable: true,
					},
					content: [
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Coluna esquerda — edite aqui ou arraste um bloco para esta célula.",
										},
									],
								},
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Segundo parágrafo à esquerda para testar o wrap ao redimensionar.",
										},
									],
								},
							],
						},
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Coluna direita — deve aceitar foco, digitação e drop de blocos (como no Notion).",
										},
									],
								},
								{
									type: "callout",
									attrs: {
										variant: "dica",
										title: null,
										className: CALLOUT_VARIANT_CLASS_NAME.dica,
									},
									content: [
										{
											type: "paragraph",
											content: [
												{
													type: "text",
													text: "Callout na coluna direita para validar blocos tipados.",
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
					type: "heading",
					attrs: { level: 4 },
					content: [{ type: "text", text: "Proporção ~1:3" }],
				},
				{
					type: "columnLayout",
					attrs: {
						columns: 2,
						widths: [0.25, 0.75],
						resizable: true,
					},
					content: [
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Lateral estreita (~25%).",
										},
									],
								},
							],
						},
						{
							type: "column",
							content: [
								{
									type: "paragraph",
									content: [
										{
											type: "text",
											text: "Fluxo largo (~75%). Arraste o gutter para aproximar do preset aside 1-3 e compare a UX com a página 2.",
										},
									],
								},
							],
						},
					],
				},
			],
		},
	],
};
