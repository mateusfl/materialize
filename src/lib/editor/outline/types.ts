import type { Node as PMNode } from "@tiptap/pm/model";

export type OutlineKind = "page" | "branch" | "leaf";

export type OutlineNode = {
	id: string;
	kind: OutlineKind;
	typeName: string;
	label: string;
	/** Absolute position of this node in the document. */
	pos: number;
	children?: OutlineNode[];
};

/** Block containers that expand in the outline (not pages). */
export const OUTLINE_BRANCH_TYPES = new Set([
	"columnLayout",
	"column",
	"asideLayout",
	"aside",
	"main",
	"callout",
	"activityBlock",
]);
