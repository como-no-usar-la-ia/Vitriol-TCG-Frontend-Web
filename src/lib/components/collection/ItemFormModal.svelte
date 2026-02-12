<script lang="ts">
	import { X, Check, MapPin, Layers } from 'lucide-svelte';
	import type {
		LibraryItem,
		Location,
		Deck,
		AddLibraryItemRequest,
		UpdateLibraryItemRequest
	} from '$lib/api/types';
	import CardSearchInput from './CardSearchInput.svelte';

	interface Props {
		open: boolean;
		mode: 'add' | 'edit';
		item?: LibraryItem | null;
		locations: Location[];
		decks?: Deck[];
		onSubmit: (data: AddLibraryItemRequest | UpdateLibraryItemRequest) => Promise<void>;
		onCancel: () => void;
	}

	let { open = $bindable(false), mode, item, locations, decks = [], onSubmit, onCancel }: Props = $props();

	// Form state
	let catalogCardId = $state('');
	let selectedCardName = $state('');
	let quantity = $state(1);
	let condition = $state('near_mint');
	let language = $state('en');
	let isFoil = $state(false);
	let placementType = $state<'location' | 'deck' | 'none'>('none');
	let locationId = $state<string>('');
	let deckId = $state<string>('');
	let loading = $state(false);
	let errors = $state<Record<string, string>>({});

	// Variable NO reactiva para rastrear inicialización
	let lastOpenState = false;

	// Inicializar form cuando se abre el modal
	$effect(() => {
		// Solo ejecutar cuando open cambia de false a true
		if (open && !lastOpenState) {
			if (mode === 'edit' && item) {
				console.log('[ItemFormModal] Initializing edit mode with item:', item);
				quantity = item.quantity;
				condition = item.condition || 'near_mint';
				language = item.language || 'en';
				isFoil = item.is_foil;
				locationId = item.location_id || '';
				deckId = item.deck_id || '';
				console.log('[ItemFormModal] locationId:', locationId, 'deckId:', deckId);
				if (locationId) {
					placementType = 'location';
				} else if (deckId) {
					placementType = 'deck';
				} else {
					placementType = 'none';
				}
				console.log('[ItemFormModal] placementType set to:', placementType);
			} else {
				// Reset en modo add
				catalogCardId = '';
				selectedCardName = '';
				quantity = 1;
				condition = 'near_mint';
				language = 'en';
				isFoil = false;
				placementType = 'none';
				locationId = '';
				deckId = '';
			}
			errors = {};
		}
		lastOpenState = open;
	});

	// Derived classes for placement buttons
	let noneBtnClass = $derived(
		`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
			placementType === 'none'
				? 'border-primary-500 bg-primary-500/20 text-primary-400'
				: 'border-surface-600 bg-surface-800 text-surface-300'
		}`
	);
	let locationBtnClass = $derived(
		`flex items-center justify-center gap-1 flex-1 rounded-lg border px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
			placementType === 'location'
				? 'border-primary-500 bg-primary-500/20 text-primary-400'
				: 'border-surface-600 bg-surface-800 text-surface-300'
		}`
	);
	let deckBtnClass = $derived(
		`flex items-center justify-center gap-1 flex-1 rounded-lg border px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
			placementType === 'deck'
				? 'border-primary-500 bg-primary-500/20 text-primary-400'
				: 'border-surface-600 bg-surface-800 text-surface-300'
		}`
	);

	function handleCardSelect(cardId: string, cardName: string) {
		catalogCardId = cardId;
		selectedCardName = cardName;
		delete errors.catalogCardId;
	}

	function clearCardSelection() {
		catalogCardId = '';
		selectedCardName = '';
	}

	function handlePlacementTypeChange(type: 'location' | 'deck' | 'none') {
		placementType = type;
		if (type !== 'location') locationId = '';
		if (type !== 'deck') deckId = '';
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
					location_id: placementType === 'location' ? locationId || undefined : undefined,
					deck_id: placementType === 'deck' ? deckId || undefined : undefined
				};
				await onSubmit(data);
			} else {
				const data: UpdateLibraryItemRequest = {
					quantity,
					condition,
					language,
					is_foil: isFoil,
					location_id: placementType === 'location' ? locationId || null : null,
					deck_id: placementType === 'deck' ? deckId || null : null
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

				<!-- Placement: Location or Deck -->
				<div>
					<label class="mb-2 block text-sm text-surface-300">Ubicar en</label>
					<div class="mb-2 flex gap-2">
						<button
							type="button"
							onclick={() => handlePlacementTypeChange('none')}
							disabled={loading}
							class={noneBtnClass}
						>
							Sin asignar
						</button>
						<button
							type="button"
							onclick={() => handlePlacementTypeChange('location')}
							disabled={loading || locations.length === 0}
							class={locationBtnClass}
						>
							<MapPin size={14} />
							Contenedor
						</button>
						<button
							type="button"
							onclick={() => handlePlacementTypeChange('deck')}
							disabled={loading || decks.length === 0}
							class={deckBtnClass}
						>
							<Layers size={14} />
							Mazo
						</button>
					</div>

					<!-- Location selector -->
					{#if placementType === 'location'}
						<select
							bind:value={locationId}
							disabled={loading}
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
						>
							<option value="">Seleccionar ubicación</option>
							{#each locations as loc}
								<option value={loc.id}>{loc.name}</option>
							{/each}
						</select>
					{/if}

					<!-- Deck selector -->
					{#if placementType === 'deck'}
						<select
							bind:value={deckId}
							disabled={loading}
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
						>
							<option value="">Seleccionar mazo</option>
							{#each decks as deck}
								<option value={deck.id}>{deck.name}</option>
							{/each}
						</select>
					{/if}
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
