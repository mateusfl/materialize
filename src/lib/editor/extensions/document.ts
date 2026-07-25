import { Document } from '@tiptap/extension-document';
import { DEFAULT_PAGE_DEFAULTS } from '../types';

export const ExtendedDocument = Document.extend({
	content: 'page+',

	addAttributes() {
		return {
			version: {
				default: 1,
				parseHTML: (element) =>
					Number.parseInt(element.getAttribute('data-version') ?? '1', 10),
				renderHTML: (attributes) => ({
					'data-version': String(attributes.version),
				}),
			},
			pageDefaults: {
				default: () => structuredClone(DEFAULT_PAGE_DEFAULTS),
				parseHTML: (element) => {
					const raw = element.getAttribute('data-page-defaults');
					if (!raw) return structuredClone(DEFAULT_PAGE_DEFAULTS);
					try {
						return JSON.parse(raw);
					} catch {
						return structuredClone(DEFAULT_PAGE_DEFAULTS);
					}
				},
				renderHTML: (attributes) => ({
					'data-page-defaults': JSON.stringify(attributes.pageDefaults),
				}),
			},
		};
	},
});
