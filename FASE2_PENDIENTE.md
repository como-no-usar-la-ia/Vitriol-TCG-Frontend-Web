# Fase 2: Colección - Tareas Pendientes

## 📊 Estado Actual (2026-02-08)

### ✅ Completado

1. **Types y Request/Response schemas** (`src/lib/api/types.ts`)
   - ✅ `LibraryItem` interface
   - ✅ `AddLibraryItemRequest`
   - ✅ `UpdateLibraryItemRequest`
   - ✅ `LibraryItemListResponse`
   - ✅ `LibraryItemFilters`
   - ✅ `LibraryStats`
   - ✅ `Location` interfaces

2. **Library Store** (`src/lib/stores/library.ts`)
   - ✅ Estado completo (items, filters, pagination, stats, locations)
   - ✅ Acciones: `fetchItems()`, `fetchStats()`, `fetchLocations()`
   - ✅ CRUD: `getItem()`, `addItem()`, `updateItem()`, `deleteItem()`
   - ✅ Derived stores para facilitar uso en componentes

3. **Componentes UI Base** (`src/lib/components/ui/`)
   - ✅ `ConfirmModal.svelte` - Modal de confirmación genérico
   - ✅ `Pagination.svelte` - Paginación con ellipsis
   - ✅ `EmptyState.svelte` - Estado vacío con icono y CTA
   - ✅ `SearchBar.svelte` - Búsqueda con debounce y clear

### 🚧 Pendiente

4. **Componentes de Colección** (`src/lib/components/collection/`)
   - ⬜ `ItemCard.svelte` - Card de item para listado
   - ⬜ `ItemFormModal.svelte` - Modal para agregar/editar item
   - ⬜ `CollectionStats.svelte` - Cards con estadísticas
   - ⬜ `Filters.svelte` - Panel de filtros

5. **Página de Colección Principal** (`src/routes/(app)/collection/+page.svelte`)
   - ⬜ Vista principal con listado
   - ⬜ Integración de búsqueda, filtros, stats
   - ⬜ Paginación
   - ⬜ Botón "Agregar Item"

6. **Página de Detalle de Item** (`src/routes/(app)/collection/[id]/+page.svelte`)
   - ⬜ Vista detallada de un item
   - ⬜ Botones editar/eliminar
   - ⬜ Navegación de vuelta a listado

7. **Testing**
   - ⬜ Probar CRUD completo en browser
   - ⬜ Probar filtros y búsqueda
   - ⬜ Probar paginación
   - ⬜ Probar en Android

---

## 📝 Tareas Detalladas

### Tarea 1: ItemCard.svelte

**Ubicación:** `src/lib/components/collection/ItemCard.svelte`

**Props:**
```typescript
interface Props {
  item: LibraryItem;
  onClick?: () => void;
}
```

**Diseño:**
```
┌─────────────────────────────┐
│ [card_name]          [foil] │
│ Quantity: X                 │
│ Condition: near_mint        │
│ Location: Binder 1          │
│ Language: en                │
│ ───────────────────────────│
│ Created: 2026-02-08         │
└─────────────────────────────┘
```

**Features:**
- Card clickeable (llama `onClick`)
- Badge de foil si `is_foil === true`
- Mostrar ubicación si existe (`location_name`)
- Colores: bg-surface-800, hover:bg-surface-700
- Responsive: full width en mobile

