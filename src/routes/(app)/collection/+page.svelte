<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import {
		libraryStore,
		libraryItems,
		libraryTotal,
		libraryPage,
		libraryLimit,
		libraryStats,
		libraryLocations,
		libraryLoading
	} from '$lib/stores/library';
	import { deckStore, activeDecks } from '$lib/stores/deck';
	import { toasts } from '$lib/stores/ui';
	import { getErrorType, getErrorMessage } from '$lib/api/client';
	import ItemCard from '$lib/components/collection/ItemCard.svelte';
	import SwipeableItem from '$lib/components/collection/SwipeableItem.svelte';
	import ItemFormModal from '$lib/components/collection/ItemFormModal.svelte';
	import CollectionStats from '$lib/components/collection/CollectionStats.svelte';
	import Filters from '$lib/components/collection/Filters.svelte';
	import SearchBar from '$lib/components/ui/SearchBar.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import ErrorMessage from '$lib/components/ui/ErrorMessage.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { Plus, Package } from 'lucide-svelte';
	import type { AddLibraryItemRequest, UpdateLibraryItemRequest, LibraryItemFilters } from '$lib/api/types';

	let showAddModal = $state(false);
	let filters = $state<LibraryItemFilters>({});
	let sentinelElement = $state<HTMLElement | undefined>();
	let observer: IntersectionObserver | undefined;
	let loadError = $state<unknown>(null);

	onMount(() => {
		// Load initial data
		(async () => {
			try {
				loadError = null;
				await libraryStore.fetchItems();
				await libraryStore.fetchStats();
				await libraryStore.fetchLocations();
				await deckStore.fetchDecks();
			} catch (error) {
				loadError = error;
			}
		})();

		// Setup IntersectionObserver for infinite scroll
		observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && !$libraryLoading && hasMoreItems()) {
					loadMore();
				}
			},
			{ rootMargin: '100px' }
		);

		return () => observer?.disconnect();
	});

	// Observe sentinel when it changes
	$effect(() => {
		if (sentinelElement && observer) {
			observer.observe(sentinelElement);
		}
	});

	function hasMoreItems() {
		return $libraryPage * $libraryLimit < $libraryTotal;
	}

	async function loadMore() {
		if (!hasMoreItems() || $libraryLoading) return;
		await libraryStore.loadMore();
	}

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

	async function retryLoad() {
		try {
			loadError = null;
			await libraryStore.fetchItems();
			await libraryStore.fetchStats();
			await libraryStore.fetchLocations();
		} catch (error) {
			loadError = error;
		}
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

	async function handleDeleteItem(itemId: string) {
		try {
			await libraryStore.deleteItem(itemId);
			toasts.success('Item eliminado');
		} catch (error: any) {
			toasts.error(error.error || 'Error al eliminar item');
			throw error;
		}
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

	<!-- Error State -->
	{#if loadError}
		<div class="py-8">
			<ErrorMessage
				type={getErrorType(loadError)}
				message={getErrorMessage(loadError)}
				retry={retryLoad}
			/>
		</div>
	<!-- Loading (primera carga) -->
	{:else if $libraryLoading && $libraryItems.length === 0}
		<div class="space-y-4">
			<!-- Stats Skeleton -->
			<Skeleton type="stats" />
			<!-- Cards Skeleton -->
			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<Skeleton type="card" count={6} />
			</div>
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
				<SwipeableItem onDelete={() => handleDeleteItem(item.id)}>
					{#snippet children()}
						<ItemCard {item} onClick={() => handleItemClick(item.id)} />
					{/snippet}
				</SwipeableItem>
			{/each}
		</div>

		<!-- Infinite Scroll Sentinel -->
		{#if hasMoreItems()}
			<div bind:this={sentinelElement} class="flex justify-center py-4">
				{#if $libraryLoading}
					<LoadingSpinner size={32} />
				{/if}
			</div>
		{/if}
	{/if}
</div>

<!-- Add Modal -->
<ItemFormModal
	bind:open={showAddModal}
	mode="add"
	locations={$libraryLocations}
	decks={$activeDecks}
	onSubmit={handleAddItem}
	onCancel={() => (showAddModal = false)}
/>
