<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title?: string;
		actions?: Snippet;
	}

	let { title = 'MTCG', actions }: Props = $props();
</script>

<header
	class="fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between bg-surface-900 px-4 shadow-md"
	style="padding-top: env(safe-area-inset-top, 0px);"
>
	<h1 class="text-lg font-bold text-white truncate">{title}</h1>
	{#if actions}
		<div class="flex items-center gap-2">
			{@render actions()}
		</div>
	{/if}
</header>