**Ejemplo:**
```svelte
<script lang="ts">
  import type { LibraryItem } from '$lib/api/types';
  import { Sparkles, MapPin } from 'lucide-svelte';

  interface Props {
    item: LibraryItem;
    onClick?: () => void;
  }

  let { item, onClick }: Props = $props();

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-ES');
  }
</script>

<button
  onclick={onClick}
  class="w-full rounded-lg border border-surface-600 bg-surface-800 p-4 text-left transition-colors hover:bg-surface-700"
>
  <!-- Header con nombre y foil -->
  <div class="mb-2 flex items-start justify-between gap-2">
    <h3 class="flex-1 font-semibold text-white">{item.card_name}</h3>
    {#if item.is_foil}
      <span class="flex items-center gap-1 rounded bg-yellow-500/20 px-2 py-0.5 text-xs text-yellow-400">
        <Sparkles size={12} />
        Foil
      </span>
    {/if}
  </div>

  <!-- Info -->
  <div class="space-y-1 text-sm text-surface-300">
    <p>Cantidad: <span class="font-semibold text-white">{item.quantity}</span></p>
    {#if item.condition}
      <p>Condición: <span class="capitalize">{item.condition.replace('_', ' ')}</span></p>
    {/if}
    {#if item.location_name}
      <p class="flex items-center gap-1">
        <MapPin size={14} />
        {item.location_name}
      </p>
    {/if}
    {#if item.language}
      <p>Idioma: <span class="uppercase">{item.language}</span></p>
    {/if}
  </div>

  <!-- Footer -->
  <div class="mt-3 border-t border-surface-700 pt-2 text-xs text-surface-500">
    Agregado: {formatDate(item.created_at)}
  </div>
</button>
```

---

### Tarea 2: ItemFormModal.svelte

**Ubicación:** `src/lib/components/collection/ItemFormModal.svelte`

**Props:**
```typescript
interface Props {
  open: boolean;
  mode: 'add' | 'edit';
  item?: LibraryItem | null; // Solo en modo edit
  locations: Location[];
  onSubmit: (data: AddLibraryItemRequest | UpdateLibraryItemRequest) => Promise<void>;
  onCancel: () => void;
}
```

**Form Fields:**

**Modo ADD:**
- `catalog_card_id` (string, required) - Input text
- `quantity` (number, required, min 1, max 1000) - Input number
- `condition` (string, select) - Options: near_mint, lightly_played, moderately_played, heavily_played, damaged
- `language` (string, input) - Default "en"
- `is_foil` (boolean, checkbox) - Default false
- `location_id` (string, select) - Dropdown con locations + "Sin ubicación"

**Modo EDIT:**
- Solo campos editables (no `catalog_card_id`)
- Pre-rellenar con valores actuales del item

**Validaciones:**
- `catalog_card_id`: __REDACTADO_AUTH__, min 1 char
- `quantity`: __REDACTADO_AUTH__, entre 1 y 1000
- Mostrar errores bajo cada campo

**Comportamiento:**
- Modal centrado con backdrop oscuro
- Botón "Guardar" disabled mientras carga
- Cerrar con X o backdrop click
- Limpiar form al cerrar

