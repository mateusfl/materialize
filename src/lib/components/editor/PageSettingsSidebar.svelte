<script lang="ts">
	import type { Editor } from "svelte-tiptap";
	import DiagramacaoPanel from "./DiagramacaoPanel.svelte";
	import { Checkbox } from "$lib/components/ui/checkbox";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import type {
		ColumnCount,
		FooterConfig,
		HeaderConfig,
		MarginMm,
		TypographyScale,
	} from "$lib/editor/types";
	import { DEFAULT_TYPOGRAPHY } from "$lib/editor/types";
	import { getPageNumberAtPos } from "$lib/editor/utils/pageNumber";
	import {
		getDocumentPageDefaults,
		resolvePageSettings,
	} from "$lib/editor/utils/pageLayout";
	import { isFreeformMode } from "$lib/editor/freeform/geometry";

	type Props = {
		editor: Editor;
		revision: number;
		pagePos: number;
	};

	let { editor, revision, pagePos }: Props = $props();

	const pageState = $derived.by(() => {
		void revision;
		const defaults = getDocumentPageDefaults(editor);
		const page = editor.state.doc.nodeAt(pagePos);
		if (!page || page.type.name !== "page") {
			return null;
		}

		const resolved = resolvePageSettings(page.attrs, defaults);
		const pageNumber = getPageNumberAtPos(editor, pagePos);

		return {
			page,
			defaults,
			resolved,
			pageNumber,
			isFreeform: isFreeformMode(page.attrs.mode),
			header: (page.attrs.header as HeaderConfig) ?? {},
			footer: (page.attrs.footer as FooterConfig) ?? {},
			overrides: {
				marginMm: page.attrs.marginMm as MarginMm | null,
				typography: page.attrs.typography as Partial<TypographyScale> | null,
			},
		};
	});

	const diagramValue = $derived.by(() => {
		if (!pageState) {
			return {
				columns: 1 as ColumnCount,
				marginMm: { top: 0, right: 0, bottom: 0, left: 0 },
				typography: {
					h1: { ...DEFAULT_TYPOGRAPHY.h1 },
					h2: { ...DEFAULT_TYPOGRAPHY.h2 },
					h3: { ...DEFAULT_TYPOGRAPHY.h3 },
					h4: { ...DEFAULT_TYPOGRAPHY.h4 },
					body: { ...DEFAULT_TYPOGRAPHY.body },
					header: { ...DEFAULT_TYPOGRAPHY.header },
					footer: { ...DEFAULT_TYPOGRAPHY.footer },
				},
			};
		}
		return {
			columns: pageState.resolved.layout.columns,
			marginMm: pageState.resolved.marginMm,
			typography: pageState.resolved.typography,
		};
	});

	function setColumns(columns: ColumnCount) {
		editor.chain().setPageLayout({ columns }, { scope: "page", pagePos }).run();
	}

	function setMarginMm(marginMm: MarginMm) {
		editor.chain().setPageMargins(marginMm, { scope: "page", pagePos }).run();
	}

	function setTypography(typography: TypographyScale) {
		editor.chain().setPageTypography(typography, { scope: "page", pagePos }).run();
	}

	function setHeader(partial: Partial<HeaderConfig>) {
		editor.chain().setPageHeader(partial, { pagePos }).run();
	}

	function setFooter(partial: Partial<FooterConfig>) {
		editor.chain().setPageFooter(partial, { pagePos }).run();
	}
</script>

