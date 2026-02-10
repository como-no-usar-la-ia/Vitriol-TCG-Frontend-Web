<script lang="ts">
	interface Props {
		type?: 'card' | 'list' | 'text' | 'image' | 'stats';
		count?: number;
	}

	let { type = 'text', count = 1 }: Props = $props();
</script>

{#if type === 'card'}
	<!-- Card Grid Skeleton (para collection cards) -->
	{#each Array(count) as _, i}
		<div class="bg-white rounded-lg p-4 shadow animate-pulse">
			<div class="bg-gray-300 h-48 rounded mb-3"></div>
			<div class="bg-gray-300 h-4 rounded w-3/4 mb-2"></div>
			<div class="bg-gray-300 h-3 rounded w-1/2"></div>
		</div>
	{/each}
{:else if type === 'list'}
	<!-- List Item Skeleton (para listas con imagen + texto) -->
	{#each Array(count) as _, i}
		<div class="flex items-center gap-3 p-3 bg-white rounded-lg animate-pulse">
			<div class="bg-gray-300 w-16 h-16 rounded flex-shrink-0"></div>
			<div class="flex-1 space-y-2">
				<div class="bg-gray-300 h-4 rounded w-3/4"></div>
				<div class="bg-gray-300 h-3 rounded w-1/2"></div>
			</div>
		</div>
	{/each}
{:else if type === 'image'}
	<!-- Image Skeleton -->
	<div class="bg-gray-300 w-full h-64 rounded animate-pulse"></div>
{:else if type === 'stats'}
	<!-- Stats Cards Skeleton (3 stats side-by-side) -->
	<div class="grid grid-cols-3 gap-4">
		{#each Array(3) as _, i}
			<div class="bg-white rounded-lg p-4 shadow animate-pulse">
				<div class="bg-gray-300 h-8 rounded w-1/2 mb-2"></div>
				<div class="bg-gray-300 h-4 rounded w-3/4"></div>
			</div>
		{/each}
	</div>
{:else}
	<!-- Text Lines Skeleton (default) -->
	{#each Array(count) as _, i}
		<div class="bg-gray-300 h-4 rounded w-full mb-2 animate-pulse"></div>
	{/each}
{/if}
