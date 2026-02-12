<script lang="ts">
	import type { DeckStats } from '$lib/api/types';
	import { Layers, Package, Hash, Archive } from 'lucide-svelte';

	interface Props {
		stats: DeckStats | null;
		loading?: boolean;
	}

	let { stats, loading = false }: Props = $props();
</script>

{#if loading}
	<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
		<div class="grid grid-cols-2 gap-4">
			{#each Array(4) as _}
				<div class="animate-pulse">
					<div class="h-4 w-16 rounded bg-surface-700"></div>
					<div class="mt-2 h-6 w-12 rounded bg-surface-700"></div>
				</div>
			{/each}
		</div>
	</div>
{:else if stats}
	<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
		<div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
			<!-- Card Count -->
			<div class="flex items-center gap-2">
				<Layers size={18} class="text-primary-400" />
				<div>
					<p class="text-xs text-surface-400">Cartas</p>
					<p class="text-lg font-bold text-white">{stats.card_count}</p>
				</div>
			</div>

			<!-- Item Count -->
			<div class="flex items-center gap-2">
				<Package size={18} class="text-blue-400" />
				<div>
					<p class="text-xs text-surface-400">Items</p>
					<p class="text-lg font-bold text-white">{stats.item_count}</p>
				</div>
			</div>

			<!-- Actual Card Count -->
			<div class="flex items-center gap-2">
				<Hash size={18} class="text-green-400" />
				<div>
					<p class="text-xs text-surface-400">Total</p>
					<p class="text-lg font-bold text-white">{stats.actual_card_count}</p>
				</div>
			</div>

			<!-- Status -->
			<div class="flex items-center gap-2">
				{#if stats.is_archived}
					<Archive size={18} class="text-surface-400" />
					<div>
						<p class="text-xs text-surface-400">Estado</p>
						<p class="text-lg font-bold text-surface-400">Archivado</p>
					</div>
				{:else}
					<div class="h-4 w-4 rounded-full bg-green-500"></div>
					<div>
						<p class="text-xs text-surface-400">Estado</p>
						<p class="text-lg font-bold text-green-400">Activo</p>
					</div>
				{/if}
			</div>
		</div>
	</div>
{:else}
	<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
		<p class="text-center text-sm text-surface-400">Sin estadisticas</p>
	</div>
{/if}
