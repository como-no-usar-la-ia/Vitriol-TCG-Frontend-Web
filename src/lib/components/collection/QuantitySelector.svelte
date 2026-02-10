<script lang="ts">
	import { Minus, Plus } from 'lucide-svelte';
	import { libraryStore } from '$lib/stores/library';
	import { toasts } from '$lib/stores/ui';
	import type { LibraryItem, UpdateLibraryItemRequest } from '$lib/api/types';

	interface Props {
		item: LibraryItem;
		compact?: boolean;
	}

	let { item, compact = false }: Props = $props();

	let updating = $state(false);
	let localQuantity = $state(item.quantity);

	async function updateQuantity(delta: number) {
		const newQuantity = localQuantity + delta;
		if (newQuantity < 1 || newQuantity > 1000) return;

		localQuantity = newQuantity;
		updating = true;

		try {
			const data: UpdateLibraryItemRequest = { quantity: newQuantity };
			const updated = await libraryStore.updateItem(item.id, data);
			// Actualizar item con los nuevos datos
			Object.assign(item, updated);
			toasts.success(`Cantidad actualizada a ${newQuantity}`);
		} catch (error: any) {
			// Revertir en caso de error
			localQuantity = item.quantity;
			toasts.error(error.error || 'Error al actualizar cantidad');
		} finally {
			updating = false;
		}
	}

	const buttonClass = compact
		? 'h-6 w-6 rounded text-xs'
		: 'h-8 w-8 rounded text-sm';

	const disabled = updating || localQuantity < 1;
</script>

<div class="flex items-center gap-2">
	<button
		onclick={() => updateQuantity(-1)}
		disabled={disabled || localQuantity <= 1}
		class="flex items-center justify-center {buttonClass} bg-surface-700 text-white hover:bg-surface-600 disabled:opacity-50 disabled:cursor-not-allowed"
		aria-label="Reducir cantidad"
	>
		<Minus size={compact ? 12 : 16} />
	</button>

	<span class="min-w-[2rem] text-center font-semibold text-white">
		{updating ? '...' : localQuantity}
	</span>

	<button
		onclick={() => updateQuantity(1)}
		disabled={disabled || localQuantity >= 1000}
		class="flex items-center justify-center {buttonClass} bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
		aria-label="Aumentar cantidad"
	>
		<Plus size={compact ? 12 : 16} />
	</button>
</div>
