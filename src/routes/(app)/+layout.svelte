<script lang="ts">
	import TopBar from '$lib/components/layout/TopBar.svelte';
	import BottomNav from '$lib/components/layout/BottomNav.svelte';
	import Drawer from '$lib/components/layout/Drawer.svelte';
	import { page } from '$app/stores';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();

	const titles: Record<string, string> = {
		'/': 'Inicio',
		'/collection': 'Materia Prima',
		'/decks': 'El Crisol',
		'/search': 'El Ojo de Vitriol',
		'/locations': 'Los Matraces',
		'/profile': 'Perfil'
	};

	let title = $derived(titles[$page.url.pathname] || 'Vitriol TCG');
	let drawerOpen = $state(false);

	// Touch handling for edge swipe to open drawer
	let mainRef: HTMLElement | undefined = $state();
	let touchStartX = 0;
	let touchStartY = 0;
	let isEdgeSwipe = false;
	const EDGE_THRESHOLD = 30; // pixels from left edge

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.touches[0].clientX;
		touchStartY = e.touches[0].clientY;

		// Check if touch started near left edge
		isEdgeSwipe = touchStartX < EDGE_THRESHOLD;
	}

	function handleTouchMove(e: TouchEvent) {
		if (!isEdgeSwipe) return;

		const deltaX = e.touches[0].clientX - touchStartX;
		const deltaY = e.touches[0].clientY - touchStartY;

		// Only open drawer if swiping right more than up/down
		if (deltaX > 50 && Math.abs(deltaY) < Math.abs(deltaX)) {
			drawerOpen = true;
			isEdgeSwipe = false;
		}
	}

	function handleTouchEnd() {
		isEdgeSwipe = false;
	}
</script>

<div
	class="flex min-h-screen flex-col bg-surface-950"
	ontouchstart={handleTouchStart}
	ontouchmove={handleTouchMove}
	ontouchend={handleTouchEnd}
>
	<TopBar {title} onMenuClick={() => drawerOpen = true} />
	<main bind:this={mainRef} class="flex-1 pt-14 pb-16">
		{@render children()}
	</main>
	<BottomNav />
</div>

<Drawer open={drawerOpen} onClose={() => drawerOpen = false} />
