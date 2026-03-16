<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { libraryStore, libraryLocations } from '$lib/stores/library';
	import { deckStore } from '$lib/stores/deck';
	import { toasts } from '$lib/stores/ui';
	import LocationFormModal from '$lib/components/location/LocationFormModal.svelte';
	import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import ItemCard from '$lib/components/collection/ItemCard.svelte';
	import DeckCard from '$lib/components/deck/DeckCard.svelte';
	import { ArrowLeft, Edit, Trash2, Package, Layers } from 'lucide-svelte';
	import type { Location, UpdateLocationRequest, Deck } from '$lib/api/types';

	let location = $state<Location | null>(null);
	let items = $state<Array<any>>([]);
	let decks = $state<Deck[]>([]);
	let itemsTotal = $state(0);
	let loading = $state(true);
	let loadingItems = $state(true);
	let showEditModal = $state(false);
	let showDeleteModal = $state(false);
	let deleting = $state(false);

	const locationId = $page.params.id ?? '';

	onMount(async () => {
		if (!locationId) {
			toasts.error('ID de contenedor inválido');
			goto('/locations');
			return;
		}

		await loadLocation();
		await loadItems();
	});

	async function loadLocation() {
		loading = true;
		try {
			location = await libraryStore.getLocation(locationId);
		} catch (error: any) {
			toasts.error(error.error || 'Error al cargar el contenedor');
			goto('/locations');
		} finally {
			loading = false;
		}
	}

	async function loadItems() {
		loadingItems = true;
		try {
			// Cargar cartas y mazos en paralelo
			const [itemsResponse, decksResponse] = await Promise.all([
				libraryStore.getLocationItems(locationId),
				deckStore.fetchDecksByLocation(locationId)
			]);
			items = itemsResponse.items;
			itemsTotal = itemsResponse.total;
			decks = decksResponse;
		} catch (error: any) {
			toasts.error(error.error || 'Error al cargar items');
		} finally {
			loadingItems = false;
		}
	}

	async function handleUpdate(data: UpdateLocationRequest) {
		if (!location) return;
		try {
			const updated = await libraryStore.updateLocation(location.id, data);
			location = updated;
			showEditModal = false;
			toasts.success('Contenedor actualizado');
		} catch (error: any) {
			toasts.error(error.error || 'Error al actualizar');
			throw error;
		}
	}

	async function handleDelete() {
		if (!location) return;
		deleting = true;
		try {
			await libraryStore.deleteLocation(location.id);
			toasts.success('Contenedor eliminado');
			goto('/locations');
		} catch (error: any) {
			toasts.error(error.error || 'Error al eliminar');
			deleting = false;
		}
	}

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('es-ES', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}

	function getLocationIcon(type: string): string {
		const icons: Record<string, string> = {
			binder: '📁',
			box: '📦',
			sleeve: '🃏',
			deck: '🎴',
			other: '📂'
		};
		return icons[type] || icons.other;
	}
</script>