**Ejemplo esqueleto:**
```svelte
<script lang="ts">
  import { X } from 'lucide-svelte';
  import type { LibraryItem, Location, AddLibraryItemRequest, UpdateLibraryItemRequest } from '$lib/api/types';

  interface Props {
    open: boolean;
    mode: 'add' | 'edit';
    item?: LibraryItem | null;
    locations: Location[];
    onSubmit: (data: any) => Promise<void>;
    onCancel: () => void;
  }

  let { open = $bindable(false), mode, item, locations, onSubmit, onCancel }: Props = $props();

  // Form state
  let catalogCardId = $state('');
  let quantity = $state(1);
  let condition = $state('near_mint');
  let language = $state('en');
  let isFoil = $state(false);
  let locationId = $state<string | null>(null);
  let loading = $state(false);
  let errors = $state<Record<string, string>>({});

  // Rellenar form en modo edit
  $effect(() => {
    if (mode === 'edit' && item) {
      quantity = item.quantity;
      condition = item.condition || 'near_mint';
      language = item.language || 'en';
      isFoil = item.is_foil;
      locationId = item.location_id;
    }
  });

  async function handleSubmit() {
    // Validar
    // Llamar onSubmit
    // Manejar errores
  }
</script>

{#if open}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div class="w-full max-w-md rounded-xl bg-surface-900 p-6 shadow-xl max-h-[90vh] overflow-y-auto">
      <!-- Header -->
      <div class="mb-4 flex items-start justify-between">
        <h2 class="text-xl font-bold text-white">
          {mode === 'add' ? 'Agregar Item' : 'Editar Item'}
        </h2>
        <button onclick={onCancel} class="text-surface-400 hover:text-surface-200">
          <X size={20} />
        </button>
      </div>

      <!-- Form -->
      <form onsubmit|preventDefault={handleSubmit} class="space-y-4">
        <!-- catalog_card_id (solo en ADD) -->
        {#if mode === 'add'}
          <div>
            <label class="mb-1 block text-sm text-surface-300">
              Catalog Card ID <span class="text-red-400">*</span>
            </label>
            <input
              type="text"
              bind:value={catalogCardId}
              required
              class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white"
              placeholder="ej: 7f0baa3a-..."
            />
            {#if errors.catalogCardId}
              <p class="mt-1 text-xs text-red-400">{errors.catalogCardId}</p>
            {/if}
          </div>
        {/if}

        <!-- quantity -->
        <div>
          <label class="mb-1 block text-sm text-surface-300">
            Cantidad <span class="text-red-400">*</span>
          </label>
          <input
            type="number"
            bind:value={quantity}
            required
            min="1"
            max="1000"
            class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white"
          />
        </div>

        <!-- condition -->
        <div>
          <label class="mb-1 block text-sm text-surface-300">Condición</label>
          <select
            bind:value={condition}
            class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white"
          >
            <option value="near_mint">Near Mint</option>
            <option value="lightly_played">Lightly Played</option>
            <option value="moderately_played">Moderately Played</option>
            <option value="heavily_played">Heavily Played</option>
            <option value="damaged">Damaged</option>
          </select>
        </div>

        <!-- language -->
        <div>
          <label class="mb-1 block text-sm text-surface-300">Idioma</label>
          <input
            type="text"
            bind:value={language}
            maxlength="10"
            class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white"
            placeholder="en"
          />
        </div>

        <!-- is_foil -->
        <div class="flex items-center gap-2">
          <input
            type="checkbox"
            id="is-foil"
            bind:checked={isFoil}
            class="h-4 w-4 rounded border-surface-600 bg-surface-800"
          />
          <label for="is-foil" class="text-sm text-surface-300">Es foil</label>
        </div>

        <!-- location_id -->
        <div>
          <label class="mb-1 block text-sm text-surface-300">Ubicación</label>
          <select
            bind:value={locationId}
            class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 text-white"
          >
            <option value={null}>Sin ubicación</option>
            {#each locations as loc}
              <option value={loc.id}>{loc.name}</option>
            {/each}
          </select>
        </div>

        <!-- Actions -->
        <div class="flex gap-3 pt-2">
          <button
            type="button"
            onclick={onCancel}
            disabled={loading}
            class="flex-1 rounded-lg border border-surface-600 bg-surface-800 px-4 py-2 font-semibold text-white hover:bg-surface-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            class="flex-1 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
```

---

### Tarea 3: CollectionStats.svelte

**Ubicación:** `src/lib/components/collection/CollectionStats.svelte`

**Props:**
```typescript
interface Props {
  stats: LibraryStats | null;
  loading?: boolean;
}
```

**Diseño:**
3 cards horizontales con:
- Total Items
- Total Cards (únicas)
- Foils

Cada card con:
- Icono
- Número grande
- Label

