<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { libraryStore, libraryLocations } from '$lib/stores/library';
	import { toasts } from '$lib/stores/ui';
	import LocationCard from '$lib/components/location/LocationCard.svelte';
	import LocationFormModal from '$lib/components/location/LocationFormModal.svelte';
	import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import { Plus, FolderOpen } from 'lucide-svelte';
	import type { Location, CreateLocationRequest, UpdateLocationRequest } from '$lib/api/types';

	let showCreateModal = $state(false);
	let showEditModal = $state(false);
	let showDeleteModal = $state(false);
	let selectedLocation = $state<Location | null>(null);
	let deleting = $state(false);
	let loading = $state(true);

	onMount(async () => {
		await loadLocations();
	});

	async function loadLocations() {
		loading = true;
		try {
			await libraryStore.fetchLocations();
		} catch (error: any) {
			toasts.error(error.error || 'Error al cargar contenedores');
		} finally {
			loading = false;
		}
	}

	async function handleCreate(data: CreateLocationRequest | UpdateLocationRequest) {
		try {
			await libraryStore.createLocation(data as CreateLocationRequest);
			showCreateModal = false;
			toasts.success('Contenedor creado');
		} catch (error: any) {
			toasts.error(error.error || 'Error al crear contenedor');
			throw error;
		}
	}

	async function handleEdit(data: UpdateLocationRequest) {
		if (!selectedLocation) return;
		try {
			await libraryStore.updateLocation(selectedLocation.id, data);
			showEditModal = false;
			selectedLocation = null;
			toasts.success('Contenedor actualizado');
		} catch (error: any) {
			toasts.error(error.error || 'Error al actualizar contenedor');
			throw error;
		}
	}

	function handleEditClick(location: Location) {
		selectedLocation = location;
		showEditModal = true;
	}

	function handleDeleteClick(location: Location) {
		selectedLocation = location;
		showDeleteModal = true;
	}

	async function handleDelete() {
		if (!selectedLocation) return;
		deleting = true;
		try {
			await libraryStore.deleteLocation(selectedLocation.id);
			showDeleteModal = false;
			selectedLocation = null;
			toasts.success('Contenedor eliminado');
		} catch (error: any) {
			toasts.error(error.error || 'Error al eliminar contenedor');
			deleting = false;
		}
	}

	function handleCardClick(location: Location) {
		goto(`/locations/${location.id}`);
	}
</script>

<div class="space-y-6 p-6">
	<!-- Header con botón de crear -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-white">Contenedores</h1>
			<p class="text-surface-400">Organiza tu colección en binders, cajas y más</p>
		</div>
		<button
			onclick={() => (showCreateModal = true)}
			class="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600"
		>
			<Plus size={20} />
			Nuevo Contenedor
		</button>
	</div>

	<!-- Loading -->
	{#if loading}
		<div class="flex justify-center py-12">
			<LoadingSpinner size={48} />
		</div>
	<!-- Empty -->
	{:else if $libraryLocations.length === 0}
		<EmptyState
			icon={FolderOpen}
			title="No hay contenedores"
			message="Crea tu primer contenedor para organizar tu colección"
			actionText="Crear Contenedor"
			onAction={() => (showCreateModal = true)}
		/>
	<!-- Lista de contenedores -->
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each $libraryLocations as location (location.id)}
				<LocationCard
					{location}
					onClick={() => handleCardClick(location)}
					onEdit={() => handleEditClick(location)}
					onDelete={() => handleDeleteClick(location)}
				/>
			{/each}
		</div>
	{/if}
</div>

<!-- Create Modal -->
<LocationFormModal
	bind:open={showCreateModal}
	mode="create"
	onSubmit={handleCreate}
	onCancel={() => (showCreateModal = false)}
/>

<!-- Edit Modal -->
{#if selectedLocation}
	<LocationFormModal
		bind:open={showEditModal}
		mode="edit"
		location={selectedLocation}
		onSubmit={handleEdit}
		onCancel={() => {
			showEditModal = false;
			selectedLocation = null;
		}}
	/>
{/if}

<!-- Delete Confirmation -->
<ConfirmModal
	bind:open={showDeleteModal}
	title="Eliminar Contenedor"
	message={
		selectedLocation
			? `¿Estás seguro de que quieres eliminar "${selectedLocation.name}"? Esta acción no se puede deshacer.`
			: ''
	}
	confirmText="Eliminar"
	cancelText="Cancelar"
	danger={true}
	loading={deleting}
	onConfirm={handleDelete}
	onCancel={() => {
		showDeleteModal = false;
		selectedLocation = null;
	}}
/>