<div class="p-6">
	{#if loading}
		<div class="flex justify-center py-12">
			<LoadingSpinner size={48} />
		</div>
	{:else if location}
		<!-- Back Button -->
		<button
			onclick={() => goto('/locations')}
			class="mb-6 flex items-center gap-2 text-surface-400 hover:text-surface-200"
		>
			<ArrowLeft size={20} />
			Volver a contenedores
		</button>

		<div class="mx-auto max-w-4xl space-y-6">
			<!-- Header -->
			<div class="rounded-xl border border-surface-600 bg-surface-800 p-6">
				<div class="mb-4 flex items-start justify-between gap-4">
					<div class="flex items-center gap-4">
						<div class="flex shrink-0 items-center justify-center rounded-lg bg-surface-700 p-3 text-3xl">
							{getLocationIcon(location.location_type)}
						</div>
						<div>
							<h1 class="text-2xl font-bold text-white">{location.name}</h1>
							<p class="capitalize text-surface-400">{location.location_type}</p>
						</div>
					</div>
					<div class="flex gap-2">
						<button
							onclick={() => (showEditModal = true)}
							class="rounded-lg border border-surface-600 p-2 text-surface-400 hover:bg-surface-700 hover:text-surface-200"
							aria-label="Editar"
						>
							<Edit size={20} />
						</button>
						<button
							onclick={() => (showDeleteModal = true)}
							class="rounded-lg border border-surface-600 p-2 text-red-400 hover:bg-red-500/10"
							aria-label="Eliminar"
						>
							<Trash2 size={20} />
						</button>
					</div>
				</div>

				<!-- Description -->
				{#if location.description}
					<p class="text-surface-300">{location.description}</p>
				{/if}

				<!-- Info -->
				<div class="mt-4 grid gap-4 border-t border-surface-700 pt-4 sm:grid-cols-3">
					<div>
						<p class="text-sm text-surface-400">Cartas</p>
						<p class="text-lg font-semibold text-white">{location.item_count}</p>
					</div>
					<div>
						<p class="text-sm text-surface-400">El Crisol</p>
						<p class="text-lg font-semibold text-white">{decks.length}</p>
					</div>
					<div>
						<p class="text-sm text-surface-400">Creada</p>
						<p class="text-lg text-white">{formatDate(location.created_at)}</p>
					</div>
				</div>
			</div>

			<!-- Items en el contenedor -->
			<div class="rounded-xl border border-surface-600 bg-surface-800 p-6">
				<h2 class="mb-4 text-xl font-bold text-white">Contenido</h2>

				{#if loadingItems}
					<div class="flex justify-center py-12">
						<LoadingSpinner size={32} />
					</div>
				{:else if items.length === 0 && decks.length === 0}
					<div class="flex flex-col items-center justify-center gap-4 py-12 text-center">
						<Package size={48} class="text-surface-500" />
						<div>
							<p class="text-lg font-semibold text-white">No hay items</p>
							<p class="text-surface-400">Este contenedor está vacío</p>
						</div>
					</div>
				{:else}
					<!-- Mazos -->
					{#if decks.length > 0}
						<div class="mb-6">
							<h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-surface-400">
								<Layers size={16} />
								El Crisol ({decks.length})
							</h3>
							<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{#each decks as deck (deck.id)}
									<DeckCard
										{deck}
										locations={[location!]}
										onClick={() => goto(`/decks/${deck.id}`)}
									/>
								{/each}
							</div>
						</div>
					{/if}

					<!-- Cartas -->
					{#if items.length > 0}
						<div>
							{#if decks.length > 0}
								<h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-surface-400">
									<Package size={16} />
									Cartas ({itemsTotal})
								</h3>
							{/if}
							<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{#each items as item (item.id)}
									<ItemCard {item} onClick={() => goto(`/collection/${item.id}`)} />
								{/each}
							</div>

							{#if itemsTotal > items.length}
								<p class="mt-4 text-center text-sm text-surface-400">
									Mostrando {items.length} de {itemsTotal} cartas
								</p>
							{/if}
						</div>
					{/if}
				{/if}
			</div>
		</div>
	{/if}
</div>

<!-- Edit Modal -->
{#if location}
	<LocationFormModal
		bind:open={showEditModal}
		mode="edit"
		location={location}
		onSubmit={handleUpdate}
		onCancel={() => (showEditModal = false)}
	/>
{/if}

<!-- Delete Confirmation -->
<ConfirmModal
	bind:open={showDeleteModal}
	title="Eliminar Contenedor"
	message={
		location
			? `¿Estás seguro de que quieres eliminar "${location.name}"? Esta acción no se puede deshacer.`
			: ''
	}
	confirmText="Eliminar"
	cancelText="Cancelar"
	danger={true}
	loading={deleting}
	onConfirm={handleDelete}
	onCancel={() => (showDeleteModal = false)}
/>
