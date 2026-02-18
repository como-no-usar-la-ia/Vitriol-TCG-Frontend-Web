<script lang="ts">
	import { onMount } from 'svelte';
	import { Search, Sparkles, SearchX } from 'lucide-svelte';
	import SearchBar from '$lib/components/ui/SearchBar.svelte';
	import ScopeSelector from '$lib/components/search/ScopeSelector.svelte';
	import GameFilter from '$lib/components/search/GameFilter.svelte';
	import CatalogResultCard from '$lib/components/search/CatalogResultCard.svelte';
	import CollectionResultCard from '$lib/components/search/CollectionResultCard.svelte';
	import ErrorMessage from '$lib/components/ui/ErrorMessage.svelte';
	import { searchStore, type SearchScope } from '$lib/stores/search';

	let searchValue = $state('');

	onMount(() => {
		searchStore.loadGames();
		return () => searchStore.reset();
	});

	function handleSearch(query: string) {
		searchValue = query;
		searchStore.search(query);
	}

	function handleScopeChange(scope: SearchScope) {
		searchStore.setScope(scope);
	}

	function handleGameChange(gameId: string | undefined) {
		searchStore.setGameFilter(gameId);
	}
</script>

<div class="flex flex-col gap-4 p-4">
	<SearchBar
		bind:value={searchValue}
		placeholder="Buscar con lenguaje natural..."
		onSearch={handleSearch}
	/>

	<ScopeSelector value={$searchStore.scope} onChange={handleScopeChange} />

	<GameFilter
		games={$searchStore.games}
		selected={$searchStore.gameId}
		onChange={handleGameChange}
	/>

	{#if $searchStore.error}
		<ErrorMessage
			type="server"
			message={$searchStore.error}
			retry={() => searchStore.search()}
		/>
	{:else if $searchStore.isLoading}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each Array(6) as _}
				<div class="animate-pulse overflow-hidden rounded-lg border border-surface-600 bg-surface-800">
					<div class="h-44 bg-surface-700"></div>
					<div class="p-3 space-y-2">
						<div class="h-4 rounded bg-surface-700 w-3/4"></div>
						<div class="h-3 rounded bg-surface-700 w-1/2"></div>
					</div>
				</div>
			{/each}
		</div>
	{:else if $searchStore.hasSearched}
		{#if $searchStore.scope === 'catalog'}
			{#if $searchStore.catalogResults.length > 0}
				<p class="text-sm text-surface-400">
					{$searchStore.catalogResults.length} resultados
				</p>
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each $searchStore.catalogResults as result (result.id)}
						<CatalogResultCard {result} />
					{/each}
				</div>
			{:else}
				<div class="flex flex-col items-center justify-center gap-4 py-12 text-center">
					<SearchX size={48} class="text-surface-500" />
					<h3 class="text-lg font-semibold text-white">Sin resultados</h3>
					<p class="text-surface-400">Probá con otra búsqueda o cambiá los filtros</p>
				</div>
			{/if}
		{:else}
			{#if $searchStore.collectionResults.length > 0}
				<p class="text-sm text-surface-400">
					{$searchStore.collectionResults.length} resultados en tu colección
				</p>
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each $searchStore.collectionResults as result (result.canonical_name)}
						<CollectionResultCard {result} />
					{/each}
				</div>
			{:else}
				<div class="flex flex-col items-center justify-center gap-4 py-12 text-center">
					<SearchX size={48} class="text-surface-500" />
					<h3 class="text-lg font-semibold text-white">Sin resultados en tu colección</h3>
					<p class="text-surface-400">
						Probá buscando en el catálogo o cambiá los filtros
					</p>
				</div>
			{/if}
		{/if}
	{:else}
		<div class="flex flex-col items-center justify-center gap-4 py-16 text-center">
			<div class="flex items-center gap-2 text-surface-500">
				<Sparkles size={32} />
				<Search size={48} />
			</div>
			<h3 class="text-lg font-semibold text-white">Búsqueda Semántica</h3>
			<p class="max-w-sm text-surface-400">
				Buscá cartas usando lenguaje natural. Por ejemplo: "criaturas rojas con haste",
				"removals baratos", "ramp verde"
			</p>
		</div>
	{/if}
</div>