**Ejemplo:**
```svelte
<script lang="ts">
  import type { LibraryStats } from '$lib/api/types';
  import { Package, Layers, Sparkles } from 'lucide-svelte';

  interface Props {
    stats: LibraryStats | null;
    loading?: boolean;
  }

  let { stats, loading = false }: Props = $props();
</script>

<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
  <!-- Total Items -->
  <div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
    <div class="flex items-center gap-3">
      <div class="rounded-lg bg-primary-500/20 p-2 text-primary-400">
        <Package size={24} />
      </div>
      <div>
        {#if loading}
          <div class="h-8 w-16 animate-pulse rounded bg-surface-700"></div>
        {:else}
          <p class="text-2xl font-bold text-white">{stats?.total_items ?? 0}</p>
        {/if}
        <p class="text-sm text-surface-400">Total Items</p>
      </div>
    </div>
  </div>

  <!-- Total Cards -->
  <div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
    <div class="flex items-center gap-3">
      <div class="rounded-lg bg-blue-500/20 p-2 text-blue-400">
        <Layers size={24} />
      </div>
      <div>
        {#if loading}
          <div class="h-8 w-16 animate-pulse rounded bg-surface-700"></div>
        {:else}
          <p class="text-2xl font-bold text-white">{stats?.total_cards ?? 0}</p>
        {/if}
        <p class="text-sm text-surface-400">Cartas Únicas</p>
      </div>
    </div>
  </div>

  <!-- Foils -->
  <div class="rounded-lg border border-surface-600 bg-surface-800 p-4">
    <div class="flex items-center gap-3">
      <div class="rounded-lg bg-yellow-500/20 p-2 text-yellow-400">
        <Sparkles size={24} />
      </div>
      <div>
        {#if loading}
          <div class="h-8 w-16 animate-pulse rounded bg-surface-700"></div>
        {:else}
          <p class="text-2xl font-bold text-white">{stats?.foil_items ?? 0}</p>
        {/if}
        <p class="text-sm text-surface-400">Foils</p>
      </div>
    </div>
  </div>
</div>
```

---

### Tarea 4: Filters.svelte

**Ubicación:** `src/lib/components/collection/Filters.svelte`

**Props:**
```typescript
interface Props {
  filters: LibraryItemFilters;
  locations: Location[];
  onFilterChange: (filters: LibraryItemFilters) => void;
  onClear: () => void;
}
```

**Filtros disponibles:**
- Condition (select)
- Is Foil (checkbox/toggle)
- Location (select)

**Botón "Limpiar Filtros"** (solo visible si hay filtros activos)

**Ejemplo:**
```svelte
<script lang="ts">
  import type { LibraryItemFilters, Location } from '$lib/api/types';
  import { X } from 'lucide-svelte';

  interface Props {
    filters: LibraryItemFilters;
    locations: Location[];
    onFilterChange: (filters: LibraryItemFilters) => void;
    onClear: () => void;
  }

  let { filters = $bindable({}), locations, onFilterChange, onClear }: Props = $props();

  let hasFilters = $derived(
    filters.condition !== undefined ||
    filters.is_foil !== undefined ||
    filters.location_id !== undefined
  );

  function handleChange() {
    onFilterChange(filters);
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
      <label class="mb-1 block text-sm text-surface-300">Condición</label>
      <select
        bind:value={filters.condition}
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
        bind:checked={filters.is_foil}
        onchange={handleChange}
        class="h-4 w-4 rounded border-surface-600"
      />
      <label for="filter-foil" class="text-sm text-surface-300">Solo foils</label>
    </div>

    <!-- Location -->
    <div>
      <label class="mb-1 block text-sm text-surface-300">Ubicación</label>
      <select
        bind:value={filters.location_id}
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
```

---

### Tarea 5: Página de Colección Principal

**Ubicación:** `src/routes/(app)/collection/+page.svelte`

**Estructura:**
```
┌──────────────────────────────┐
│ [CollectionStats]            │
├──────────────────────────────┤
│ [SearchBar] [Botón Agregar]  │
├──────────────────────────────┤
│ [Filters]                    │
├──────────────────────────────┤
│ [ItemCard]                   │
│ [ItemCard]                   │
│ [ItemCard]                   │
│ ... o [EmptyState]           │
├──────────────────────────────┤
│ [Pagination]                 │
└──────────────────────────────┘
```

**Comportamiento:**
- Al montar: `fetchItems()`, `fetchStats()`, `fetchLocations()`
- Search → actualiza `filters.search` → `fetchItems(1, filters)`
- Filtros → `fetchItems(1, filters)`
- Pagination → `fetchItems(page, filters)`
- Click en ItemCard → navegar a `/collection/{item.id}`
- Click en "Agregar" → abrir `ItemFormModal` en modo `add`

