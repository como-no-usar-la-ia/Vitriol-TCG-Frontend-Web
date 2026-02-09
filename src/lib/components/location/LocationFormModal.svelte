<script lang="ts">
	import { X } from 'lucide-svelte';
	import type { Location, CreateLocationRequest, UpdateLocationRequest } from '$lib/api/types';

	interface Props {
		open: boolean;
		mode: 'create' | 'edit';
		location?: Location | null;
		onSubmit: (data: CreateLocationRequest | UpdateLocationRequest) => Promise<void>;
		onCancel: () => void;
	}

	let { open = $bindable(false), mode, location, onSubmit, onCancel }: Props = $props();

	// Form state
	let name = $state('');
	let locationType = $state('box');
	let description = $state('');
	let loading = $state(false);
	let errors = $state<Record<string, string>>({});

	// Opciones de tipo de contenedor
	const locationTypes = [
		{ value: 'binder', label: 'Binder (Álbum)' },
		{ value: 'box', label: 'Caja' },
		{ value: 'sleeve', label: 'Sleeve/Funda' },
		{ value: 'deck', label: 'Mazo (Deck)' },
		{ value: 'other', label: 'Otro' }
	];

	// Rellenar form en modo edit
	$effect(() => {
		if (mode === 'edit' && location) {
			name = location.name;
			locationType = location.location_type;
			description = location.description || '';
		} else {
			// Reset en modo create
			name = '';
			locationType = 'box';
			description = '';
		}
		errors = {};
	});

	async function handleSubmit(e: Event) {
		e.preventDefault();

		// Validar
		errors = {};

		if (!name.trim()) {
			errors.name = 'El nombre es __REDACTADO_AUTH__';
		} else if (name.trim().length < 1) {
			errors.name = 'El nombre debe tener al menos 1 carácter';
		} else if (name.trim().length > 255) {
			errors.name = 'El nombre no puede exceder 255 caracteres';
		}

		if (description && description.length > 1000) {
			errors.description = 'La descripción no puede exceder 1000 caracteres';
		}

		if (Object.keys(errors).length > 0) {
			return;
		}

		loading = true;
		try {
			if (mode === 'create') {
				const data: CreateLocationRequest = {
					name: name.trim(),
					location_type: locationType,
					description: description.trim() || undefined
				};
				await onSubmit(data);
			} else {
				const data: UpdateLocationRequest = {
					name: name.trim(),
					location_type: locationType,
					description: description.trim() || undefined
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
					{mode === 'create' ? 'Nuevo Contenedor' : 'Editar Contenedor'}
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
				<!-- Nombre -->
				<div>
					<label for="location-name" class="mb-1 block text-sm text-surface-300">
						Nombre <span class="text-red-400">*</span>
					</label>
					<input
						id="location-name"
						type="text"
						bind:value={name}
						required
						maxlength="255"
						disabled={loading}
						placeholder="Ej: Binder Rojo, Caja de Commander..."
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white placeholder:text-surface-500 disabled:opacity-50"
					/>
					{#if errors.name}
						<p class="mt-1 text-xs text-red-400">{errors.name}</p>
					{/if}
				</div>

				<!-- Tipo de contenedor -->
				<div>
					<label for="location-type" class="mb-1 block text-sm text-surface-300">
						Tipo <span class="text-red-400">*</span>
					</label>
					<select
						id="location-type"
						bind:value={locationType}
						disabled={loading}
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white disabled:opacity-50"
					>
						{#each locationTypes as type}
							<option value={type.value}>{type.label}</option>
						{/each}
					</select>
				</div>

				<!-- Descripción -->
				<div>
					<label for="location-description" class="mb-1 block text-sm text-surface-300">
						Descripción
					</label>
					<textarea
						id="location-description"
						bind:value={description}
						maxlength="1000"
						rows="3"
						disabled={loading}
						placeholder="Notas adicionales sobre este contenedor..."
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white placeholder:text-surface-500 disabled:opacity-50 resize-none"
					></textarea>
					<div class="mt-1 flex justify-between">
						{#if errors.description}
							<p class="text-xs text-red-400">{errors.description}</p>
						{/if}
						<p class="text-xs text-surface-500 ml-auto">{description.length}/1000</p>
					</div>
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
{/if}
