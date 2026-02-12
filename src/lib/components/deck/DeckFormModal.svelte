<script lang="ts">
	import { onMount } from 'svelte';
	import { X } from 'lucide-svelte';
	import { api } from '$lib/api/client';
	import type { Deck, CreateDeckRequest, UpdateDeckRequest, Location, Game, GameFormat } from '$lib/api/types';

	interface Props {
		open: boolean;
		mode: 'add' | 'edit';
		deck?: Deck | null;
		locations: Location[];
		onSubmit: (data: CreateDeckRequest | UpdateDeckRequest) => Promise<void>;
		onCancel: () => void;
	}

	let { open = $bindable(false), mode, deck, locations, onSubmit, onCancel }: Props = $props();

	// Form state
	let name = $state('');
	let description = $state('');
	let gameId = $state('');
	let formatId = $state('');
	let locationId = $state('');
	let loading = $state(false);
	let errors = $state<Record<string, string>>({});

	// Games and formats
	let games = $state<Game[]>([]);
	let formats = $state<GameFormat[]>([]);
	let loadingGames = $state(false);
	let loadingFormats = $state(false);

	// Reset form when modal opens/closes or deck changes
	$effect(() => {
		if (open) {
			if (mode === 'edit' && deck) {
				name = deck.name;
				description = deck.description || '';
				gameId = deck.game_id || '';
				formatId = deck.format_id || '';
				locationId = deck.location_id || '';
				// Load formats for the selected game
				if (deck.game_id) {
					loadFormats(deck.game_id);
				}
			} else {
				name = '';
				description = '';
				gameId = '';
				formatId = '';
				locationId = '';
			}
			errors = {};
			// Load games when modal opens
			loadGames();
		}
	});

	// Load formats when game changes
	$effect(() => {
		if (gameId && gameId !== deck?.game_id) {
			formatId = '';
			loadFormats(gameId);
		}
	});

	async function loadGames() {
		loadingGames = true;
		try {
			const response = await api.get<{ items: Game[] }>('/games');
			games = response.items;
			// Auto-select first game if creating new deck
			if (mode === 'add' && !gameId && games.length > 0) {
				gameId = games[0].id;
			}
		} catch (error) {
			console.error('Error loading games:', error);
		} finally {
			loadingGames = false;
		}
	}

	async function loadFormats(selectedGameId: string) {
		loadingFormats = true;
		try {
			const response = await api.get<{ items: GameFormat[] }>(`/games/${selectedGameId}/formats`);
			formats = response.items;
		} catch (error) {
			console.error('Error loading formats:', error);
			formats = [];
		} finally {
			loadingFormats = false;
		}
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();

		// Validate
		errors = {};

		if (!name.trim()) {
			errors.name = 'El nombre es __REDACTADO_AUTH__';
		} else if (name.length > 200) {
			errors.name = 'El nombre no puede exceder 200 caracteres';
		}

		if (!gameId) {
			errors.gameId = 'El juego es __REDACTADO_AUTH__';
		}

		if (Object.keys(errors).length > 0) {
			return;
		}

		loading = true;
		try {
			if (mode === 'add') {
				const data: CreateDeckRequest = {
					name: name.trim(),
					game_id: gameId,
					format_id: formatId || null,
					description: description.trim() || null,
					location_id: locationId || null
				};
				await onSubmit(data);
			} else {
				const data: UpdateDeckRequest = {
					name: name.trim(),
					description: description.trim() || null,
					location_id: locationId || null,
					format_id: formatId || null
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
		<div class="w-full max-w-md rounded-xl bg-surface-900 p-6 shadow-xl">
			<!-- Header -->
			<div class="mb-4 flex items-start justify-between">
				<h2 id="modal-title" class="text-xl font-bold text-white">
					{mode === 'add' ? 'Crear Mazo' : 'Editar Mazo'}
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

			<!-- Form -->
			<form onsubmit={handleSubmit} class="space-y-4">
				<!-- Name -->
				<div>
					<label for="deck-name" class="mb-1 block text-sm text-surface-300">
						Nombre <span class="text-red-400">*</span>
					</label>
					<input
						id="deck-name"
						type="text"
						bind:value={name}
						required
						maxlength="200"
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
						placeholder="Mi mazo Commander"
					/>
					{#if errors.name}
						<p class="mt-1 text-xs text-red-400">{errors.name}</p>
					{/if}
				</div>

				<!-- Game -->
				<div>
					<label for="deck-game" class="mb-1 block text-sm text-surface-300">
						Juego <span class="text-red-400">*</span>
					</label>
					{#if loadingGames}
						<div class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-surface-400">
							Cargando juegos...
						</div>
					{:else}
						<select
							id="deck-game"
							bind:value={gameId}
							disabled={loading || mode === 'edit'}
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
						>
							<option value="">Seleccionar juego</option>
							{#each games as game}
								<option value={game.id}>{game.name}</option>
							{/each}
						</select>
					{/if}
					{#if errors.gameId}
						<p class="mt-1 text-xs text-red-400">{errors.gameId}</p>
					{/if}
				</div>

				<!-- Format -->
				<div>
					<label for="deck-format" class="mb-1 block text-sm text-surface-300">
						Formato
					</label>
					{#if loadingFormats}
						<div class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-surface-400">
							Cargando formatos...
						</div>
					{:else if formats.length === 0 && gameId}
						<select
							id="deck-format"
							disabled={loading}
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-surface-400 disabled:opacity-50"
						>
							<option value="">Sin formatos disponibles</option>
						</select>
					{:else}
						<select
							id="deck-format"
							bind:value={formatId}
							disabled={loading}
							class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
						>
							<option value="">Sin formato</option>
							{#each formats as format}
								<option value={format.id}>{format.name}</option>
							{/each}
						</select>
					{/if}
				</div>

				<!-- Description -->
				<div>
					<label for="deck-description" class="mb-1 block text-sm text-surface-300">
						Descripcion
					</label>
					<textarea
						id="deck-description"
						bind:value={description}
						rows="3"
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50 resize-none"
						placeholder="Descripcion opcional del mazo..."
					></textarea>
				</div>

				<!-- Location -->
				<div>
					<label for="deck-location" class="mb-1 block text-sm text-surface-300">
						Ubicacion
					</label>
					<select
						id="deck-location"
						bind:value={locationId}
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
					>
						<option value="">Sin ubicacion</option>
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
						disabled={loading || loadingGames}
						class="flex-1 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
					>
						{loading ? 'Guardando...' : 'Guardar'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
