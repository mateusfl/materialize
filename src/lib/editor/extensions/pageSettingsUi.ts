import { Extension } from "@tiptap/core";

export type PageSettingsUiStorage = {
	/** Opens the page settings sidebar, or closes it when called again for the same page. */
	openPageSettings: ((pagePos: number) => void) | null;
	/** Currently targeted page pos while the right sidebar is open; null when closed. */
	activePagePos: number | null;
};

export const PageSettingsUi = Extension.create<object, PageSettingsUiStorage>({
	name: "pageSettingsUi",

	addStorage() {
		return {
			openPageSettings: null,
			activePagePos: null,
		};
	},
});

declare module "@tiptap/core" {
	interface Storage {
		pageSettingsUi: PageSettingsUiStorage;
	}
}
