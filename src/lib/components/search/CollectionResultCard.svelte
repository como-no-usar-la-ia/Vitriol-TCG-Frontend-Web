<script lang="ts">
	import type { CollectionSearchResult } from '$lib/api/types';
	import { ImageOff, MapPin, Layers } from 'lucide-svelte';
	import SimilarityBadge from './SimilarityBadge.svelte';
	import ConditionBadge from '$lib/components/collection/ConditionBadge.svelte';

	interface Props {
		result: CollectionSearchResult;
	}

	let { result }: Props = $props();

	const firstPrinting = $derived(result.printings[0]);
	const imageUri = $derived(firstPrinting?.image_uri);

	let imageLoaded = $state(false);
	let imageError = $state(false);
</script>

<div
	class="overflow-hidden rounded-lg border border-surface-600 bg-surface-800 transition-all hover:border-surface-500"
>
	{#if imageUri && !imageError}
		<div class="relative h-44 w-full overflow-hidden bg-surface-700">
			{#if !imageLoaded}
				<div class="absolute inset-0 flex items-center justify-center">
					<div
						class="h-8 w-8 animate-spin rounded-full border-2 border-surface-500 border-t-primary-500"
					></div>
				</div>
			{/if}
			<img
				src={imageUri}
				alt={result.canonical_name}
				class="h-full w-full object-cover"
				style="object-position: center 15%;"
				class:opacity-0={!imageLoaded}
				onload={() => (imageLoaded = true)}
				onerror={() => (imageError = true)}
				loading="lazy"
			/>
			<div
				class="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-surface-800 to-transparent"
			></div>
		</div>
	{:else}
		<div class="flex h-32 w-full items-center justify-center bg-surface-700">
			<ImageOff size={40} class="text-surface-500" />
		</div>
	{/if}

	<div class="bg-surface-800/90 p-3 backdrop-blur-sm">
		<div class="mb-1.5 flex items-center justify-between gap-2">
			<h3 class="flex-1 truncate font-semibold text-white">{result.canonical_name}</h3>
			<SimilarityBadge similarity={result.similarity} />
		</div>

		<div class="space-y-1 text-sm text-surface-300">
			{#if result.type_line}
				<p class="truncate">{result.type_line}</p>
			{/if}
			{#if result.mana_cost}
				<p class="text-surface-400">{result.mana_cost}</p>
			{/if}

			<div class="flex items-center gap-2 text-xs">
				<span class="rounded bg-surface-700 px-1.5 py-0.5 text-surface-300">
					{result.total_quantity} copias
				</span>
				<span class="text-surface-500">
					{result.total_printings} {result.total_printings === 1 ? 'edición' : 'ediciones'}
				</span>
			</div>
		</div>

		{#if result.printings.length > 0}
			<div class="mt-2 space-y-1 border-t border-surface-700 pt-2">
				{#each result.printings.slice(0, 3) as printing}
					<div class="flex items-center justify-between gap-1 text-xs text-surface-400">
						<div class="flex items-center gap-1 truncate">
							<span class="uppercase">{printing.set_code}</span>
							<span>×{printing.quantity}</span>
							<ConditionBadge condition={printing.condition} size="sm" />
						</div>
						<div class="flex items-center gap-1 truncate">
							{#if printing.deck_name}
								<Layers size={10} class="shrink-0" />
								<span class="truncate">{printing.deck_name}</span>
							{:else if printing.location_name}
								<MapPin size={10} class="shrink-0" />
								<span class="truncate">{printing.location_name}</span>
							{/if}
						</div>
					</div>
				{/each}
				{#if result.printings.length > 3}
					<p class="text-xs text-surface-500">+{result.printings.length - 3} más</p>
				{/if}
			</div>
		{/if}
	</div>
</div>
