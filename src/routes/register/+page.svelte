<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth';
	import { toasts } from '$lib/stores/ui';
	import { Eye, EyeOff } from 'lucide-svelte';
	import type { ApiError } from '$lib/api/types';

	let email = $state('');
	let fullName = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let showPassword = $state(false);
	let loading = $state(false);

	let passwordError = $derived.by(() => {
		if (!password) return '';
		if (password.length < 8) return 'Minimo 8 caracteres';
		return '';
	});

	let confirmError = $derived.by(() => {
		if (!confirmPassword) return '';
		if (confirmPassword !== password) return 'Las contrasenas no coinciden';
		return '';
	});

	let canSubmit = $derived(
		email.length > 0 &&
			password.length >= 8 &&
			confirmPassword === password &&
			!loading
	);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSubmit) return;
		loading = true;
		try {
			await authStore.register(email, password, fullName || undefined);
			toasts.success('Cuenta creada. Inicia sesion.');
			goto('/login');
		} catch (err) {
			const apiErr = err as ApiError;
			toasts.error(apiErr.error || 'Error al registrarse');
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-surface-950 p-6">
	<div class="w-full max-w-sm">
		<h1 class="mb-2 text-center text-3xl font-bold text-white">Crear Cuenta</h1>
		<p class="mb-8 text-center text-sm text-surface-400">Registrate en MTCG</p>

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
				<label for="fullName" class="mb-1 block text-sm text-surface-300">Nombre (opcional)</label>
				<input
					id="fullName"
					type="text"
					bind:value={fullName}
					autocomplete="name"
					class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
					placeholder="Tu nombre"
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
						minlength={8}
						autocomplete="new-password"
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 pr-12 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
						placeholder="Minimo 8 caracteres"
					/>
					<button
						type="button"
						onclick={() => (showPassword = !showPassword)}
						class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
						aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
					>
						{#if showPassword}
							<EyeOff size={20} />
						{:else}
							<Eye size={20} />
						{/if}
					</button>
				</div>
				{#if passwordError}
					<p class="mt-1 text-xs text-red-400">{passwordError}</p>
				{/if}
			</div>

			<div>
				<label for="confirmPassword" class="mb-1 block text-sm text-surface-300">Confirmar Contrasena</label>
				<input
					id="confirmPassword"
					type={showPassword ? 'text' : 'password'}
					bind:value={confirmPassword}
					required
					autocomplete="new-password"
					class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
					placeholder="Repite la contrasena"
				/>
				{#if confirmError}
					<p class="mt-1 text-xs text-red-400">{confirmError}</p>
				{/if}
			</div>

			<button
				type="submit"
				disabled={!canSubmit}
				class="mt-2 rounded-lg bg-primary-500 py-3 font-semibold text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
			>
				{loading ? 'Registrando...' : 'Crear Cuenta'}
			</button>
		</form>

		<p class="mt-6 text-center text-sm text-surface-400">
			Ya tienes cuenta?
			<a href="/login" class="text-primary-400 hover:text-primary-300">Inicia sesion</a>
		</p>
	</div>
</div>
