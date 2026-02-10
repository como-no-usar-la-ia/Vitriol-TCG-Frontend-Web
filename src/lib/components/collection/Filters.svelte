<script lang="ts">
	import type { LibraryItemFilters, Location } from '$lib/api/types';
	import { X } from 'lucide-svelte';

	interface Props {
		filters: LibraryItemFilters;
		locations: Location[];
		onFilterChange: (filters: LibraryItemFilters) => void;
		onClear: () => void;
	}

	let { filters, locations, onFilterChange, onClear }: Props = $props();

	// Local state synced with filters prop
	// For is_foil checkbox: we use a local boolean state, but only send true/undefined to filters
	let condition = $state(filters.condition);
	let isFoilChecked = $state(filters.is_foil === true);
	let location_id = $state(filters.location_id);

	// Sync local state when filters prop changes
	$effect(() => {
		condition = filters.condition;
		isFoilChecked = filters.is_foil === true;
		location_id = filters.location_id;
	});

	let hasFilters = $derived(
		condition !== undefined || filters.is_foil === true || location_id !== undefined
	);

	function handleChange() {
		// Only send is_foil if checkbox is checked, otherwise undefined (no filter)
		onFilterChange({
			condition,
			is_foil: isFoilChecked ? true : undefined,
			location_id
		});
	}
</script>

<div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
	<div class="mb-3 flex items-center justify-between">
		<h3 class="font-semibold text-white">Filtros</h3>
		{#if hasFilters}
			<button
				onclick={onClear}
				class="flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300"
			>
				<X size={16} />
				Limpiar
			</button>
		{/if}
	</div>

	<div class="space-y-3">
		<!-- Condition -->
		<div>
			<label for="filter-condition" class="mb-1 block text-sm text-surface-300">Condición</label>
			<select
				id="filter-condition"
				bind:value={condition}
				onchange={handleChange}
				class="w-full rounded-lg border border-surface-600 bg-surface-700 px-3 py-2 text-sm text-white"
			>
				<option value={undefined}>Todas</option>
				<option value="near_mint">Near Mint</option>
				<option value="lightly_played">Lightly Played</option>
				<option value="moderately_played">Moderately Played</option>
				<option value="heavily_played">Heavily Played</option>
				<option value="damaged">Damaged</option>
			</select>
		</div>

		<!-- Foil -->
		<div class="flex items-center gap-2">
			<input
				type="checkbox"
				id="filter-foil"
				bind:checked={isFoilChecked}
				onchange={handleChange}
				class="h-4 w-4 rounded border-surface-600"
			/>
			<label for="filter-foil" class="text-sm text-surface-300">Solo foils</label>
		</div>

		<!-- Location -->
		<div>
			<label for="filter-location" class="mb-1 block text-sm text-surface-300">Ubicación</label>
			<select
				id="filter-location"
				bind:value={location_id}
				onchange={handleChange}
				class="w-full rounded-lg border border-surface-600 bg-surface-700 px-3 py-2 text-sm text-white"
			>
				<option value={undefined}>Todas</option>
				{#each locations as loc}
					<option value={loc.id}>{loc.name}</option>
				{/each}
			</select>
		</div>
	</div>
</div>