**Ejemplo esqueleto:**
```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { libraryStore, libraryItems, libraryTotal, libraryPage, libraryTotalPages, libraryStats, libraryLocations, libraryLoading } from '$lib/stores/library';
  import { toasts } from '$lib/stores/ui';
  import ItemCard from '$lib/components/collection/ItemCard.svelte';
  import ItemFormModal from '$lib/components/collection/ItemFormModal.svelte';
  import CollectionStats from '$lib/components/collection/CollectionStats.svelte';
  import Filters from '$lib/components/collection/Filters.svelte';
  import SearchBar from '$lib/components/ui/SearchBar.svelte';
  import EmptyState from '$lib/components/ui/EmptyState.svelte';
  import Pagination from '$lib/components/ui/Pagination.svelte';
  import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
  import { Plus, Package } from 'lucide-svelte';
  import type { AddLibraryItemRequest, LibraryItemFilters } from '$lib/api/types';

  let showAddModal = $state(false);
  let filters = $state<LibraryItemFilters>({});

  onMount(() => {
    libraryStore.fetchItems();
    libraryStore.fetchStats();
    libraryStore.fetchLocations();
  });

  function handleSearch(query: string) {
    filters = { ...filters, search: query || undefined };
    libraryStore.fetchItems(1, filters);
  }

  function handleFilterChange(newFilters: LibraryItemFilters) {
    filters = newFilters;
    libraryStore.fetchItems(1, filters);
  }

  function handleClearFilters() {
    filters = {};
    libraryStore.fetchItems(1, filters);
  }

  async function handleAddItem(data: AddLibraryItemRequest) {
    try {
      await libraryStore.addItem(data);
      showAddModal = false;
      toasts.success('Item agregado correctamente');
    } catch (error: any) {
      toasts.error(error.error || 'Error al agregar item');
      throw error;
    }
  }

  function handleItemClick(id: string) {
    goto(`/collection/${id}`);
  }
</script>

<div class="space-y-6 p-6">
  <!-- Stats -->
  <CollectionStats stats={$libraryStats} />

  <!-- Search + Add Button -->
  <div class="flex gap-3">
    <div class="flex-1">
      <SearchBar value={filters.search} onSearch={handleSearch} />
    </div>
    <button
      onclick={() => (showAddModal = true)}
      class="flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white hover:bg-primary-600"
    >
      <Plus size={20} />
      Agregar
    </button>
  </div>

  <!-- Filters -->
  <Filters
    {filters}
    locations={$libraryLocations}
    onFilterChange={handleFilterChange}
    onClear={handleClearFilters}
  />

  <!-- Loading -->
  {#if $libraryLoading}
    <div class="flex justify-center py-12">
      <LoadingSpinner size={48} />
    </div>
  <!-- Empty -->
  {:else if $libraryItems.length === 0}
    <EmptyState
      icon={Package}
      title="No hay items"
      message={filters.search ? 'No se encontraron items con esos criterios' : 'Agrega tu primera carta a la colección'}
      actionText={filters.search ? undefined : 'Agregar Item'}
      onAction={filters.search ? undefined : () => (showAddModal = true)}
    />
  <!-- List -->
  {:else}
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each $libraryItems as item (item.id)}
        <ItemCard {item} onClick={() => handleItemClick(item.id)} />
      {/each}
    </div>

    <!-- Pagination -->
    <Pagination
      currentPage={$libraryPage}
      totalPages={$libraryTotalPages}
      onPageChange={(page) => libraryStore.fetchItems(page, filters)}
    />
  {/if}
</div>

<!-- Add Modal -->
<ItemFormModal
  bind:open={showAddModal}
  mode="add"
  locations={$libraryLocations}
  onSubmit={handleAddItem}
  onCancel={() => (showAddModal = false)}
/>
```

---

### Tarea 6: Página de Detalle de Item

