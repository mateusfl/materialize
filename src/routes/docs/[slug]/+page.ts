import { error } from "@sveltejs/kit";
import { DOC_CHAPTERS, chapterBySlug, adjacentChapters } from "$lib/docs/chapters";
import { CHAPTER_CONTENT } from "$lib/docs/registry";
import type { EntryGenerator, PageLoad } from "./$types";

export const entries: EntryGenerator = () =>
	DOC_CHAPTERS.map((c) => ({ slug: c.slug }));

export const load: PageLoad = ({ params }) => {
	const chapter = chapterBySlug(params.slug);
	if (!chapter || !CHAPTER_CONTENT[params.slug]) error(404, "Capítulo não encontrado");
	const { prev, next } = adjacentChapters(params.slug);
	return { chapter, prev, next, slug: params.slug };
};
