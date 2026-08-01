import { Extension } from "@tiptap/core";
import type { Editor, JSONContent, Range } from "@tiptap/core";
import {
	Suggestion,
	exitSuggestion,
	type SuggestionKeyDownProps,
	type SuggestionProps,
} from "@tiptap/suggestion";
import { PluginKey } from "@tiptap/pm/state";
import {
	BLOCK_CATALOG_GROUPS,
	type BlockCatalogEntry,
} from "../blockCatalog";
import {
	filterSlashInsertableEntries,
	insertBlockFromSlash,
	matchesSlashQuery,
} from "../insertBlockAtCaret";

export const SlashCommandsPluginKey = new PluginKey("slashCommands");

export const SLASH_PLACEHOLDER =
	"Digite '/' para inserir um bloco";

export type SlashCommandItem = {
	id: string;
	label: string;
	hint: string;
	groupLabel: string;
	createContent: () => JSONContent;
};

const MENU_CLASS =
	"slash-command-menu z-50 w-56 max-h-[min(24rem,70vh)] overflow-y-auto rounded-lg border border-stone-200 bg-white p-1 shadow-lg ring-1 ring-black/5";
const MENU_ITEM_CLASS =
	"flex w-full flex-col rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-stone-50";
const MENU_ITEM_ACTIVE_CLASS = "bg-stone-100";
const MENU_SECTION_LABEL_CLASS =
	"px-2 py-1 text-[10px] font-semibold tracking-wider text-stone-400 uppercase";
const MENU_DIVIDER_CLASS = "my-1 border-t border-stone-100";
const MENU_EMPTY_CLASS = "px-2.5 py-2 text-xs text-stone-500";

function collectSlashItems(
	editor: Editor,
	query: string,
): SlashCommandItem[] {
	const items: SlashCommandItem[] = [];

	for (const group of BLOCK_CATALOG_GROUPS) {
		const insertable = filterSlashInsertableEntries(editor, group.entries).filter(
			(entry) => matchesSlashQuery(query, entry),
		);
		for (const entry of insertable) {
			items.push(toSlashItem(entry, group.label));
		}
	}

	return items;
}

function toSlashItem(
	entry: BlockCatalogEntry,
	groupLabel: string,
): SlashCommandItem {
	return {
		id: entry.id,
		label: entry.label,
		hint: entry.hint,
		groupLabel,
		createContent: entry.createContent,
	};
}

/** Scroll the active option inside the menu only — never the page. */
function scrollOptionIntoMenu(menu: HTMLElement, option: HTMLElement) {
	const optionTop = option.offsetTop;
	const optionBottom = optionTop + option.offsetHeight;
	const viewTop = menu.scrollTop;
	const viewBottom = viewTop + menu.clientHeight;

	if (optionBottom > viewBottom) {
		menu.scrollTop = optionBottom - menu.clientHeight;
	} else if (optionTop < viewTop) {
		menu.scrollTop = optionTop;
	}
}