**Ubicación:** `src/routes/(app)/collection/[id]/+page.svelte`

**Estructura:**
```
┌──────────────────────────────┐
│ [← Volver]                   │
├──────────────────────────────┤
│ Card Name (Grande)           │
│ [Foil Badge]                 │
├──────────────────────────────┤
│ Información:                 │
│ • Quantity: X                │
│ • Condition: near_mint       │
│ • Language: en               │
│ • Location: Binder 1         │
│ • Catalog ID: __REDACTADO_TOKEN__...      │
│ • Created: 2026-02-08        │
│ • Updated: 2026-02-08        │
├──────────────────────────────┤
│ [Editar] [Eliminar]          │
└──────────────────────────────┘
```

**Comportamiento:**
- `onMount` → cargar item con `libraryStore.getItem(id)`
- Botón "Volver" → `goto('/collection')`
- Botón "Editar" → abrir `ItemFormModal` en modo `edit`
- Botón "Eliminar" → abrir `ConfirmModal` → si confirma, eliminar y volver a listado

**Ejemplo:**
```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { libraryStore, libraryLocations } from '$lib/stores/library';
  import { toasts } from '$lib/stores/ui';
  import ItemFormModal from '$lib/components/collection/ItemFormModal.svelte';
  import ConfirmModal from '$lib/components/ui/ConfirmModal.svelte';
  import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
  import { ArrowLeft, Edit, Trash2, Sparkles, MapPin } from 'lucide-svelte';
  import type { LibraryItem, UpdateLibraryItemRequest } from '$lib/api/types';

  let item = $state<LibraryItem | null>(null);
  let loading = $state(true);
  let showEditModal = $state(false);
  let showDeleteModal = $state(false);
  let deleting = $state(false);

  const itemId = $page.params.id;

  onMount(async () => {
    try {
      await libraryStore.fetchLocations();
      item = await libraryStore.getItem(itemId);
    } catch (error: any) {
      toasts.error('Error al cargar el item');
      goto('/collection');
    } finally {
      loading = false;
    }
  });

  async function handleUpdate(data: UpdateLibraryItemRequest) {
    if (!item) return;
    try {
      const updated = await libraryStore.updateItem(item.id, data);
      item = updated;
      showEditModal = false;
      toasts.success('Item actualizado');
    } catch (error: any) {
      toasts.error(error.error || 'Error al actualizar');
      throw error;
    }
  }

  async function handleDelete() {
    if (!item) return;
    deleting = true;
    try {
      await libraryStore.deleteItem(item.id);
      toasts.success('Item eliminado');
      goto('/collection');
    } catch (error: any) {
      toasts.error(error.error || 'Error al eliminar');
      deleting = false;
    }
  }

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
</script>

<div class="p-6">
  {#if loading}
    <div class="flex justify-center py-12">
      <LoadingSpinner size={48} />
    </div>
  {:else if item}
    <!-- Back Button -->
    <button
      onclick={() => goto('/collection')}
      class="mb-6 flex items-center gap-2 text-surface-400 hover:text-surface-200"
    >
      <ArrowLeft size={20} />
      Volver a la colección
    </button>

    <div class="mx-auto max-w-2xl space-y-6">
      <!-- Header -->
      <div class="rounded-xl border border-surface-600 bg-surface-800 p-6">
        <div class="mb-4 flex items-start justify-between gap-4">
          <h1 class="text-2xl font-bold text-white">{item.card_name}</h1>
          {#if item.is_foil}
            <span class="flex items-center gap-1 rounded bg-yellow-500/20 px-3 py-1 text-sm text-yellow-400">
              <Sparkles size={16} />
              Foil
            </span>
          {/if}
        </div>

        <!-- Info Grid -->
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="text-sm text-surface-400">Cantidad</p>
            <p class="text-lg font-semibold text-white">{item.quantity}</p>
          </div>

          <div>
            <p class="text-sm text-surface-400">Condición</p>
            <p class="text-lg capitalize text-white">
              {item.condition ? item.condition.replace('_', ' ') : 'No especificada'}
            </p>
          </div>

          <div>
            <p class="text-sm text-surface-400">Idioma</p>
            <p class="text-lg uppercase text-white">{item.language || 'N/A'}</p>
          </div>

          <div>
            <p class="text-sm text-surface-400">Ubicación</p>
            <p class="flex items-center gap-1 text-lg text-white">
              {#if item.location_name}
                <MapPin size={18} />
                {item.location_name}
              {:else}
                <span class="text-surface-500">Sin ubicación</span>
              {/if}
            </p>
          </div>
        </div>

        <div class="mt-6 border-t border-surface-700 pt-4 text-sm text-surface-400">
          <p>Catalog ID: <span class="font-mono">{item.catalog_card_id}</span></p>
          <p class="mt-1">Agregado: {formatDate(item.created_at)}</p>
          <p class="mt-1">Actualizado: {formatDate(item.updated_at)}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3">
        <button
          onclick={() => (showEditModal = true)}
          class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-3 font-semibold text-white hover:bg-primary-600"
        >
          <Edit size={20} />
          Editar
        </button>
        <button
          onclick={() => (showDeleteModal = true)}
          class="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700"
        >
          <Trash2 size={20} />
          Eliminar
        </button>
      </div>
    </div>
  {/if}
</div>

<!-- Edit Modal -->
{#if item}
  <ItemFormModal
    bind:open={showEditModal}
    mode="edit"
    {item}
    locations={$libraryLocations}
    onSubmit={handleUpdate}
    onCancel={() => (showEditModal = false)}
  />
{/if}

<!-- Delete Confirmation -->
<ConfirmModal
  bind:open={showDeleteModal}
  title="Eliminar Item"
  message="¿Estás seguro de que quieres eliminar este item? Esta acción no se puede deshacer."
  confirmText="Eliminar"
  cancelText="Cancelar"
  danger={true}
  loading={deleting}
  onConfirm={handleDelete}
  onCancel={() => (showDeleteModal = false)}
/>
```

