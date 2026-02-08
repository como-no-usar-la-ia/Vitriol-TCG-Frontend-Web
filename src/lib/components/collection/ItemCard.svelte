<script lang="ts">
	import type { LibraryItem } from '$lib/api/types';
	import { Sparkles, MapPin } from 'lucide-svelte';

	interface Props {
		item: LibraryItem;
		onClick?: () => void;
	}

	let { item, onClick }: Props = $props();

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('es-ES');
	}
</script>

<button
	onclick={onClick}
	class="w-full rounded-lg border border-surface-600 bg-surface-800 p-4 text-left transition-colors hover:bg-surface-700"
>
	<!-- Header con nombre y foil -->
	<div class="mb-2 flex items-start justify-between gap-2">
		<h3 class="flex-1 font-semibold text-white">{item.card_name}</h3>
		{#if item.is_foil}
			<span class="flex items-center gap-1 rounded bg-yellow-500/20 px-2 py-0.5 text-xs text-yellow-400">
				<Sparkles size={12} />
				Foil
			</span>
		{/if}
	</div>

	<!-- Info -->
	<div class="space-y-1 text-sm text-surface-300">
		<p>Cantidad: <span class="font-semibold text-white">{item.quantity}</span></p>
		{#if item.condition}
			<p>Condición: <span class="capitalize">{item.condition.replace('_', ' ')}</span></p>
		{/if}
		{#if item.location_name}
			<p class="flex items-center gap-1">
				<MapPin size={14} />
				{item.location_name}
			</p>
		{/if}
		{#if item.language}
			<p>Idioma: <span class="uppercase">{item.language}</span></p>
		{/if}
	</div>

	<!-- Footer -->
	<div class="mt-3 border-t border-surface-700 pt-2 text-xs text-surface-500">
		Agregado: {formatDate(item.created_at)}
	</div>
</button>