function createSlashMenuRenderer() {
	let element: HTMLElement | null = null;
	let unmount: (() => void) | undefined;
	let selectedIndex = 0;
	let currentProps: SuggestionProps<SlashCommandItem, SlashCommandItem> | null =
		null;

	const rebuild = () => {
		if (!element || !currentProps) return;
		const { items, command } = currentProps;
		element.replaceChildren();
		element.setAttribute("role", "listbox");
		element.setAttribute("aria-label", "Inserir bloco");

		if (items.length === 0) {
			const empty = document.createElement("div");
			empty.className = MENU_EMPTY_CLASS;
			empty.textContent = "Nenhum bloco encontrado";
			element.append(empty);
			return;
		}

		selectedIndex = Math.max(0, Math.min(selectedIndex, items.length - 1));

		let lastGroup: string | null = null;
		items.forEach((item, index) => {
			if (item.groupLabel !== lastGroup) {
				if (lastGroup !== null) {
					const divider = document.createElement("div");
					divider.className = MENU_DIVIDER_CLASS;
					divider.setAttribute("role", "separator");
					element!.append(divider);
				}
				const label = document.createElement("div");
				label.className = MENU_SECTION_LABEL_CLASS;
				label.textContent = item.groupLabel;
				element!.append(label);
				lastGroup = item.groupLabel;
			}

			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = MENU_ITEM_CLASS;
			btn.setAttribute("role", "option");
			btn.setAttribute(
				"aria-selected",
				index === selectedIndex ? "true" : "false",
			);
			if (index === selectedIndex) {
				btn.classList.add(MENU_ITEM_ACTIVE_CLASS);
			}

			const title = document.createElement("span");
			title.className = "text-xs font-medium text-stone-800";
			title.textContent = item.label;

			const subtitle = document.createElement("span");
			subtitle.className = "text-[10px] text-stone-500";
			subtitle.textContent = item.hint;

			btn.append(title, subtitle);
			btn.addEventListener("click", (event) => {
				event.preventDefault();
				event.stopPropagation();
				command(item);
			});
			element!.append(btn);
		});

		const active = element.querySelector<HTMLElement>('[aria-selected="true"]');
		if (active) scrollOptionIntoMenu(element, active);
	};

	return {
		onStart: (props: SuggestionProps<SlashCommandItem, SlashCommandItem>) => {
			element = document.createElement("div");
			element.className = MENU_CLASS;
			currentProps = props;
			selectedIndex = 0;
			rebuild();
			// animationFrame: keep remeasuring so the first paint isn't stuck at 0,0
			// when the suggestion decoration isn't in the DOM yet.
			unmount = props.mount(element, {
				autoUpdate: { animationFrame: true },
			});
		},
		onUpdate: (props: SuggestionProps<SlashCommandItem, SlashCommandItem>) => {
			const queryChanged = currentProps?.query !== props.query;
			currentProps = props;
			if (queryChanged) selectedIndex = 0;
			rebuild();
		},
		onKeyDown: ({ event, view }: SuggestionKeyDownProps) => {
			if (!currentProps) return false;
			const { items, command } = currentProps;

			if (event.key === "Escape") {
				exitSuggestion(view, SlashCommandsPluginKey);
				return true;
			}

			if (items.length === 0) return false;

			if (event.key === "ArrowUp") {
				selectedIndex = (selectedIndex + items.length - 1) % items.length;
				rebuild();
				return true;
			}

			if (event.key === "ArrowDown") {
				selectedIndex = (selectedIndex + 1) % items.length;
				rebuild();
				return true;
			}

			if (event.key === "Enter") {
				const item = items[selectedIndex];
				if (item) command(item);
				return true;
			}

			return false;
		},
		onExit: () => {
			unmount?.();
			unmount = undefined;
			element = null;
			currentProps = null;
			selectedIndex = 0;
		},
	};
}

export const SlashCommands = Extension.create({
	name: "slashCommands",

	addProseMirrorPlugins() {
		return [
			Suggestion<SlashCommandItem, SlashCommandItem>({
				editor: this.editor,
				pluginKey: SlashCommandsPluginKey,
				char: "/",
				allowSpaces: false,
				startOfLine: false,
				allowedPrefixes: [" ", "\n"],
				placement: "top-start",
				offset: { mainAxis: 6, crossAxis: 0 },
				flip: true,
				// Portaled to document.body — fixed avoids absolute/scroll-parent skew.
				floatingUi: { strategy: "fixed" },
				items: ({ editor, query }) => collectSlashItems(editor, query),
				command: ({ editor, range, props }) => {
					insertBlockFromSlash(editor, range as Range, props.createContent());
				},
				allow: ({ editor, state }) => {
					const { $from } = state.selection;
					if (!$from.parent.isTextblock) return false;
					if (!editor.isEditable) return false;
					for (let d = $from.depth; d > 0; d--) {
						const n = $from.node(d);
						if (n.type.name === "page" && n.attrs.mode === "freeform") {
							// Slash catalog is flow-oriented; freeform uses its own insert.
							return false;
						}
						if (n.type.name === "freeformBlock") return false;
					}
					return true;
				},
				render: createSlashMenuRenderer,
			}),
		];
	},
});
