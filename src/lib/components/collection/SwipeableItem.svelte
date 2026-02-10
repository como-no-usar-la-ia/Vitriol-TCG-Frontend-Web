<script lang="ts">
	import { onMount } from 'svelte';
	import { Trash2 } from 'lucide-svelte';
	import { slide } from 'svelte/transition';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		onDelete: () => Promise<void>;
		deleteLabel?: string;
	}

	let { children, onDelete, deleteLabel = 'Eliminar' }: Props = $props();

	let element = $state<HTMLElement | undefined>();
	let translateX = $state(0);
	let isDragging = $state(false);
	let startX = $state(0);
	let currentX = $state(0);
	let showConfirm = $state(false);
	let deleting = $state(false);

	const SWIPE_THRESHOLD = 100; // px needed to show delete button
	const MAX_TRANSLATE = -80; // max px to translate

	function handleTouchStart(e: TouchEvent) {
		if (showConfirm) return;
		isDragging = true;
		startX = e.touches[0].clientX;
		currentX = startX;
	}

	function handleTouchMove(e: TouchEvent) {
		if (!isDragging || showConfirm) return;
		currentX = e.touches[0].clientX;
		const deltaX = currentX - startX;

		// Only allow left swipe
		if (deltaX < 0) {
			translateX = Math.max(deltaX, MAX_TRANSLATE);
		}
	}

	function handleTouchEnd() {
		if (!isDragging || showConfirm) return;
		isDragging = false;

		const deltaX = currentX - startX;

		if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
			// Show delete button
			translateX = MAX_TRANSLATE;
			showConfirm = true;
		} else {
			// Snap back
			translateX = 0;
		}
	}

	function handleMouseDown(e: MouseEvent) {
		if (showConfirm) return;
		isDragging = true;
		startX = e.clientX;
		currentX = startX;

		const handleMouseMove = (e: MouseEvent) => {
			if (!isDragging || showConfirm) return;
			currentX = e.clientX;
			const deltaX = currentX - startX;

			if (deltaX < 0) {
				translateX = Math.max(deltaX, MAX_TRANSLATE);
			}
		};

		const handleMouseUp = () => {
			if (!isDragging || showConfirm) return;
			isDragging = false;

			const deltaX = currentX - startX;

			if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
				translateX = MAX_TRANSLATE;
				showConfirm = true;
			} else {
				translateX = 0;
			}

			window.removeEventListener('mousemove', handleMouseMove);
			window.removeEventListener('mouseup', handleMouseUp);
		};

		window.addEventListener('mousemove', handleMouseMove);
		window.addEventListener('mouseup', handleMouseUp);
	}

	async function handleDelete() {
		deleting = true;
		try {
			await onDelete();
		} finally {
			deleting = false;
		}
	}

	function resetSwipe() {
		translateX = 0;
		showConfirm = false;
	}

	onMount(() => {
		// Add touch and mouse event listeners
		if (element) {
			element.addEventListener('touchstart', handleTouchStart, { passive: true });
			element.addEventListener('touchmove', handleTouchMove, { passive: true });
			element.addEventListener('touchend', handleTouchEnd);
			element.addEventListener('mousedown', handleMouseDown);
		}

		return () => {
			if (element) {
				element.removeEventListener('touchstart', handleTouchStart);
				element.removeEventListener('touchmove', handleTouchMove);
				element.removeEventListener('touchend', handleTouchEnd);
				element.removeEventListener('mousedown', handleMouseDown);
			}
		};
	});
</script>

<div class="relative overflow-hidden rounded-lg">
	<!-- Delete Action (revealed on swipe) -->
	<div
		class="absolute inset-y-0 right-0 z-0 flex items-center justify-end bg-red-600 transition-all"
		style="width: {Math.abs(translateX)}px; min-width: 80px;"
	>
		<button
			onclick={handleDelete}
			disabled={deleting}
			class="flex h-full items-center justify-center px-6 text-white disabled:opacity-50"
		>
			{#if deleting}
				<span class="text-sm">Eliminando...</span>
			{:else}
				<div class="flex flex-col items-center gap-1">
					<Trash2 size={20} />
					<span class="text-xs font-semibold">{deleteLabel}</span>
				</div>
			{/if}
		</button>
	</div>

	<!-- Content (swipeable) -->
	<div
		bind:this={element}
		class="relative z-10 transition-transform"
		style="transform: translateX({translateX}px);"
	>
		{@render children()}
	</div>

	<!-- Cancel swipe overlay (when delete is shown) -->
	{#if showConfirm && !deleting}
		<div
			role="button"
			tabindex="0"
			onclick={resetSwipe}
			onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') resetSwipe(); }}
			class="absolute inset-0 z-20"
			style="left: {80 + Math.abs(translateX)}px;"
		></div>
	{/if}
</div>
