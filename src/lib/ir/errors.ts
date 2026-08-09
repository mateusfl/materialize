export class CompileIrError extends Error {
	readonly code = "unsupported" as const;
	readonly nodeType: string;

	constructor(nodeType: string, message?: string) {
		super(message ?? `Unsupported TipTap node for IR compile: ${nodeType}`);
		this.name = "CompileIrError";
		this.nodeType = nodeType;
	}
}
