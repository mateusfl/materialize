<script lang="ts" module>
	const versions = ["0.1.0"];
</script>

<script lang="ts">
	import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
	import type { Editor } from "svelte-tiptap";
	import * as Collapsible from "$lib/components/ui/collapsible";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import PageLayoutSection from "./PageLayoutSection.svelte";
	import PagesSection from "./PagesSection.svelte";
	import SidebarSearchForm from "./SidebarSearchForm.svelte";
	import SidebarVersionSwitcher from "./SidebarVersionSwitcher.svelte";

	type Props = {
		editor: Editor;
		revision: number;
	};

	let { editor, revision }: Props = $props();
</script>

<Sidebar.Root aria-label="Ferramentas do documento">
	<Sidebar.Header>
		<SidebarVersionSwitcher {versions} defaultVersion="0.1.0" />
		<SidebarSearchForm />
	</Sidebar.Header>
	<Sidebar.Content class="gap-0 overflow-y-auto overscroll-contain">
		<Collapsible.Root open class="group/collapsible shrink-0">
			<Sidebar.Group class="p-0">
				<Sidebar.GroupLabel
					class="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground px-2"
				>
					{#snippet child({ props })}
						<Collapsible.Trigger {...props}>
							Documento
							<ChevronRightIcon
								class="ms-auto transition-transform motion-reduce:transition-none group-data-[state=open]/collapsible:rotate-90"
							/>
						</Collapsible.Trigger>
					{/snippet}
				</Sidebar.GroupLabel>
				<Collapsible.Content class="overflow-visible">
					<Sidebar.GroupContent class="min-w-0 pb-2">
						<PagesSection {editor} {revision} />
					</Sidebar.GroupContent>
				</Collapsible.Content>
			</Sidebar.Group>
		</Collapsible.Root>
		<Collapsible.Root open class="group/collapsible shrink-0">
			<!-- p-0: Sidebar.Group default p-2 was eating width and cropping DiagramacaoPanel -->
			<Sidebar.Group class="p-0">
				<Sidebar.GroupLabel
					class="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground px-2"
				>
					{#snippet child({ props })}
						<Collapsible.Trigger {...props}>
							Diagramação
							<ChevronRightIcon
								class="ms-auto transition-transform motion-reduce:transition-none group-data-[state=open]/collapsible:rotate-90"
							/>
						</Collapsible.Trigger>
					{/snippet}
				</Sidebar.GroupLabel>
				<Collapsible.Content class="overflow-visible">
					<Sidebar.GroupContent class="min-w-0 pb-2">
						<PageLayoutSection {editor} {revision} />
					</Sidebar.GroupContent>
				</Collapsible.Content>
			</Sidebar.Group>
		</Collapsible.Root>
	</Sidebar.Content>
	<Sidebar.Rail />
</Sidebar.Root>
