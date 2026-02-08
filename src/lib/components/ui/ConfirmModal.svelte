<script lang="ts">
	import { X } from 'lucide-svelte';

	interface Props {
		open: boolean;
		title: string;
		message: string;
		confirmText?: string;
		cancelText?: string;
		danger?: boolean;
		loading?: boolean;
		onConfirm: () => void;
		onCancel: () => void;
	}

	let {
		open = $bindable(false),
		title,
		message,
		confirmText = 'Confirmar',
		cancelText = 'Cancelar',
		danger = false,
		loading = false,
		onConfirm,
		onCancel
	}: Props = $props();

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			onCancel();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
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
				<h2 id="modal-title" class="text-xl font-bold text-white">{title}</h2>
				<button
					onclick={onCancel}
					class="text-surface-400 hover:text-surface-200"
					aria-label="Cerrar"
				>
					<X size={20} />
				</button>
			</div>

			<!-- Message -->
			<p class="mb-6 text-surface-300">{message}</p>

			<!-- Actions -->
			<div class="flex gap-3">
				<button
					onclick={onCancel}
					disabled={loading}
					class="flex-1 rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 font-semibold text-white hover:bg-surface-700 disabled:opacity-50"
				>
					{cancelText}
				</button>
				<button
					onclick={onConfirm}
					disabled={loading}
					class="flex-1 rounded-lg px-4 py-2 font-semibold text-white disabled:opacity-50 {danger
						? 'bg-red-600 hover:bg-red-700'
						: 'bg-primary-500 hover:bg-primary-600'}"
				>
					{loading ? 'Procesando...' : confirmText}
				</button>
			</div>
		</div>
	</div>
{/if}
