<script lang="ts">
	import { X, Check, MapPin, Layers, Loader2 } from 'lucide-svelte';
	import type { Location, Deck, CardVersion, AddLibraryItemRequest } from '$lib/api/types';

	interface Props {
		/** Selected card name */
		cardName: string;
		/** Selected card version */
		cardVersion: CardVersion | null;
		/** Card image URL */
		imageUrl?: string | null;
		/** Available locations */
		locations: Location[];
		/** Available decks */
		decks: Deck[];
		/** Form submission handler */
		onSubmit: (data: AddLibraryItemRequest) => Promise<void>;
		/** Cancel handler */
		onCancel: () => void;
		/** Change card handler (go back to selection) */
		onChangeCard?: () => void;
	}

	let {
		cardName,
		cardVersion,
		imageUrl,
		locations,
		decks,
		onSubmit,
		onCancel,
		onChangeCard
	}: Props = $props();

	// Form state
	let quantity = $state(1);
	let condition = $state('near_mint');
	let isFoil = $state(false);
	let placementType = $state<'location' | 'deck' | 'none'>('none');
	let locationId = $state<string>('');
	let deckId = $state<string>('');
	let loading = $state(false);
	let errors = $state<Record<string, string>>({});

	// Derived classes for placement buttons
	let placementBtnClass = (type: 'none' | 'location' | 'deck') =>
		`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
			placementType === type
				? 'border-primary-500 bg-primary-500/20 text-primary-400'
				: 'border-surface-600 bg-surface-800 text-surface-300'
		}`;

	async function handleSubmit(e: Event) {
		e.preventDefault();

		// Validate
		errors = {};
		if (quantity < 1) {
			errors.quantity = 'La cantidad debe ser al menos 1';
			return;
		}
		if (quantity > 100) {
			errors.quantity = 'Máximo 100 copias por escaneo';
			return;
		}

		if (!cardVersion?.id) {
			errors.card = 'No hay carta seleccionada';
			return;
		}

		loading = true;
		try {
			const data: AddLibraryItemRequest = {
				catalog_card_id: cardVersion.id,
				quantity,
				condition,
				language: 'en',
				is_foil: isFoil,
				location_id: placementType === 'location' ? locationId || undefined : undefined,
				deck_id: placementType === 'deck' ? deckId || undefined : undefined
			};

			await onSubmit(data);
		} finally {
			loading = false;
		}
	}

	function incrementQty() {
		if (quantity < 100) quantity++;
	}

	function decrementQty() {
		if (quantity > 1) quantity--;
	}
</script>

