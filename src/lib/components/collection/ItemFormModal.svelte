<script lang="ts">
	import { X, Check } from 'lucide-svelte';
	import type {
		LibraryItem,
		Location,
		AddLibraryItemRequest,
		UpdateLibraryItemRequest
	} from '$lib/api/types';
	import CardSearchInput from './CardSearchInput.svelte';

	interface Props {
		open: boolean;
		mode: 'add' | 'edit';
		item?: LibraryItem | null;
		locations: Location[];
		onSubmit: (data: AddLibraryItemRequest | UpdateLibraryItemRequest) => Promise<void>;
		onCancel: () => void;
	}

	let { open = $bindable(false), mode, item, locations, onSubmit, onCancel }: Props = $props();

	// Form state
	let catalogCardId = $state('');
	let selectedCardName = $state('');
	let quantity = $state(1);
	let condition = $state('near_mint');
	let language = $state('en');
	let isFoil = $state(false);
	let locationId = $state<string | null>(null);
	let loading = $state(false);
	let errors = $state<Record<string, string>>({});

	// Rellenar form en modo edit
	$effect(() => {
		if (mode === 'edit' && item) {
			quantity = item.quantity;
			condition = item.condition || 'near_mint';
			language = item.language || 'en';
			isFoil = item.is_foil;
			locationId = item.location_id;
		} else {
			// Reset en modo add
			catalogCardId = '';
			selectedCardName = '';
			quantity = 1;
			condition = 'near_mint';
			language = 'en';
			isFoil = false;
			locationId = null;
		}
		errors = {};
	});

	function handleCardSelect(cardId: string, cardName: string) {
		catalogCardId = cardId;
		selectedCardName = cardName;
		delete errors.catalogCardId;
	}

	function clearCardSelection() {
		catalogCardId = '';
		selectedCardName = '';
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();

		// Validar
		errors = {};

		if (mode === 'add' && !catalogCardId.trim()) {
			errors.catalogCardId = 'El Catalog Card ID es __REDACTADO_AUTH__';
		}

		if (quantity < 1) {
			errors.quantity = 'La cantidad debe ser al menos 1';
		} else if (quantity > 1000) {
			errors.quantity = 'La cantidad máxima es 1000';
		}

		if (Object.keys(errors).length > 0) {
			return;
		}

		loading = true;
		try {
			if (mode === 'add') {
				const data: AddLibraryItemRequest = {
					catalog_card_id: catalogCardId.trim(),
					quantity,
					condition,
					language,
					is_foil: isFoil,
					location_id: locationId || undefined
				};
				await onSubmit(data);
			} else {
				const data: UpdateLibraryItemRequest = {
					quantity,
					condition,
					language,
					is_foil: isFoil,
					location_id: locationId || undefined
				};
				await onSubmit(data);
			}
		} finally {
			loading = false;
		}
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget && !loading) {
			onCancel();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && !loading) {
			onCancel();
		}
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={handleBackdropClick}
		onkeydown={handleKeydown}
		role="dialog"
		aria-modal="true"
		aria-labelledby="modal-title"
		tabindex="-1"
	>
		<div
			class="w-full max-w-md rounded-xl bg-surface-900 p-6 shadow-xl"
		>
			<!-- Header -->
			<div class="mb-4 flex items-start justify-between">
				<h2 id="modal-title" class="text-xl font-bold text-white">
					{mode === 'add' ? 'Agregar Item' : 'Editar Item'}
				</h2>
				<button
					onclick={onCancel}
					disabled={loading}
					class="text-surface-400 hover:text-surface-200 disabled:opacity-50"
					aria-label="Cerrar"
				>
					<X size={20} />
				</button>
			</div>

			<!-- Form con overflow -->
			<div class="max-h-[70vh] overflow-y-auto">
				<form onsubmit={handleSubmit} class="space-y-4">
				<!-- Búsqueda de carta (solo en ADD) -->
				{#if mode === 'add'}
					<div>
						{#if selectedCardName}
							<!-- Carta seleccionada -->
							<div class="mb-1">
								<span class="text-sm text-surface-300">Carta seleccionada:</span>
							</div>
							<div class="flex items-center gap-3 rounded-lg border border-primary-500 bg-primary-500/10 p-3">
								<div class="flex-1">
									<p class="font-semibold text-white">{selectedCardName}</p>
									<p class="text-xs text-surface-400">ID: {catalogCardId.slice(0, 8)}...</p>
								</div>
								<button
									type="button"
									onclick={clearCardSelection}
									disabled={loading}
									class="text-surface-400 hover:text-surface-200 disabled:opacity-50"
									aria-label="Cambiar carta"
								>
									✕
								</button>
							</div>
						{:else}
							<!-- Buscador -->
							<CardSearchInput
								onCardSelect={handleCardSelect}
								disabled={loading}
							/>
						{/if}

						{#if errors.catalogCardId}
							<p class="mt-1 text-xs text-red-400">{errors.catalogCardId}</p>
						{/if}
					</div>
				{/if}

				<!-- quantity -->
				<div>
					<label for="item-quantity" class="mb-1 block text-sm text-surface-300">
						Cantidad <span class="text-red-400">*</span>
					</label>
					<input
						id="item-quantity"
						type="number"
						bind:value={quantity}
						required
						min="1"
						max="1000"
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
					/>
					{#if errors.quantity}
						<p class="mt-1 text-xs text-red-400">{errors.quantity}</p>
					{/if}
				</div>

				<!-- condition -->
				<div>
					<label for="item-condition" class="mb-1 block text-sm text-surface-300">Condición</label>
					<select
						id="item-condition"
						bind:value={condition}
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
					>
						<option value="near_mint">Near Mint</option>
						<option value="lightly_played">Lightly Played</option>
						<option value="moderately_played">Moderately Played</option>
						<option value="heavily_played">Heavily Played</option>
						<option value="damaged">Damaged</option>
					</select>
				</div>

				<!-- language -->
				<div>
					<label for="item-language" class="mb-1 block text-sm text-surface-300">Idioma</label>
					<input
						id="item-language"
						type="text"
						bind:value={language}
						maxlength="10"
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
						placeholder="en"
					/>
				</div>

				<!-- is_foil -->
				<div class="flex items-center gap-2">
					<input
						type="checkbox"
						id="is-foil"
						bind:checked={isFoil}
						disabled={loading}
						class="h-4 w-4 rounded border-surface-600 bg-surface-800 disabled:opacity-50"
					/>
					<label for="is-foil" class="text-sm text-surface-300">Es foil</label>
				</div>

				<!-- location_id -->
				<div>
					<label for="item-location" class="mb-1 block text-sm text-surface-300">Ubicación</label>
					<select
						id="item-location"
						bind:value={locationId}
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
					>
						<option value={null}>Sin ubicación</option>
						{#each locations as loc}
							<option value={loc.id}>{loc.name}</option>
						{/each}
					</select>
				</div>

				<!-- Actions -->
				<div class="flex gap-3 pt-2">
					<button
						type="button"
						onclick={onCancel}
						disabled={loading}
						class="flex-1 rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 font-semibold text-white hover:bg-surface-700 disabled:opacity-50"
					>
						Cancelar
					</button>
					<button
						type="submit"
						disabled={loading}
						class="flex-1 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
					>
						{loading ? 'Guardando...' : 'Guardar'}
					</button>
				</div>
			</form>
			</div>
		</div>
	</div>
{/if}
