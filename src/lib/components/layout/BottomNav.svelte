<script lang="ts">
	import { page } from '$app/stores';
	import { House, Library, Search, MapPin, User, Layers } from 'lucide-svelte';

	const tabs = [
		{ href: '/', label: 'Inicio', icon: House },
		{ href: '/collection', label: 'Coleccion', icon: Library },
		{ href: '/decks', label: 'Mazos', icon: Layers },
		{ href: '/search', label: 'Buscar', icon: Search },
		{ href: '/locations', label: 'Contenedores', icon: MapPin },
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
			<tab.icon size={22} />
			<span class="text-xs">{tab.label}</span>
		</a>
	{/each}
</nav>
