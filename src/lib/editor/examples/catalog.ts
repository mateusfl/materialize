/**
 * Demo documents served from `static/examples/`.
 * Add a JSON there and register it here to show an import button in the JSON panel.
 */
export type DocumentExample = {
	id: string;
	label: string;
	/** Public URL under `/examples/…` */
	href: string;
};

export const DOCUMENT_EXAMPLES: readonly DocumentExample[] = [
	{
		id: "ciclo-da-agua-5ano",
		label: "Ciclo da água · 5º ano",
		href: "/examples/material-ciclo-da-agua-5ano.json",
	},
	{
		id: "fracoes-equivalentes-6ano",
		label: "Frações equivalentes · 6º ano",
		href: "/examples/fracoes-equivalentes-6ano.json",
	},
	{
		id: "terra-por-dentro",
		label: "A Terra por dentro · 6º ano",
		href: "/examples/material-terra-por-dentro.json",
	},
];
