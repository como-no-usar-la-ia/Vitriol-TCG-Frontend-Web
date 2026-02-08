<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { authStore, isAuthenticated, authInitialized } from '$lib/stores/auth';
	import Toast from '$lib/components/ui/Toast.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();

	const publicPaths = ['/login', '/register'];

	onMount(() => {
		authStore.loadFromStorage();
	});

	$effect(() => {
		if (!$authInitialized) return;
		const path = $page.url.pathname;
		const isPublic = publicPaths.some((p) => path === p || path.startsWith(p + '/'));

		if (!$isAuthenticated && !isPublic) {
			goto('/login');
		} else if ($isAuthenticated && isPublic) {
			goto('/');
		}
	});
</script>

<Toast />

{#if !$authInitialized}
	<div class="flex h-screen items-center justify-center bg-surface-950">
		<LoadingSpinner size={48} message="Cargando..." />
	</div>
{:else}
	{@render children()}
{/if}
