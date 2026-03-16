<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import {
		House,
		Library,
		Layers,
		MapPin,
		Search,
		Settings,
		X
	} from 'lucide-svelte';

	interface Props {
		open: boolean;
		onClose: () => void;
	}

	let { open, onClose }: Props = $props();

	// Drawer menu items
	const menuItems = [
		{ href: '/', label: 'Inicio', icon: House },
		{ href: '/collection', label: 'Materia Prima', icon: Library },
		{ href: '/decks', label: 'El Crisol', icon: Layers },
		{ href: '/locations', label: 'Los Matraces', icon: MapPin },
		{ href: '/search', label: 'El Ojo de Vitriol', icon: Search },
	];

	const secondaryItems = [
		{ href: '/profile', label: 'Perfil', icon: Settings },
	];

	// Touch handling for swipe-to-close
	let drawerRef: HTMLElement | undefined = $state();
	let touchStartX = 0;
	let touchCurrentX = 0;
	let isDragging = false;

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.touches[0].clientX;
		touchCurrentX = touchStartX;
		isDragging = true;
	}

	function handleTouchMove(e: TouchEvent) {
		if (!isDragging) return;
		touchCurrentX = e.touches[0].clientX;
		const diff = touchCurrentX - touchStartX;

		// Only allow swiping left to close
		if (diff < 0 && drawerRef) {
			drawerRef.style.transform = `translateX(${diff}px)`;
		}
	}

	function handleTouchEnd() {
		if (!isDragging) return;
		isDragging = false;

		const diff = touchCurrentX - touchStartX;
		if (drawerRef) {
			drawerRef.style.transform = '';
		}

		// Close if swiped more than 100px to the left
		if (diff < -100) {
			onClose();
		}
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			onClose();
		}
	}

	function navigateTo(href: string) {
		onClose();
		goto(href);
	}

	function isActive(href: string, pathname: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}

	// Handle swipe from edge to open (registered on parent)
	export function handleEdgeSwipe(deltaX: number) {
		if (deltaX > 50 && !open) {
			// Triggered from parent when swipe from left edge detected
		}
	}

	// Lock body scroll when drawer is open
	$effect(() => {
		if (open) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = '';
		}
	});
</script>

<!-- Backdrop -->
{#if open}
	<div
		class="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300"
		class:opacity-0={!open}
		class:opacity-100={open}
		onclick={handleBackdropClick}
		onkeydown={(e) => e.key === 'Escape' && onClose()}
		role="button"
		tabindex={0}
		aria-label="Cerrar menu"
	></div>
{/if}

<!-- Drawer Panel -->
<aside
	bind:this={drawerRef}
	class="fixed top-0 left-0 z-50 h-full w-72 bg-surface-900 shadow-xl transform transition-transform duration-300 ease-out flex flex-col"
	style="padding-top: env(safe-area-inset-top, 0px);"
	class:translate-x-0={open}
	class:-translate-x-full={!open}
	ontouchstart={handleTouchStart}
	ontouchmove={handleTouchMove}
	ontouchend={handleTouchEnd}
>
	<!-- Header -->
	<div class="flex items-center justify-between p-4 border-b border-surface-700">
		<h2 class="text-lg font-bold text-white">Vitriol TCG</h2>
		<button
			onclick={onClose}
			class="p-2 rounded-lg text-surface-400 hover:bg-surface-800 hover:text-white transition-colors"
			aria-label="Cerrar"
		>
			<X size={20} />
		</button>
	</div>

	<!-- Main Navigation -->
	<nav class="flex-1 overflow-y-auto py-4">
		<ul class="space-y-1 px-2">
			{#each menuItems as item}
				{@const active = isActive(item.href, $page.url.pathname)}
				<li>
					<button
						onclick={() => navigateTo(item.href)}
						class="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {active
							? 'bg-primary-500/20 text-primary-400'
							: 'text-surface-300 hover:bg-surface-800 hover:text-white'}"
					>
						<item.icon size={20} />
						<span class="font-medium">{item.label}</span>
					</button>
				</li>
			{/each}
		</ul>

		<!-- Divider -->
		<div class="my-4 mx-4 border-t border-surface-700"></div>

		<!-- Secondary Navigation -->
		<ul class="space-y-1 px-2">
			{#each secondaryItems as item}
				{@const active = isActive(item.href, $page.url.pathname)}
				<li>
					<button
						onclick={() => navigateTo(item.href)}
						class="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors {active
							? 'bg-primary-500/20 text-primary-400'
							: 'text-surface-300 hover:bg-surface-800 hover:text-white'}"
					>
						<item.icon size={20} />
						<span class="font-medium">{item.label}</span>
					</button>
				</li>
			{/each}
		</ul>
	</nav>

	<!-- Footer -->
	<div class="p-4 border-t border-surface-700 text-xs text-surface-500">
		<p>Vitriol TCG v0.8.0</p>
	</div>
</aside>