{#if pageState}
	<Sidebar.Root
		side="right"
		collapsible="offcanvas"
		class="z-20 [&_[data-slot=sidebar-gap]]:w-0!"
	>
		<Sidebar.Header class="border-b border-sidebar-border px-5 pt-4 pb-3">
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<div>
						<p class="text-[15px] font-semibold leading-snug">
							Página {pageState.pageNumber}{#if pageState.isFreeform}
								<span class="text-teal-700"> · livre</span>{/if}
						</p>
						<p class="text-xs text-muted-foreground">Configurações desta página</p>
					</div>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Header>

		<Sidebar.Content class="gap-0 overflow-y-auto overscroll-contain p-0">
			{#if pageState.isFreeform}
				<section class="shrink-0 border-b border-sidebar-border px-5 py-4">
					<p class="text-xs leading-relaxed text-muted-foreground">
						Página livre: posicionamento absoluto dos blocos. Controles de colunas
						tipográficas e indicador de overflow A4 não se aplicam.
					</p>
				</section>
			{:else}
				<DiagramacaoPanel
					value={diagramValue}
					mode="page"
					resolved={{
						columns: pageState.defaults.layout.columns,
						marginMm: pageState.defaults.marginMm,
						typography: pageState.defaults.typography,
					}}
					overrides={pageState.overrides}
					showHeader={false}
					onColumnsChange={setColumns}
					onMarginMmChange={setMarginMm}
					onTypographyChange={setTypography}
				/>
			{/if}

			<section class="shrink-0 border-t border-sidebar-border px-5 py-4">
				<p class="mb-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
					Cabeçalho
				</p>
				<div class="flex flex-col gap-2.5">
					<div class="flex flex-col gap-1">
						<Label for="header-left-{pagePos}" class="text-[11px] text-muted-foreground">
							Esquerda
						</Label>
						<Input
							id="header-left-{pagePos}"
							type="text"
							class="h-9 text-[13px]"
							value={pageState.header.left ?? ""}
							placeholder={pageState.defaults.header.left || "Herdar padrão"}
							oninput={(e) =>
								setHeader({ left: (e.currentTarget as HTMLInputElement).value })}
						/>
					</div>
					<div class="flex flex-col gap-1">
						<Label for="header-center-{pagePos}" class="text-[11px] text-muted-foreground">
							Centro
						</Label>
						<Input
							id="header-center-{pagePos}"
							type="text"
							class="h-9 text-[13px]"
							value={pageState.header.center ?? ""}
							placeholder={pageState.defaults.header.center || "Herdar padrão"}
							oninput={(e) =>
								setHeader({ center: (e.currentTarget as HTMLInputElement).value })}
						/>
					</div>
					<div class="flex flex-col gap-1">
						<Label for="header-right-{pagePos}" class="text-[11px] text-muted-foreground">
							Direita
						</Label>
						<Input
							id="header-right-{pagePos}"
							type="text"
							class="h-9 text-[13px]"
							value={pageState.header.right ?? ""}
							placeholder={pageState.defaults.header.right || "Herdar padrão"}
							oninput={(e) =>
								setHeader({ right: (e.currentTarget as HTMLInputElement).value })}
						/>
					</div>
					<div class="mt-1 flex items-center gap-2">
						<Checkbox
							id="show-page-number-{pagePos}"
							checked={
								pageState.header.showPageNumber ??
								pageState.resolved.header.showPageNumber ??
								true
							}
							onCheckedChange={(checked) =>
								setHeader({ showPageNumber: checked === true })}
						/>
						<Label
							for="show-page-number-{pagePos}"
							class="cursor-pointer text-xs font-normal text-muted-foreground"
						>
							Exibir número da página
						</Label>
					</div>
				</div>
			</section>

			<section class="shrink-0 border-t border-sidebar-border px-5 py-4">
				<p class="mb-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
					Rodapé
				</p>
				<div class="flex flex-col gap-2.5">
					<div class="flex flex-col gap-1">
						<Label for="footer-left-{pagePos}" class="text-[11px] text-muted-foreground">
							Esquerda
						</Label>
						<Input
							id="footer-left-{pagePos}"
							type="text"
							class="h-9 text-[13px]"
							value={pageState.footer.left ?? ""}
							placeholder={pageState.defaults.footer.left || "Herdar padrão"}
							oninput={(e) =>
								setFooter({ left: (e.currentTarget as HTMLInputElement).value })}
						/>
					</div>
					<div class="flex flex-col gap-1">
						<Label for="footer-center-{pagePos}" class="text-[11px] text-muted-foreground">
							Centro
						</Label>
						<Input
							id="footer-center-{pagePos}"
							type="text"
							class="h-9 text-[13px]"
							value={pageState.footer.center ?? ""}
							placeholder={pageState.defaults.footer.center || "Herdar padrão"}
							oninput={(e) =>
								setFooter({ center: (e.currentTarget as HTMLInputElement).value })}
						/>
					</div>
					<div class="flex flex-col gap-1">
						<Label for="footer-right-{pagePos}" class="text-[11px] text-muted-foreground">
							Direita
						</Label>
						<Input
							id="footer-right-{pagePos}"
							type="text"
							class="h-9 text-[13px]"
							value={pageState.footer.right ?? ""}
							placeholder={pageState.defaults.footer.right || "Herdar padrão"}
							oninput={(e) =>
								setFooter({ right: (e.currentTarget as HTMLInputElement).value })}
						/>
					</div>
				</div>
			</section>
		</Sidebar.Content>

		<Sidebar.Rail />
		<Sidebar.Footer class="border-t border-sidebar-border bg-muted/30 px-5 py-3">
			<p class="text-[11px] leading-snug text-muted-foreground italic">
				Campos vazios herdam o padrão do material.
			</p>
		</Sidebar.Footer>
	</Sidebar.Root>
{:else}
	<Sidebar.Root
		side="right"
		collapsible="offcanvas"
		class="z-20 [&_[data-slot=sidebar-gap]]:w-0!"
	>
		<Sidebar.Header class="border-b border-sidebar-border px-5 pt-4 pb-3">
			<p class="text-[15px] font-semibold">Página</p>
			<p class="text-xs text-muted-foreground">Selecione uma página no canvas</p>
		</Sidebar.Header>
	</Sidebar.Root>
{/if}
