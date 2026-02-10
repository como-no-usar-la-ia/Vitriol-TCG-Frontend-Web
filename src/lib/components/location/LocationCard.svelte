<script lang="ts">
	import type { Location } from '$lib/api/types';
	import { Folder, Package, Ticket, RectangleHorizontal, FolderOpen, MoreVertical, Edit, Trash2 } from 'lucide-svelte';

	interface Props {
		location: Location;
		onClick?: () => void;
		onEdit?: () => void;
		onDelete?: () => void;
	}

	let { location, onClick, onEdit, onDelete }: Props = $props();
	let showMenu = $state(false);

	// Iconos según tipo de ubicación
	const locationIcons: Record<string, typeof Folder> = {
		binder: Folder,
		box: Package,
		sleeve: Ticket,
		deck: RectangleHorizontal,
		other: FolderOpen
	};

	// Usar $derived para valores que dependen de props reactivos
	const icon = $derived(locationIcons[location.location_type] || locationIcons.other);

	function formatDate(iso: string): string {
		return new Date(iso).toLocaleDateString('es-ES', {
			year: 'numeric',
			month: '__REDACTADO_INTERNAL_API_SECRET__',
			day: 'numeric'
		});
	}
</script>

<button
	onclick={onClick}
	class="w-full rounded-lg border border-surface-600 bg-surface-800 p-4 text-left transition-colors hover:bg-surface-700"
>
	<!-- Header con icono y nombre -->
	<div class="mb-2 flex items-start gap-3">
		<div class="flex shrink-0 items-center justify-center rounded-lg bg-surface-700 p-2">
			<icon size={20} class="text-primary-400" />
		</div>
		<div class="min-w-0 flex-1">
			<h3 class="truncate font-semibold text-white">{location.name}</h3>
			<p class="text-sm capitalize text-surface-400">{location.location_type}</p>
		</div>
	</div>

	<!-- Descripción -->
	{#if location.description}
		<p class="mb-3 line-clamp-2 text-sm text-surface-300">{location.description}</p>
	{/if}

	<!-- Info -->
	<div class="flex items-center justify-between text-sm">
		<span class="text-surface-400">
			{location.item_count === 1 ? '1 item' : `${location.item_count} items`}
		</span>
		<div class="flex items-center gap-3">
			<span class="text-xs text-surface-500">{formatDate(location.created_at)}</span>
			{#if onEdit || onDelete}
				<div class="relative">
					<button
						onclick={(e) => {
							e.stopPropagation();
							showMenu = !showMenu;
						}}
						class="text-surface-400 hover:text-surface-200"
						aria-label="Más opciones"
					>
						<MoreVertical size={16} />
					</button>
					{#if showMenu}
						<div
							class="absolute right-0 top-full z-10 mt-1 w-32 rounded-lg border border-surface-600 bg-surface-800 py-1 shadow-lg"
							onclick={(e) => e.stopPropagation()}
						>
							{#if onEdit}
								<button
									onclick={() => {
										showMenu = false;
										onEdit();
									}}
									class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-surface-300 hover:bg-surface-700"
								>
									<Edit size={14} />
									Editar
								</button>
							{/if}
							{#if onDelete}
								<button
									onclick={() => {
										showMenu = false;
										onDelete();
									}}
									class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-400 hover:bg-surface-700"
								>
									<Trash2 size={14} />
									Eliminar
								</button>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</button>
