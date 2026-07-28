<script lang="ts">
	import SearchIcon from "@lucide/svelte/icons/search";
	import { Label } from "$lib/components/ui/label";
	import * as Sidebar from "$lib/components/ui/sidebar";
</script>

<form onsubmit={(event) => event.preventDefault()}>
	<Sidebar.Group class="py-0">
		<Sidebar.GroupContent class="relative">
			<Label for="editor-sidebar-search" class="sr-only">Buscar</Label>
			<Sidebar.Input
				id="editor-sidebar-search"
				placeholder="Buscar…"
				class="ps-8"
				readonly
				tabindex={-1}
				aria-disabled="true"
			/>
			<SearchIcon
				class="pointer-events-none absolute start-2 top-1/2 size-4 -translate-y-1/2 opacity-50 select-none"
			/>
		</Sidebar.GroupContent>
	</Sidebar.Group>
</form>
