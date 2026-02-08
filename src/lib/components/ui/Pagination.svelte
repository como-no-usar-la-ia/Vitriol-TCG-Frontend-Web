<script lang="ts">
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';

	interface Props {
		currentPage: number;
		totalPages: number;
		onPageChange: (page: number) => void;
	}

	let { currentPage, totalPages, onPageChange }: Props = $props();

	let visiblePages = $derived.by(() => {
		const pages: (number | string)[] = [];
		const showEllipsis = totalPages > 7;

		if (!showEllipsis) {
			for (let i = 1; i <= totalPages; i++) {
				pages.push(i);
			}
		} else {
			if (currentPage <= 4) {
				for (let i = 1; i <= 5; i++) pages.push(i);
				pages.push('...');
				pages.push(totalPages);
			} else if (currentPage >= totalPages - 3) {
				pages.push(1);
				pages.push('...');
				for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
			} else {
				pages.push(1);
				pages.push('...');
				for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
				pages.push('...');
				pages.push(totalPages);
			}
		}

		return pages;
	});
</script>

{#if totalPages > 1}
	<nav class="flex items-center justify-center gap-2" aria-label="Paginación">
		<!-- Previous -->
		<button
			onclick={() => onPageChange(currentPage - 1)}
			disabled={currentPage === 1}
			class="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-600 bg-surface-800 text-surface-300 hover:bg-surface-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
			aria-label="Página anterior"
		>
			<ChevronLeft size={20} />
		</button>

		<!-- Page numbers -->
		{#each visiblePages as page}
			{#if page === '...'}
				<span class="flex h-10 w-10 items-center justify-center text-surface-500">...</span>
			{:else}
				<button
					onclick={() => onPageChange(page as number)}
					class="flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-semibold transition-colors {currentPage ===
					page
						? 'border-primary-500 bg-primary-500 text-white'
						: 'border-surface-600 bg-surface-800 text-surface-300 hover:bg-surface-700 hover:text-white'}"
					aria-label="Página {page}"
					aria-current={currentPage === page ? 'page' : undefined}
				>
					{page}
				</button>
			{/if}
		{/each}

		<!-- Next -->
		<button
			onclick={() => onPageChange(currentPage + 1)}
			disabled={currentPage === totalPages}
			class="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-600 bg-surface-800 text-surface-300 hover:bg-surface-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
			aria-label="Página siguiente"
		>
			<ChevronRight size={20} />
		</button>
	</nav>
{/if}
