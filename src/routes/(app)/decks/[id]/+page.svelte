<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import {
		deckStore,
		selectedDeck,
		deckItems,
		deckStats,
		deckLocations,
		decksLoading,
		deckItemsLoading,
		deckStatsLoading
	} from '$lib/stores/deck';
	import { toasts } from '$lib/stores/ui';
	import { getErrorType, getErrorMessage } from '$lib/api/client';
	import DeckStats from '$lib/components/deck/DeckStats.svelte';
	import DeckFormModal from '$lib/components/deck/DeckFormModal.svelte';
	import ItemCard from '$lib/components/collection/ItemCard.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import ErrorMessage from '$lib/components/ui/ErrorMessage.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import { ArrowLeft, Edit, Trash2, Archive, Package } from 'lucide-svelte';
	import type { UpdateDeckRequest, Deck } from '$lib/api/types';

	let showEditModal = $state(false);
	let loadError = $state<unknown>(null);
	const deckId = $derived($page.params.id ?? '');

	onMount(async () => {
		try {
			loadError = null;
			await deckStore.fetchDeck(deckId);
			await deckStore.fetchDeckItems(deckId);
			await deckStore.fetchDeckStats(deckId);
			await deckStore.fetchLocations();
		} catch (error) {
			loadError = error;
		}
	});

	async function retryLoad() {
		try {
			loadError = null;
			await deckStore.fetchDeck(deckId);
			await deckStore.fetchDeckItems(deckId);
			await deckStore.fetchDeckStats(deckId);
		} catch (error) {
			loadError = error;
		}
	}

	async function handleEditDeck(data: UpdateDeckRequest) {
		try {
			await deckStore.updateDeck(deckId, data);
			showEditModal = false;
		} catch (error: any) {
			throw error;
		}
	}

	async function handleDeleteDeck() {
		if (!confirm('¿Eliminar este mazo? Las cartas volveran a la coleccion.')) {
			return;
		}
		try {
			await deckStore.deleteDeck(deckId);
			goto('/decks');
		} catch (error: any) {
			// Error handled in store
		}
	}

	async function handleArchiveDeck() {
		try {
			await deckStore.updateDeck(deckId, { is_archived: !$selectedDeck?.is_archived });
		} catch (error: any) {
			// Error handled in store
		}
	}

	function handleBack() {
		goto('/decks');
	}
</script>

<div class="space-y-6 p-6">
	<!-- Header -->
	<div class="flex items-center gap-4">
		<button
			onclick={handleBack}
			class="rounded-lg p-2 text-surface-400 hover:bg-surface-800 hover:text-white"
			aria-label="Volver"
		>
			<ArrowLeft size={24} />
		</button>
		{#if $selectedDeck}
			<div class="flex-1">
				<h1 class="text-xl font-bold text-white">{$selectedDeck.name}</h1>
				{#if $selectedDeck.description}
					<p class="text-sm text-surface-400">{$selectedDeck.description}</p>
				{/if}
			</div>
		{:else}
			<div class="flex-1">
				<div class="h-6 w-32 animate-pulse rounded bg-surface-700"></div>
				<div class="mt-1 h-4 w-48 animate-pulse rounded bg-surface-700"></div>
			</div>
		{/if}
	</div>

	<!-- Error State -->
	{#if loadError}
		<div class="py-8">
			<ErrorMessage
				type={getErrorType(loadError)}
				message={getErrorMessage(loadError)}
				retry={retryLoad}
			/>
		</div>
	{:else if $selectedDeck}
		<!-- Action buttons -->
		<div class="flex gap-2">
			<button
				onclick={() => (showEditModal = true)}
				class="flex items-center gap-2 rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 text-sm text-surface-300 hover:bg-surface-700"
			>
				<Edit size={16} />
				Editar
			</button>
			<button
				onclick={handleArchiveDeck}
				class="flex items-center gap-2 rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 text-sm text-surface-300 hover:bg-surface-700"
			>
				<Archive size={16} />
				{$selectedDeck.is_archived ? 'Desarchivar' : 'Archivar'}
			</button>
			<button
				onclick={handleDeleteDeck}
				class="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20"
			>
				<Trash2 size={16} />
				Eliminar
			</button>
		</div>

		<!-- Stats -->
		<DeckStats stats={$deckStats} loading={$deckStatsLoading} />

		<!-- Deck Items -->
		<div>
			<h2 class="mb-4 text-lg font-semibold text-white">Cartas en el mazo</h2>

			{#if $deckItemsLoading && $deckItems.length === 0}
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<Skeleton type="card" count={6} />
				</div>
			{:else if $deckItems.length === 0}
				<EmptyState
					icon={Package}
					title="Mazo vacio"
					message="Este mazo no tiene cartas asignadas"
				/>
			{:else}
				<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each $deckItems as item (item.id)}
						<ItemCard {item} />
					{/each}
				</div>

				{#if $deckItemsLoading}
					<div class="flex justify-center py-4">
						<LoadingSpinner size={32} />
					</div>
				{/if}
			{/if}
		</div>
	{:else}
		<div class="py-8 text-center">
			<LoadingSpinner size={48} />
			<p class="mt-4 text-surface-400">Cargando mazo...</p>
		</div>
	{/if}
</div>

<!-- Edit Modal -->
<DeckFormModal
	bind:open={showEditModal}
	mode="edit"
	deck={$selectedDeck}
	locations={$deckLocations}
	onSubmit={handleEditDeck}
	onCancel={() => (showEditModal = false)}
/>