---

## 🧪 Testing Checklist

### En Browser (http://localhost:5173)

**Flujo completo:**
1. ⬜ Login con usuario existente
2. ⬜ Navegar a "Colección" (tab del bottom nav)
3. ⬜ Ver stats (deben estar en 0 si es primera vez)
4. ⬜ Click en "Agregar Item"
5. ⬜ Llenar form con datos válidos (usar un UUID cualquiera para `catalog_card_id`)
6. ⬜ Guardar → ver toast de éxito
7. ⬜ Ver item en el listado
8. ⬜ Ver stats actualizadas (total_items = 1)
9. ⬜ Click en el item → ir a página de detalle
10. ⬜ Ver toda la info del item
11. ⬜ Click en "Editar"
12. ⬜ Cambiar cantidad → Guardar
13. ⬜ Ver cambios reflejados
14. ⬜ Volver al listado
15. ⬜ Agregar más items (al menos 3 más)
16. ⬜ Probar búsqueda por nombre
17. ⬜ Probar filtro por condición
18. ⬜ Probar filtro por foil
19. ⬜ Limpiar filtros
20. ⬜ Si hay >20 items, probar paginación
21. ⬜ Eliminar un item → confirmar → ver toast → item desaparece
22. ⬜ Verificar que stats se actualizan

**Edge cases:**
23. ⬜ Intentar agregar item con `catalog_card_id` vacío → ver error
24. ⬜ Intentar agregar item con quantity < 1 → ver error
25. ⬜ Intentar agregar item con quantity > 1000 → ver error
26. ⬜ Refrescar página en listado → mantiene sesión, recarga items
27. ⬜ Refrescar página en detalle → mantiene sesión, recarga item

### En Android

28. ⬜ Sync y abrir en Android Studio
29. ⬜ Run en dispositivo/emulador
30. ⬜ Repetir flujo completo del 1-22
31. ⬜ Verificar que hot reload funciona (cambiar algo en código)
32. ⬜ Verificar que layout es usable en móvil
33. ⬜ Verificar touch targets (botones clickeables)

