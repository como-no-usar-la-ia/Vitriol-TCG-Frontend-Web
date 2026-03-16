<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Menu } from 'lucide-svelte';

	interface Props {
		title?: string;
		actions?: Snippet;
		onMenuClick?: () => void;
	}

	let { title = 'Vitriol TCG', actions, onMenuClick }: Props = $props();
</script>

<header
	class="fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between bg-surface-900 px-4 shadow-md"
	style="padding-top: env(safe-area-inset-top, 0px);"
>
	<div class="flex items-center gap-3">
		<!-- Hamburger Menu Button -->
		<button
			onclick={onMenuClick}
			class="p-2 -ml-2 rounded-lg text-surface-400 hover:bg-surface-800 hover:text-white transition-colors"
			aria-label="Abrir menu"
		>
			<Menu size={24} />
		</button>
		<h1 class="text-lg font-bold text-white truncate">{title}</h1>
	</div>
	{#if actions}
		<div class="flex items-center gap-2">
			{@render actions()}
		</div>
	{/if}
</header>
