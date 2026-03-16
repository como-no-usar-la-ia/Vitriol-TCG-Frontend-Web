<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import {
		deckStore,
		decks,
		decksTotal,
		decksLoading,
		deckLocations
	} from '$lib/stores/deck';
	import { getErrorType, getErrorMessage } from '$lib/api/client';
	import DeckCard from '$lib/components/deck/DeckCard.svelte';
	import DeckFormModal from '$lib/components/deck/DeckFormModal.svelte';
	import DeleteConfirmModal from '$lib/components/ui/DeleteConfirmModal.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import ErrorMessage from '$lib/components/ui/ErrorMessage.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import { Plus, Layers, Archive } from 'lucide-svelte';
	import type { CreateDeckRequest, UpdateDeckRequest, Deck } from '$lib/api/types';

	let showAddModal = $state(false);
	let showEditModal = $state(false);
	let showDeleteModal = $state(false);
	let deletingDeck = $state<Deck | null>(null);
	let editingDeck = $state<Deck | null>(null);
	let includeArchived = $state(false);
	let loadError = $state<unknown>(null);

	onMount(async () => {
		try {
			loadError = null;
			await deckStore.fetchDecks(undefined, includeArchived);
			await deckStore.fetchLocations();
		} catch (error) {
			loadError = error;
		}
	});

	// Reload when includeArchived changes
	$effect(() => {
		if (includeArchived !== undefined) {
			deckStore.fetchDecks(undefined, includeArchived).catch(console.error);
		}
	});

	async function retryLoad() {
		try {
			loadError = null;
			await deckStore.fetchDecks(undefined, includeArchived);
			await deckStore.fetchLocations();
		} catch (error) {
			loadError = error;
		}
	}

	async function handleAddDeck(data: CreateDeckRequest | UpdateDeckRequest) {
		try {
			await deckStore.createDeck(data as CreateDeckRequest);
			showAddModal = false;
		} catch (error: any) {
			throw error;
		}
	}

	async function handleEditDeck(data: CreateDeckRequest | UpdateDeckRequest) {
		if (!editingDeck) return;
		try {
			await deckStore.updateDeck(editingDeck.id, data as UpdateDeckRequest);
			showEditModal = false;
			editingDeck = null;
		} catch (error: any) {
			throw error;
		}
	}

	function handleDeckClick(deck: Deck) {
		goto(`/decks/${deck.id}`);
	}

	function handleEditClick(deck: Deck) {
		editingDeck = deck;
		showEditModal = true;
	}

	function handleDeleteClick(deck: Deck) {
		deletingDeck = deck;
		showDeleteModal = true;
	}

	async function confirmDeleteDeck() {
		if (!deletingDeck) return;
		try {
			await deckStore.deleteDeck(deletingDeck.id);
			showDeleteModal = false;
			deletingDeck = null;
		} catch (error: any) {
			throw error;
		}
	}

	function cancelDelete() {
		showDeleteModal = false;
		deletingDeck = null;
	}
</script>

<div class="space-y-6 p-6">
	<!-- Header with actions -->
	<div class="flex items-center justify-between">
		<h1 class="text-2xl font-bold text-white">El Crisol</h1>
		<div class="flex gap-2">
			<!-- Archive filter -->
			<button
				onclick={() => (includeArchived = !includeArchived)}
				class="flex items-center gap-2 rounded-lg border {includeArchived
					? 'border-primary-500 bg-primary-500/20 text-primary-400'
					: 'border-surface-600 bg-surface-800 text-surface-300'} px-3 py-2 text-sm"
			>
				<Archive size={16} />
				<span class="hidden sm:inline">Archivados</span>
			</button>
			<!-- Add button -->
			<button
				onclick={() => (showAddModal = true)}
				class="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600"
			>
				<Plus size={20} />
				<span class="hidden sm:inline">Nuevo</span>
			</button>
		</div>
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
	<!-- Loading (primera carga) -->
	{:else if $decksLoading && $decks.length === 0}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<Skeleton type="card" count={6} />
		</div>
	<!-- Empty -->
	{:else if $decks.length === 0}
		<EmptyState
			icon={Layers}
			title="No hay mazos"
			message={includeArchived
				? 'No hay mazos archivados'
				: 'Crea tu primer mazo para empezar'}
			actionText={includeArchived ? undefined : 'Crear Mazo'}
			onAction={includeArchived ? undefined : () => (showAddModal = true)}
		/>
	<!-- List -->
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each $decks as deck (deck.id)}
				<DeckCard
					{deck}
					locations={$deckLocations}
					onClick={() => handleDeckClick(deck)}
					onEdit={() => handleEditClick(deck)}
					onDelete={() => handleDeleteClick(deck)}
				/>
			{/each}
		</div>

		<!-- Loading more indicator -->
		{#if $decksLoading}
			<div class="flex justify-center py-4">
				<LoadingSpinner size={32} />
			</div>
		{/if}
	{/if}
</div>

<!-- Add Modal -->
<DeckFormModal
	bind:open={showAddModal}
	mode="add"
	locations={$deckLocations}
	onSubmit={handleAddDeck}
	onCancel={() => (showAddModal = false)}
/>

<!-- Edit Modal -->
<DeckFormModal
	bind:open={showEditModal}
	mode="edit"
	deck={editingDeck}
	locations={$deckLocations}
	onSubmit={handleEditDeck}
	onCancel={() => {
		showEditModal = false;
		editingDeck = null;
	}}
/>

<!-- Delete Confirmation Modal -->
<DeleteConfirmModal
	open={showDeleteModal}
	title="Eliminar mazo"
	message="Se eliminará el mazo y todas sus cartas asociadas. Esta acción no se puede deshacer."
	confirmLabel="Eliminar mazo"
	itemName={deletingDeck?.name}
	onConfirm={confirmDeleteDeck}
	onCancel={cancelDelete}
/>