---

## 📦 Archivos Creados Hasta Ahora

```
frontend/src/lib/
├── api/
│   ├── client.ts              ✅ (sin cambios)
│   └── types.ts               ✅ (actualizado con request/response types)
├── stores/
│   ├── auth.ts                ✅ (sin cambios)
│   ├── ui.ts                  ✅ (sin cambios)
│   └── library.ts             ✅ NUEVO
└── components/
    ├── ui/
    │   ├── Toast.svelte       ✅ (sin cambios)
    │   ├── LoadingSpinner.svelte ✅ (sin cambios)
    │   ├── ConfirmModal.svelte   ✅ NUEVO
    │   ├── Pagination.svelte     ✅ NUEVO
    │   ├── EmptyState.svelte     ✅ NUEVO
    │   └── SearchBar.svelte      ✅ NUEVO
    └── collection/
        ├── ItemCard.svelte       ⬜ POR CREAR
        ├── ItemFormModal.svelte  ⬜ POR CREAR
        ├── CollectionStats.svelte ⬜ POR CREAR
        └── Filters.svelte        ⬜ POR CREAR

frontend/src/routes/(app)/
├── collection/
│   ├── +page.svelte          ⬜ POR ACTUALIZAR (ahora es placeholder)
│   └── [id]/
│       └── +page.svelte      ⬜ POR CREAR
```

---

## 🚀 Cómo Continuar

### Paso 1: Crear componentes de colección

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend/src/lib/components/collection
```

Crear los 4 componentes usando los ejemplos de este documento:
- `ItemCard.svelte`
- `ItemFormModal.svelte`
- `CollectionStats.svelte`
- `Filters.svelte`

### Paso 2: Actualizar página de colección

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend/src/routes/(app)/collection
```

Reemplazar `+page.svelte` con el código completo del ejemplo.

### Paso 3: Crear página de detalle

```bash
mkdir -p /home/desarrollador/ProyectoMagicTCG/frontend/src/routes/(app)/collection/\[id\]
cd /home/desarrollador/ProyectoMagicTCG/frontend/src/routes/(app)/collection/\[id\]
```

Crear `+page.svelte` con el código del ejemplo.

### Paso 4: Verificar build

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend
npm run check  # TypeScript check
npm run build  # Build production
npm run dev    # Test en browser
```

### Paso 5: Testing

Seguir el checklist de testing paso a paso.

### Paso 6: Sync Android

```bash
npm run build
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap sync
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap open android
```

---

## 📚 Endpoints del BFF a Usar

| Método | Endpoint | Uso |
|--------|----------|-----|
| GET | `/api/v1/library/items?page=1&limit=20&search=...&condition=...&is_foil=...&location_id=...` | Listar items con filtros |
| GET | `/api/v1/library/items/{id}` | Obtener item por ID |
| POST | `/api/v1/library/items` | Crear nuevo item |
| PUT | `/api/v1/library/items/{id}` | Actualizar item |
| DELETE | `/api/v1/library/items/{id}` | Eliminar item |
| GET | `/api/v1/library/stats` | Obtener estadísticas |
| GET | `/api/v1/library/locations` | Listar ubicaciones |

Todos los endpoints ya están integrados en `libraryStore`.

---

## 💡 Tips de Implementación

1. **Copiar y pegar:** Los ejemplos están listos para copiar directamente
2. **TypeScript:** Si hay errores de tipos, ejecutar `npx svelte-kit sync`
3. **Hot reload:** Cambios se reflejan automáticamente en `npm run dev`
4. **Debugging:** Usar `console.log` y Chrome DevTools
5. **Errores de API:** Los toasts rojos muestran errores automáticamente
6. **Loading states:** Todos los stores tienen flags de loading

---

**Última actualización:** 2026-02-08
**Próxima sesión:** Implementar Tarea 1-6 + Testing
