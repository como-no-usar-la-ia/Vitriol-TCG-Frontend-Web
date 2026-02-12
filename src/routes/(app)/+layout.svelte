<script lang="ts">
	import TopBar from '$lib/components/layout/TopBar.svelte';
	import BottomNav from '$lib/components/layout/BottomNav.svelte';
	import { page } from '$app/stores';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();

	const titles: Record<string, string> = {
		'/': 'Inicio',
		'/collection': 'Coleccion',
		'/decks': 'Mazos',
		'/search': 'Buscar',
		'/locations': 'Ubicaciones',
		'/profile': 'Perfil'
	};

	let title = $derived(titles[$page.url.pathname] || 'MTCG');
</script>

<div class="flex min-h-screen flex-col bg-surface-950">
	<TopBar {title} />
	<main class="flex-1 pt-14 pb-16">
		{@render children()}
	</main>
	<BottomNav />
</div>
