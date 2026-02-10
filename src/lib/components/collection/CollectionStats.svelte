<script lang="ts">
	import type { LibraryStats } from '$lib/api/types';
	import { Package, Layers, Sparkles } from 'lucide-svelte';

	interface Props {
		stats: LibraryStats | null;
		loading?: boolean;
	}

	let { stats, loading = false }: Props = $props();
</script>

<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
	<!-- Total Items (Cartas Únicas) -->
	<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
		<div class="flex items-center gap-3">
			<div class="rounded-lg bg-primary-500/20 p-2 text-primary-400">
				<Package size={24} />
			</div>
			<div>
				{#if loading}
					<div class="h-8 w-16 animate-pulse rounded bg-surface-700"></div>
				{:else}
					<p class="text-2xl font-bold text-white">{stats?.total_items ?? 0}</p>
				{/if}
				<p class="text-sm text-surface-400">Cartas Únicas</p>
			</div>
		</div>
	</div>

	<!-- Total Cards (Total Cartas) -->
	<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
		<div class="flex items-center gap-3">
			<div class="rounded-lg bg-blue-500/20 p-2 text-blue-400">
				<Layers size={24} />
			</div>
			<div>
				{#if loading}
					<div class="h-8 w-16 animate-pulse rounded bg-surface-700"></div>
				{:else}
					<p class="text-2xl font-bold text-white">{stats?.total_cards ?? 0}</p>
				{/if}
				<p class="text-sm text-surface-400">Total Cartas</p>
			</div>
		</div>
	</div>

	<!-- Foils -->
	<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
		<div class="flex items-center gap-3">
			<div class="rounded-lg bg-yellow-500/20 p-2 text-yellow-400">
				<Sparkles size={24} />
			</div>
			<div>
				{#if loading}
					<div class="h-8 w-16 animate-pulse rounded bg-surface-700"></div>
				{:else}
					<p class="text-2xl font-bold text-white">{stats?.foil_items ?? 0}</p>
				{/if}
				<p class="text-sm text-surface-400">Foils</p>
			</div>
		</div>
	</div>
</div>
