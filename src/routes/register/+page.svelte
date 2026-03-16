<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth';
	import { toasts } from '$lib/stores/ui';
	import { Eye, EyeOff, Check, X } from 'lucide-svelte';
	import type { ApiError } from '$lib/api/types';

	let email = $state('');
	let fullName = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let showPassword = $state(false);
	let loading = $state(false);
	let apiError = $state('');

	// Requisitos básicos (mismas reglas que el backend)
	let reqLength = $derived(password.length >= 8);
	let reqUpper  = $derived(/[A-Z]/.test(password));
	let reqLower  = $derived(/[a-z]/.test(password));
	let reqDigit  = $derived(/\d/.test(password));

	let passwordValid = $derived(reqLength && reqUpper && reqLower && reqDigit);

	let confirmError = $derived.by(() => {
		if (!confirmPassword) return '';
		if (confirmPassword !== password) return 'Las contraseñas no coinciden';
		return '';
	});

	let canSubmit = $derived(
		email.length > 0 &&
		passwordValid &&
		confirmPassword === password &&
		!loading
	);

	/** Traduce los mensajes de error de contraseña del backend (en inglés) a español */
	function translatePasswordError(msg: string): string {
		// Quitar prefijo técnico del backend
		const clean = msg.replace(/^Password validation failed:\s*/i, '').trim();

		const translations: Record<string, string> = {
			'too common':        '__REDACTADO_COMMON_PASSWORD__.',
			'common_password':   '__REDACTADO_COMMON_PASSWORD__.',
			'too __REDACTADO_PASSWORD__':          'La contraseña es demasiado __REDACTADO_PASSWORDS__. Intenta combinar letras, números y símbolos.',
			'too_weak':          'La contraseña es demasiado __REDACTADO_PASSWORDS__. Intenta combinar letras, números y símbolos.',
			'sequential pattern':'Evita secuencias simples como "123", "abc" o "__REDACTADO_PASSWORDS__".',
			'sequential_pattern':'Evita secuencias simples como "123", "abc" o "__REDACTADO_PASSWORDS__".',
			'keyboard pattern':  'Evita patrones de teclado como "__REDACTADO_PASSWORDS__" o "asdf".',
			'keyboard_pattern':  'Evita patrones de teclado como "__REDACTADO_PASSWORDS__" o "asdf".',
			'repeated character':'Evita caracteres repetidos (ej: "aaa", "111").',
			'repeated_character':'Evita caracteres repetidos (ej: "aaa", "111").',
			'uppercase':         'Debe incluir al menos una letra mayúscula.',
			'missing_uppercase': 'Debe incluir al menos una letra mayúscula.',
			'__REDACTADO_PASSWORDS__':         'Debe incluir al menos una letra minúscula.',
			'missing_lowercase': 'Debe incluir al menos una letra minúscula.',
			'digit':             'Debe incluir al menos un número.',
			'missing_digit':     'Debe incluir al menos un número.',
			'contains_email':    'La contraseña no puede contener tu email.',
			'numbers_only':      'La contraseña no puede contener solo números.',
			'letters_only':      'La contraseña no puede contener solo letras.',
			'too __REDACTADO_INTERNAL_API_SECRET__':         'La contraseña debe tener al menos 8 caracteres.',
			'too_short':         'La contraseña debe tener al menos 8 caracteres.',
		};

		// Buscar la primera coincidencia en el mensaje limpio
		const lowerClean = clean.toLowerCase();
		for (const [key, translation] of Object.entries(translations)) {
			if (lowerClean.includes(key.toLowerCase())) {
				return translation;
			}
		}

		// Si hay algo útil en el mensaje limpio (en inglés), mostrarlo de todas formas
		if (clean.length > 0 && clean.length < 200) {
			return `Contraseña inválida: ${clean}`;
		}

		return 'La contraseña no cumple los requisitos de seguridad.';
	}

	function translateApiError(err: ApiError): string {
		const msg = err.error || '';
		if (!msg) return 'Error al registrarse. Intenta de nuevo.';

		if (msg.toLowerCase().includes('password validation failed') || msg.toLowerCase().includes('password')) {
			return translatePasswordError(msg);
		}
		if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('email') || msg.toLowerCase().includes('exists')) {
			return 'Ya existe una cuenta con ese email.';
		}
		if (msg.toLowerCase().includes('invalid email')) {
			return 'El formato del email no es válido.';
		}
		return msg;
	}

	function clearApiError() {
		apiError = '';
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSubmit) return;
		apiError = '';
		loading = true;
		try {
			await authStore.register(email, password, fullName || undefined);
			toasts.success('Cuenta creada. Inicia sesión.');
			goto('/login');
		} catch (err) {
			const apiErr = err as ApiError;
			apiError = translateApiError(apiErr);
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex min-h-screen flex-col items-center justify-center bg-surface-950 p-6">
	<div class="w-full max-w-sm">
		<h1 class="mb-2 text-center text-3xl font-bold text-white">Crear Cuenta</h1>
		<p class="mb-8 text-center text-sm text-surface-400">Regístrate en Vitriol TCG</p>

		<form onsubmit={handleSubmit} class="flex flex-col gap-4">
			<div>
				<label for="email" class="mb-1 block text-sm text-surface-300">Email</label>
				<input
					id="email"
					type="email"
					bind:value={email}
					oninput={clearApiError}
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
				<label for="password" class="mb-1 block text-sm text-surface-300">Contraseña</label>
				<div class="relative">
					<input
						id="password"
						type={showPassword ? 'text' : 'password'}
						bind:value={password}
						oninput={clearApiError}
						required
						autocomplete="new-password"
						class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 pr-12 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
						placeholder="Crea una contraseña segura"
					/>
					<button
						type="button"
						onclick={() => (showPassword = !showPassword)}
						class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
						aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
					>
						{#if showPassword}<EyeOff size={20} />{:else}<Eye size={20} />{/if}
					</button>
				</div>

				<!-- Requisitos en tiempo real -->
				{#if password.length > 0}
					<ul class="mt-2 space-y-1 rounded-lg bg-surface-800/60 px-3 py-2 text-xs">
						<li class="flex items-center gap-2 {reqLength ? 'text-green-400' : 'text-surface-400'}">
							{#if reqLength}<Check size={12} />{:else}<X size={12} />{/if}
							Al menos 8 caracteres
						</li>
						<li class="flex items-center gap-2 {reqUpper ? 'text-green-400' : 'text-surface-400'}">
							{#if reqUpper}<Check size={12} />{:else}<X size={12} />{/if}
							Al menos una mayúscula (A-Z)
						</li>
						<li class="flex items-center gap-2 {reqLower ? 'text-green-400' : 'text-surface-400'}">
							{#if reqLower}<Check size={12} />{:else}<X size={12} />{/if}
							Al menos una minúscula (a-z)
						</li>
						<li class="flex items-center gap-2 {reqDigit ? 'text-green-400' : 'text-surface-400'}">
							{#if reqDigit}<Check size={12} />{:else}<X size={12} />{/if}
							Al menos un número (0-9)
						</li>
						<li class="mt-1 flex items-start gap-2 text-surface-500">
							<span class="mt-0.5 shrink-0">💡</span>
							<span>Evita secuencias como "123", "abc" o contraseñas comunes</span>
						</li>
					</ul>
				{/if}
			</div>

			<div>
				<label for="confirmPassword" class="mb-1 block text-sm text-surface-300">Confirmar Contraseña</label>
				<input
					id="confirmPassword"
					type={showPassword ? 'text' : 'password'}
					bind:value={confirmPassword}
					required
					autocomplete="new-password"
					class="w-full rounded-lg border border-surface-600 bg-surface-800 px-4 py-3 text-white placeholder-surface-500 focus:border-primary-500 focus:outline-none"
					placeholder="Repite la contraseña"
				/>
				{#if confirmError}
					<p class="mt-1 text-xs text-red-400">{confirmError}</p>
				{/if}
			</div>

			<!-- Error de API (inline, persistente, en español) -->
			{#if apiError}
				<div class="rounded-lg border border-red-600/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
					{apiError}
				</div>
			{/if}

			<button
				type="submit"
				disabled={!canSubmit}
				class="mt-2 rounded-lg bg-primary-500 py-3 font-semibold text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
			>
				{loading ? 'Registrando...' : 'Crear Cuenta'}
			</button>
		</form>

		<p class="mt-6 text-center text-sm text-surface-400">
			¿Ya tienes cuenta?
			<a href="/login" class="text-primary-400 hover:text-primary-300">Inicia sesión</a>
		</p>
	</div>
</div>
