<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import {
		libraryStore,
		libraryItems,
		libraryTotal,
		libraryPage,
		libraryTotalPages,
		libraryStats,
		libraryLocations,
		libraryLoading
	} from '$lib/stores/library';
	import { toasts } from '$lib/stores/ui';
	import ItemCard from '$lib/components/collection/ItemCard.svelte';
	import ItemFormModal from '$lib/components/collection/ItemFormModal.svelte';
	import CollectionStats from '$lib/components/collection/CollectionStats.svelte';
	import Filters from '$lib/components/collection/Filters.svelte';
	import SearchBar from '$lib/components/ui/SearchBar.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Pagination from '$lib/components/ui/Pagination.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import { Plus, Package } from 'lucide-svelte';
	import type { AddLibraryItemRequest, UpdateLibraryItemRequest, LibraryItemFilters } from '$lib/api/types';

	let showAddModal = $state(false);
	let filters = $state<LibraryItemFilters>({});

	onMount(() => {
		libraryStore.fetchItems();
		libraryStore.fetchStats();
		libraryStore.fetchLocations();
	});

	function handleSearch(query: string) {
		filters = { ...filters, search: query || undefined };
		libraryStore.fetchItems(1, filters);
	}

	function handleFilterChange(newFilters: LibraryItemFilters) {
		filters = newFilters;
		libraryStore.fetchItems(1, filters);
	}

	function handleClearFilters() {
		filters = {};
		libraryStore.fetchItems(1, filters);
	}

	async function handleAddItem(data: AddLibraryItemRequest | UpdateLibraryItemRequest) {
		try {
			// En modo add, el modal siempre envía AddLibraryItemRequest
			await libraryStore.addItem(data as AddLibraryItemRequest);
			showAddModal = false;
			toasts.success('Item agregado correctamente');
		} catch (error: any) {
			toasts.error(error.error || 'Error al agregar item');
			throw error;
		}
	}

	function handleItemClick(id: string) {
		goto(`/collection/${id}`);
	}
</script>

<div class="space-y-6 p-6">
	<!-- Stats -->
	<CollectionStats stats={$libraryStats} loading={$libraryLoading} />

	<!-- Search + Add Button -->
	<div class="flex gap-3">
		<div class="flex-1">
			<SearchBar value={filters.search} onSearch={handleSearch} />
		</div>
		<button
			onclick={() => (showAddModal = true)}
			class="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600"
		>
			<Plus size={20} />
			Agregar
		</button>
	</div>

	<!-- Filters -->
	<Filters
		{filters}
		locations={$libraryLocations}
		onFilterChange={handleFilterChange}
		onClear={handleClearFilters}
	/>

	<!-- Loading -->
	{#if $libraryLoading}
		<div class="flex justify-center py-12">
			<LoadingSpinner size={48} />
		</div>
	<!-- Empty -->
	{:else if $libraryItems.length === 0}
		<EmptyState
			icon={Package}
			title="No hay items"
			message={
				filters.search
					? 'No se encontraron items con esos criterios'
					: 'Agrega tu primera carta a la colección'
			}
			actionText={filters.search ? undefined : 'Agregar Item'}
			onAction={filters.search ? undefined : () => (showAddModal = true)}
		/>
	<!-- List -->
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each $libraryItems as item (item.id)}
				<ItemCard {item} onClick={() => handleItemClick(item.id)} />
			{/each}
		</div>

		<!-- Pagination -->
		{#if $libraryTotalPages > 1}
			<Pagination
				currentPage={$libraryPage}
				totalPages={$libraryTotalPages}
				onPageChange={(page) => libraryStore.fetchItems(page, filters)}
			/>
		{/if}
	{/if}
</div>

<!-- Add Modal -->
<ItemFormModal
	bind:open={showAddModal}
	mode="add"
	locations={$libraryLocations}
	onSubmit={handleAddItem}
	onCancel={() => (showAddModal = false)}
/>
