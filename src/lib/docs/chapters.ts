/**
 * Manual técnico do Materialize — catálogo de capítulos.
 * Ordem = ordem de leitura sugerida na sidebar.
 */

export type DocChapter = {
	slug: string;
	title: string;
	/** Uma linha para a sidebar e o índice. */
	blurb: string;
};

export const DOC_CHAPTERS: DocChapter[] = [
	{
		slug: "visao-geral",
		title: "Visão geral",
		blurb:
			"Bancada de trabalho, página A4 e as camadas: edição TipTap, representação intermediária e render WASM.",
	},
	{
		slug: "modelo-documento",
		title: "Modelo de documento",
		blurb:
			"JSON TipTap como fonte de edição — e como ele se relaciona com a representação intermediária e o preview CSS.",
	},
	{
		slug: "shell-editor",
		title: "Shell do editor",
		blurb:
			"Onde mora a interface da aplicação e onde mora o domínio TipTap.",
	},
	{
		slug: "modos-pagina",
		title: "Modos de página",
		blurb:
			"Flow editorial versus freeform em canvas, e por que os dois modos não se misturam na mesma página.",
	},
	{
		slug: "blocos-layouts",
		title: "Blocos e layouts",
		blurb:
			"Colunas da mancha, seções redimensionáveis, lateral, callouts, atividades e figuras.",
	},
	{
		slug: "tipografia-chrome",
		title: "Tipografia e chrome",
		blurb:
			"Escala tipográfica da página, header e footer, e os tokens de número de página.",
	},
	{
		slug: "exportacao-pdf",
		title: "Representação intermediária, prova e PDF",
		blurb:
			"Autoridade visual compartilhada pela prova lado a lado e pelo PDF via diagramador WASM.",
	},
	{
		slug: "pesquisa-openspec",
		title: "Pesquisa e OpenSpec",
		blurb:
			"Notas em search/, o papel do Pretext e como o produto evolui com OpenSpec.",
	},
];

export function chapterBySlug(slug: string): DocChapter | undefined {
	return DOC_CHAPTERS.find((c) => c.slug === slug);
}

export function chapterIndex(slug: string): number {
	return DOC_CHAPTERS.findIndex((c) => c.slug === slug);
}

export function adjacentChapters(slug: string): {
	prev: DocChapter | null;
	next: DocChapter | null;
} {
	const i = chapterIndex(slug);
	if (i < 0) return { prev: null, next: null };
	return {
		prev: i > 0 ? DOC_CHAPTERS[i - 1]! : null,
		next: i < DOC_CHAPTERS.length - 1 ? DOC_CHAPTERS[i + 1]! : null,
	};
}
