<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth';
	import { toasts } from '$lib/stores/ui';
	import { Eye, EyeOff } from 'lucide-svelte';
	import type { ApiError } from '$lib/api/types';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let loading = $state(false);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (loading) return;
		loading = true;
		try {
			await authStore.login(email, password);
			goto('/');
		} catch (err) {
			console.error('Login error:', err);
			const apiErr = err as ApiError;
			const errorMsg = apiErr.error || (err instanceof Error ? err.message : 'Error al iniciar sesion');
			toasts.error(errorMsg);
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-surface-950 p-6">
	<div class="w-full max-w-sm">
		<h1 class="mb-2 text-center text-3xl font-bold text-white">Vitriol TCG</h1>
		<p class="mb-8 text-center text-sm text-surface-400">Gestor de Colecciones TCG</p>

		<form onsubmit={handleSubmit} class="flex flex-col gap-4">
			<div>
				<label for="email" class="mb-1 block text-sm text-surface-300">Email</label>
				<input
					id="email"
					type="email"
					bind:value={email}
					required
					autocomplete="email"
					class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
					placeholder="tu@email.com"
				/>
			</div>

			<div>
				<label for="password" class="mb-1 block text-sm text-surface-300">Contrasena</label>
				<div class="relative">
					<input
						id="password"
						type={showPassword ? 'text' : 'password'}
						bind:value={password}
						required
						autocomplete="current-password"
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 pr-12 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
						placeholder="Tu contrasena"
					/>
					<button
						type="button"
						onclick={() => (showPassword = !showPassword)}
						class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
						aria-label={showPassword ? 'Ocultar contrasena' : '__REDACTADO_CONTRASENA__'}
					>
						{#if showPassword}
							<EyeOff size={20} />
						{:else}
							<Eye size={20} />
						{/if}
					</button>
				</div>
			</div>

			<button
				type="submit"
				disabled={loading}
				class="mt-2 rounded-lg bg-primary-500 py-3 font-semibold text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
			>
				{loading ? 'Iniciando sesion...' : 'Iniciar Sesion'}
			</button>
		</form>

		<p class="mt-4 text-center text-sm text-surface-400">
			<a href="/forgot-password" class="text-primary-400 hover:text-primary-300">¿Olvidaste tu contraseña?</a>
		</p>

		<p class="mt-2 text-center text-sm text-surface-400">
			No tienes cuenta?
			<a href="/register" class="text-primary-400 hover:text-primary-300">Registrate</a>
		</p>
	</div>
</div>
