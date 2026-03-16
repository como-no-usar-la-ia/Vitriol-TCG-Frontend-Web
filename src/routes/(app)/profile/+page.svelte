<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore, currentUser } from '$lib/stores/auth';
	import { toasts } from '$lib/stores/ui';
	import { LogOut, KeyRound, Bug } from 'lucide-svelte';

	let loggingOut = $state(false);

	function formatDate(iso: string | null): string {
		if (!iso) return 'N/A';
		return new Date(iso).toLocaleDateString('es-ES', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}

	async function handleLogout() {
		if (loggingOut) return;
		loggingOut = true;
		try {
			await authStore.logout();
			goto('/login');
		} catch {
			toasts.error('Error al cerrar sesion');
		} finally {
			loggingOut = false;
		}
	}
</script>

<div class="p-6">
	{#if $currentUser}
		<div class="mx-auto max-w-sm space-y-6">
			<!-- User info card -->
			<div class="rounded-xl bg-surface-800 p-5">
				<div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-2xl font-bold text-white">
					{$currentUser.email[0].toUpperCase()}
				</div>

				<div class="space-y-3">
					<div>
						<p class="text-xs text-surface-400">Email</p>
						<p class="text-white">{$currentUser.email}</p>
					</div>

					{#if $currentUser.full_name}
						<div>
							<p class="text-xs text-surface-400">Nombre</p>
							<p class="text-white">{$currentUser.full_name}</p>
						</div>
					{/if}

					<div>
						<p class="text-xs text-surface-400">Rol</p>
						<p class="text-white capitalize">{$currentUser.role}</p>
					</div>

					<div>
						<p class="text-xs text-surface-400">Miembro desde</p>
						<p class="text-white">{formatDate($currentUser.created_at)}</p>
					</div>

					{#if $currentUser.last_login_at}
						<div>
							<p class="text-xs text-surface-400">Ultimo acceso</p>
							<p class="text-white">{formatDate($currentUser.last_login_at)}</p>
						</div>
					{/if}
				</div>
			</div>

			<!-- Actions -->
			<div class="space-y-3">
				<a
					href="/test-auth"
					class="flex w-full items-center gap-3 rounded-xl bg-surface-800 px-5 py-4 text-left text-yellow-400 hover:bg-surface-700"
				>
					<Bug size={20} />
					<span>Debug Auth</span>
				</a>

				<button
					disabled
					class="flex w-full items-center gap-3 rounded-xl bg-surface-800 px-5 py-4 text-left text-surface-400 cursor-not-allowed opacity-60"
				>
					<KeyRound size={20} />
					<span>Cambiar Contrasena</span>
					<span class="ml-auto text-xs text-surface-500">Proximamente</span>
				</button>

				<button
					onclick={handleLogout}
					disabled={loggingOut}
					class="flex w-full items-center gap-3 rounded-xl bg-surface-800 px-5 py-4 text-left text-red-400 hover:bg-surface-700 disabled:opacity-50"
				>
					<LogOut size={20} />
					<span>{loggingOut ? 'Cerrando sesion...' : 'Cerrar Sesion'}</span>
				</button>
			</div>

			<!-- App version -->
			<p class="text-center text-xs text-surface-600">Vitriol TCG v0.8.0</p>
		</div>
	{/if}
</div>
