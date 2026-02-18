<script lang="ts">
	import type { SearchScope } from '$lib/stores/search';

	interface Props {
		value: SearchScope;
		onChange: (scope: SearchScope) => void;
	}

	let { value, onChange }: Props = $props();
</script>

<div class="flex rounded-lg border border-surface-600 bg-surface-800 p-1">
	<button
		onclick={() => onChange('collection')}
		class="flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors {value === 'collection'
			? 'bg-primary-500 text-white'
			: 'text-surface-400 hover:text-white'}"
	>
		Mi Colección
	</button>
	<button
		onclick={() => onChange('catalog')}
		class="flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors {value === 'catalog'
			? 'bg-primary-500 text-white'
			: 'text-surface-400 hover:text-white'}"
	>
		Catálogo
	</button>
</div>
