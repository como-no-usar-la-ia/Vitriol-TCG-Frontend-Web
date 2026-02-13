<script lang="ts">
	import { page } from '$app/stores';
	import { Library, Camera, User } from 'lucide-svelte';

	const tabs = [
		{ href: '/collection', label: 'Coleccion', icon: Library },
		{ href: '/search', label: 'Scan', icon: Camera }, // TODO: Fase 6 - cambiar a /scan
		{ href: '/profile', label: 'Perfil', icon: User }
	];

	function isActive(href: string, pathname: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}
</script>

<nav
	class="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around bg-surface-900 border-t border-surface-700"
	style="padding-bottom: env(safe-area-inset-bottom, 0px);"
>
	{#each tabs as tab}
		{@const active = isActive(tab.href, $page.url.pathname)}
		<a
			href={tab.href}
			class="flex flex-col items-center justify-center gap-1 w-full h-full transition-colors {active
				? 'text-primary-500'
				: 'text-surface-400 hover:text-surface-200'}"
		>
			<tab.icon size={24} />
			<span class="text-xs font-medium">{tab.label}</span>
		</a>
	{/each}
</nav>
