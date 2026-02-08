<script lang="ts">
	import { Search, X } from 'lucide-svelte';

	interface Props {
		value?: string;
		placeholder?: string;
		onSearch: (query: string) => void;
		onClear?: () => void;
	}

	let { value = $bindable(''), placeholder = 'Buscar...', onSearch, onClear }: Props = $props();

	let timeout: ReturnType<typeof setTimeout>;

	function handleInput(e: Event) {
		const target = e.target as HTMLInputElement;
		value = target.value;

		// Debounce search
		clearTimeout(timeout);
		timeout = setTimeout(() => {
			onSearch(value);
		}, 300);
	}

	function handleClear() {
		value = '';
		onSearch('');
		if (onClear) onClear();
	}
</script>

<div class="relative">
	<div class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">
		<Search size={20} />
	</div>

	<input
		type="search"
		{value}
		{placeholder}
		oninput={handleInput}
		class="w-full rounded-lg border border-surface-600 bg-surface-800 py-2 pl-10 pr-10 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
	/>

	{#if value}
		<button
			onclick={handleClear}
			class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
			aria-label="Limpiar búsqueda"
		>
			<X size={20} />
		</button>
	{/if}
</div>
