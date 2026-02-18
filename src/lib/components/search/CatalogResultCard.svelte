<script lang="ts">
	import type { SemanticSearchResult } from '$lib/api/types';
	import { ImageOff } from 'lucide-svelte';
	import SimilarityBadge from './SimilarityBadge.svelte';

	interface Props {
		result: SemanticSearchResult;
	}

	let { result }: Props = $props();

	let imageLoaded = $state(false);
	let imageError = $state(false);
</script>

<div
	class="overflow-hidden rounded-lg border border-surface-600 bg-surface-800 transition-all hover:border-surface-500"
>
	{#if result.image_uri && !imageError}
		<div class="relative h-44 w-full overflow-hidden bg-surface-700">
			{#if !imageLoaded}
				<div class="absolute inset-0 flex items-center justify-center">
					<div
						class="h-8 w-8 animate-spin rounded-full border-2 border-surface-500 border-t-primary-500"
					></div>
				</div>
			{/if}
			<img
				src={result.image_uri}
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
			<div class="flex items-center gap-2">
				{#if result.mana_cost}
					<span class="text-surface-400">{result.mana_cost}</span>
				{/if}
				{#if result.set_code}
					<span class="rounded bg-surface-700 px-1.5 py-0.5 text-xs uppercase text-surface-400">
						{result.set_code}
					</span>
				{/if}
				{#if result.rarity}
					<span class="text-xs capitalize text-surface-500">{result.rarity}</span>
				{/if}
			</div>
		</div>
	</div>
</div>
