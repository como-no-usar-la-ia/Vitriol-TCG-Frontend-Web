<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { libraryStore, libraryLocations } from '$lib/stores/library';
	import { deckStore, activeDecks } from '$lib/stores/deck';
	import { toasts } from '$lib/stores/ui';
	import ItemFormModal from '$lib/components/collection/ItemFormModal.svelte';
	import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import ConditionBadge from '$lib/components/collection/ConditionBadge.svelte';
	import { ArrowLeft, Edit, Trash2, Sparkles, MapPin, Layers, ImageOff } from 'lucide-svelte';
	import type { LibraryItem, UpdateLibraryItemRequest } from '$lib/api/types';

	let item = $state<LibraryItem | null>(null);
	let loading = $state(true);
	let showEditModal = $state(false);
	let showDeleteModal = $state(false);
	let deleting = $state(false);
	let imageError = $state(false);

	const itemId = $page.params.id;

	onMount(async () => {
		if (!itemId) {
			toasts.error('ID de item inválido');
			goto('/collection');
			return;
		}

		try {
			await libraryStore.fetchLocations();
			await deckStore.fetchDecks();
			item = await libraryStore.getItem(itemId);
		} catch (error: any) {
			toasts.error('Error al cargar el item');
			goto('/collection');
		} finally {
			loading = false;
		}
	});

	async function handleUpdate(data: UpdateLibraryItemRequest) {
		if (!item) return;
		try {
			const updated = await libraryStore.updateItem(item.id, data);
			item = updated;
			showEditModal = false;
			toasts.success('Item actualizado');
		} catch (error: any) {
			toasts.error(error.error || 'Error al actualizar');
			throw error;
		}
	}

	async function handleDelete() {
		if (!item) return;
		deleting = true;
		try {
			await libraryStore.deleteItem(item.id);
			toasts.success('Item eliminado');
			goto('/collection');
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
</script>

<div class="p-6">
	{#if loading}
		<div class="flex justify-center py-12">
			<LoadingSpinner size={48} />
		</div>
	{:else if item}
		<!-- Back Button -->
		<button
			onclick={() => goto('/collection')}
			class="mb-6 flex items-center gap-2 text-surface-400 hover:text-surface-200"
		>
			<ArrowLeft size={20} />
			Volver a la colección
		</button>

		<div class="mx-auto max-w-2xl space-y-6">
			<!-- Card Image -->
			{#if item.image_uri && !imageError}
				<div class="overflow-hidden rounded-xl border border-surface-600 bg-surface-800">
					<img
						src={item.image_uri}
						alt={item.card_name}
						class="w-full object-contain"
						onerror={() => imageError = true}
					/>
				</div>
			{:else}
				<div class="flex h-48 items-center justify-center rounded-xl border border-surface-600 bg-surface-800">
					<ImageOff size={48} class="text-surface-500" />
				</div>
			{/if}

			<!-- Header -->
			<div class="rounded-xl border border-surface-600 bg-surface-800 p-6">
				<div class="mb-4 flex items-start justify-between gap-4">
					<h1 class="text-2xl font-bold text-white">{item.card_name}</h1>
					{#if item.is_foil}
						<span class="flex items-center gap-1 rounded bg-yellow-500/20 px-3 py-1 text-sm text-yellow-400">
							<Sparkles size={16} />
							Foil
						</span>
					{/if}
				</div>

				<!-- Info Grid -->
				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<p class="text-sm text-surface-400">Cantidad</p>
						<p class="text-lg font-semibold text-white">{item.quantity}</p>
					</div>

					<div>
						<p class="text-sm text-surface-400">Condición</p>
						<div class="text-lg"><ConditionBadge condition={item.condition} size="md" /></div>
					</div>

					<div>
						<p class="text-sm text-surface-400">Idioma</p>
						<p class="text-lg uppercase text-white">{item.language || 'N/A'}</p>
					</div>

					<div>
						<p class="text-sm text-surface-400">Ubicación</p>
						<p class="flex items-center gap-1 text-lg text-white">
							{#if item.deck_name}
								<Layers size={18} />
								{item.deck_name}
								{#if item.deck_location_name}
									<span class="text-surface-500">({item.deck_location_name})</span>
								{/if}
							{:else if item.location_name}
								<MapPin size={18} />
								{item.location_name}
							{:else}
								<span class="text-surface-500">Sin asignar</span>
							{/if}
						</p>
					</div>
				</div>

				<div class="mt-6 border-t border-surface-700 pt-4 text-sm text-surface-400">
					<p>Agregado: {formatDate(item.created_at)}</p>
					<p class="mt-1">Actualizado: {formatDate(item.updated_at)}</p>
				</div>
			</div>

			<!-- Actions -->
			<div class="flex gap-3">
				<button
					onclick={() => (showEditModal = true)}
					class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-3 font-semibold text-white hover:bg-primary-600"
				>
					<Edit size={20} />
					Editar
				</button>
				<button
					onclick={() => (showDeleteModal = true)}
					class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700"
				>
					<Trash2 size={20} />
					Eliminar
				</button>
			</div>
		</div>
	{/if}
</div>

<!-- Edit Modal -->
{#if item}
	<ItemFormModal
		bind:open={showEditModal}
		mode="edit"
		{item}
		locations={$libraryLocations}
		decks={$activeDecks}
		onSubmit={handleUpdate}
		onCancel={() => (showEditModal = false)}
	/>
{/if}

<!-- Delete Confirmation -->
<ConfirmModal
	bind:open={showDeleteModal}
	title="Eliminar Item"
	message="¿Estás seguro de que quieres eliminar este item? Esta acción no se puede deshacer."
	confirmText="Eliminar"
	cancelText="Cancelar"
	danger={true}
	loading={deleting}
	onConfirm={handleDelete}
	onCancel={() => (showDeleteModal = false)}
/>
