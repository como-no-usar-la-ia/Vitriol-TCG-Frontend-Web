<script lang="ts">
	import type { Game } from '$lib/api/types';

	interface Props {
		games: Game[];
		selected: string | undefined;
		onChange: (gameId: string | undefined) => void;
	}

	let { games, selected, onChange }: Props = $props();
</script>

{#if games.length > 1}
	<div class="flex gap-2 overflow-x-auto pb-1">
		<button
			onclick={() => onChange(undefined)}
			class="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors {selected === undefined
				? 'bg-primary-500 text-white'
				: 'bg-surface-700 text-surface-300 hover:bg-surface-600'}"
		>
			Todos
		</button>
		{#each games as game}
			<button
				onclick={() => onChange(game.id)}
				class="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors {selected === game.id
					? 'bg-primary-500 text-white'
					: 'bg-surface-700 text-surface-300 hover:bg-surface-600'}"
			>
				{game.name}
			</button>
		{/each}
	</div>
{/if}
