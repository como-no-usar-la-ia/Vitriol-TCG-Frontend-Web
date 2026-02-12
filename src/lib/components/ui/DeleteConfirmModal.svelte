<script lang="ts">
	import { fly, fade } from 'svelte/transition';
	import { X, AlertTriangle } from 'lucide-svelte';

	interface Props {
		open: boolean;
		title?: string;
		message?: string;
		confirmLabel?: string;
		/**
		 * Nombre del item a eliminar. Si se proporciona, el usuario debe
		 * escribir exactamente este nombre para confirmar.
		 */
		itemName?: string;
		onConfirm: () => Promise<void>;
		onCancel: () => void;
	}

	let {
		open,
		title = 'Eliminar',
		message = 'Esta acción no se puede deshacer.',
		confirmLabel = 'Eliminar',
		itemName,
		onConfirm,
		onCancel
	}: Props = $props();

	let inputValue = $state('');
	let isDeleting = $state(false);
	let error = $state('');

	// El nombre debe coincidir exactamente para habilitar el botón
	const canConfirm = $derived(
		itemName ? inputValue.trim() === itemName : inputValue.trim().length > 0
	);

	function handleConfirm() {
		if (!canConfirm || isDeleting) return;
		error = '';
		isDeleting = true;
		onConfirm()
			.then(() => {
				inputValue = '';
			})
			.catch((e) => {
				error = e?.message || 'Error al eliminar';
			})
			.finally(() => {
				isDeleting = false;
			});
	}

	function handleCancel() {
		inputValue = '';
		error = '';
		onCancel();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			handleCancel();
		} else if (e.key === 'Enter' && canConfirm && !isDeleting) {
			handleConfirm();
		}
	}
</script>

{#if open}
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
		onclick={handleCancel}
		role="dialog"
		aria-modal="true"
		aria-labelledby="delete-modal-title"
		onkeydown={handleKeydown}
		transition:fade={{ duration: 150 }}
	>
		<div
			class="w-full max-w-md rounded-xl bg-surface-800 p-6 shadow-2xl"
			onclick={(e) => e.stopPropagation()}
			transition:fly={{ y: 20, duration: 200 }}
		>
			<!-- Header -->
			<div class="mb-4 flex items-start justify-between">
				<div class="flex items-center gap-3">
					<div class="rounded-full bg-red-500/20 p-2">
						<AlertTriangle class="h-5 w-5 text-red-400" />
					</div>
					<h2 id="delete-modal-title" class="text-lg font-semibold text-white">
						{title}
					</h2>
				</div>
				<button
					type="button"
					onclick={handleCancel}
					class="rounded-lg p-1 text-surface-400 hover:bg-surface-700 hover:text-white"
					aria-label="Cerrar"
				>
					<X class="h-5 w-5" />
				</button>
			</div>

			<!-- Message -->
			<p class="mb-4 text-surface-300">
				{message}
			</p>

			<!-- Input de confirmación -->
			<div class="mb-4">
				<label class="mb-2 block text-sm text-surface-400">
					{#if itemName}
						Escribe <span class="font-semibold text-white">"{itemName}"</span> para confirmar:
					{:else}
						Escribe <span class="font-semibold text-white">CONFIRMAR</span> para continuar:
					{/if}
				</label>
				<input
					type="text"
					bind:value={inputValue}
					class="w-full rounded-lg border border-surface-600 bg-surface-900 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
					placeholder={itemName || 'CONFIRMAR'}
					disabled={isDeleting}
					autocomplete="off"
					autocapitalize="off"
				/>
			</div>

			<!-- Error -->
			{#if error}
				<p class="mb-4 rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-300">
					{error}
				</p>
			{/if}

			<!-- Actions -->
			<div class="flex gap-3">
				<button
					type="button"
					onclick={handleCancel}
					disabled={isDeleting}
					class="flex-1 rounded-lg border border-surface-600 bg-surface-700 px-4 py-2.5 font-medium text-white hover:bg-surface-600 disabled:opacity-50"
				>
					Cancelar
				</button>
				<button
					type="button"
					onclick={handleConfirm}
					disabled={!canConfirm || isDeleting}
					class="flex-1 rounded-lg bg-red-600 px-4 py-2.5 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{#if isDeleting}
						Eliminando...
					{:else}
						{confirmLabel}
					{/if}
				</button>
			</div>
		</div>
	</div>
{/if}