<div class="rounded-xl bg-surface-900 p-4">
	<!-- Header with card info -->
	<div class="mb-4 flex items-start gap-3">
		{#if imageUrl}
			<img
				src={imageUrl}
				alt={cardName}
				class="h-20 w-16 rounded object-cover"
			/>
		{:else}
			<div class="flex h-20 w-16 items-center justify-center rounded bg-surface-700">
				<span class="text-2xl">🃏</span>
			</div>
		{/if}

		<div class="min-w-0 flex-1">
			<h3 class="truncate font-semibold text-white">{cardName}</h3>
			{#if cardVersion}
				<p class="text-sm text-surface-400">
					{#if cardVersion.set_name}
						{cardVersion.set_name}
					{:else}
						<span class="uppercase">{cardVersion.set_code}</span>
					{/if}
					{#if cardVersion.rarity}
						<span class="ml-2 capitalize text-surface-500">• {cardVersion.rarity}</span>
					{/if}
				</p>
				{#if cardVersion.price_usd}
					<p class="text-sm font-medium text-green-400">${cardVersion.price_usd.toFixed(2)}</p>
				{/if}
			{/if}

			{#if onChangeCard}
				<button
					type="button"
					onclick={onChangeCard}
					class="mt-1 text-xs text-primary-400 hover:underline"
				>
					Cambiar carta
				</button>
			{/if}
		</div>
	</div>

	{#if errors.card}
		<p class="mb-3 text-sm text-red-400">{errors.card}</p>
	{/if}

	<!-- Form -->
	<form onsubmit={handleSubmit} class="space-y-4">
		<!-- Quantity -->
		<div>
			<label class="mb-2 block text-sm text-surface-300">Cantidad</label>
			<div class="flex items-center gap-3">
				<button
					type="button"
					onclick={decrementQty}
					disabled={loading || quantity <= 1}
					class="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-600 bg-surface-800 text-xl font-bold text-white hover:bg-surface-700 disabled:opacity-50"
				>
					−
				</button>
				<input
					type="number"
					bind:value={quantity}
					min="1"
					max="100"
					disabled={loading}
					class="w-20 rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 text-center text-white disabled:opacity-50"
				/>
				<button
					type="button"
					onclick={incrementQty}
					disabled={loading || quantity >= 100}
					class="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-600 bg-surface-800 text-xl font-bold text-white hover:bg-surface-700 disabled:opacity-50"
				>
					+
				</button>
			</div>
			{#if errors.quantity}
				<p class="mt-1 text-xs text-red-400">{errors.quantity}</p>
			{/if}
		</div>

		<!-- Condition -->
		<div>
			<label class="mb-2 block text-sm text-surface-300">Condición</label>
			<select
				bind:value={condition}
				disabled={loading}
				class="w-full rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 text-white disabled:opacity-50"
			>
				<option value="near_mint">Near Mint</option>
				<option value="lightly_played">Lightly Played</option>
				<option value="moderately_played">Moderately Played</option>
				<option value="heavily_played">Heavily Played</option>
				<option value="damaged">Damaged</option>
			</select>
		</div>

		<!-- Foil -->
		<label class="flex cursor-pointer items-center gap-2">
			<input
				type="checkbox"
				bind:checked={isFoil}
				disabled={loading}
				class="h-5 w-5 rounded border-surface-600 bg-surface-800"
			/>
			<span class="text-surface-300">Es Foil</span>
		</label>

		<!-- Placement -->
		<div>
			<label class="mb-2 block text-sm text-surface-300">Ubicar en</label>
			<div class="flex gap-2">
				<button
					type="button"
					onclick={() => { placementType = 'none'; locationId = ''; deckId = ''; }}
					disabled={loading}
					class={placementBtnClass('none')}
				>
					Sin asignar
				</button>
				<button
					type="button"
					onclick={() => { placementType = 'location'; deckId = ''; }}
					disabled={loading || locations.length === 0}
					class={placementBtnClass('location')}
				>
					<MapPin size={14} />
					Contenedor
				</button>
				<button
					type="button"
					onclick={() => { placementType = 'deck'; locationId = ''; }}
					disabled={loading || decks.length === 0}
					class={placementBtnClass('deck')}
				>
					<Layers size={14} />
					Mazo
				</button>
			</div>

			{#if placementType === 'location'}
				<select
					bind:value={locationId}
					disabled={loading}
					class="mt-2 w-full rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 text-white disabled:opacity-50"
				>
					<option value="">Seleccionar contenedor</option>
					{#each locations as loc}
						<option value={loc.id}>{loc.name}</option>
					{/each}
				</select>
			{/if}

			{#if placementType === 'deck'}
				<select
					bind:value={deckId}
					disabled={loading}
					class="mt-2 w-full rounded-lg border border-surface-600 bg-surface-800 px-3 py-2 text-white disabled:opacity-50"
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
				class="flex-1 rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 font-semibold text-white hover:bg-surface-700 disabled:opacity-50"
			>
				Cancelar
			</button>
			<button
				type="submit"
				disabled={loading}
				class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-3 font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
			>
				{#if loading}
					<Loader2 size={18} class="animate-spin" />
					Agregando...
				{:else}
					<Check size={18} />
					Agregar a Colección
				{/if}
			</button>
		</div>
	</form>
</div>
