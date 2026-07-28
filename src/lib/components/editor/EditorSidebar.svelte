<script lang="ts" module>
	const versions = ["0.1.0"];

	const mockNav = [
		{
			title: "Blocos",
			items: [
				{ title: "Inserir bloco", url: "#" },
				{ title: "Converter bloco", url: "#" },
			],
		},
		{
			title: "Ajuda",
			items: [
				{ title: "Atalhos", url: "#" },
				{ title: "Documentação", url: "#" },
			],
		},
	];
</script>

<script lang="ts">
	import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
	import type { Editor } from "svelte-tiptap";
	import * as Collapsible from "$lib/components/ui/collapsible";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import PageLayoutSection from "./PageLayoutSection.svelte";
	import SidebarSearchForm from "./SidebarSearchForm.svelte";
	import SidebarVersionSwitcher from "./SidebarVersionSwitcher.svelte";

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();
</script>

<Sidebar.Root>
	<Sidebar.Header>
		<SidebarVersionSwitcher {versions} defaultVersion="0.1.0" />
		<SidebarSearchForm />
	</Sidebar.Header>
	<Sidebar.Content class="gap-0">
		<Collapsible.Root open class="group/collapsible">
			<Sidebar.Group>
				<Sidebar.GroupLabel
					class="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm"
				>
					{#snippet child({ props })}
						<Collapsible.Trigger {...props}>
							Diagramação
							<ChevronRightIcon
								class="ms-auto transition-transform group-data-[state=open]/collapsible:rotate-90"
							/>
						</Collapsible.Trigger>
					{/snippet}
				</Sidebar.GroupLabel>
				<Collapsible.Content>
					<Sidebar.GroupContent class="px-2 pb-2">
						<PageLayoutSection {editor} {revision} />
					</Sidebar.GroupContent>
				</Collapsible.Content>
			</Sidebar.Group>
		</Collapsible.Root>

		{#each mockNav as section (section.title)}
			<Collapsible.Root class="group/collapsible">
				<Sidebar.Group>
					<Sidebar.GroupLabel
						class="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm"
					>
						{#snippet child({ props })}
							<Collapsible.Trigger {...props}>
								{section.title}
								<ChevronRightIcon
									class="ms-auto transition-transform group-data-[state=open]/collapsible:rotate-90"
								/>
							</Collapsible.Trigger>
						{/snippet}
					</Sidebar.GroupLabel>
					<Collapsible.Content>
						<Sidebar.GroupContent>
							<Sidebar.Menu>
								{#each section.items as item (item.title)}
									<Sidebar.MenuItem>
										<Sidebar.MenuButton>
											{#snippet child({ props })}
												<a href={item.url} {...props}>{item.title}</a>
											{/snippet}
										</Sidebar.MenuButton>
									</Sidebar.MenuItem>
								{/each}
							</Sidebar.Menu>
						</Sidebar.GroupContent>
					</Collapsible.Content>
				</Sidebar.Group>
			</Collapsible.Root>
		{/each}
	</Sidebar.Content>
	<Sidebar.Rail />
</Sidebar.Root>
