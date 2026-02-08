import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		host: '0.0.0.0', // Escucha en todas las interfaces para desarrollo móvil
		port: 5173,
		proxy: {
			'/api': { target: 'http://localhost:8000', changeOrigin: true },
			'/health': { target: 'http://localhost:8000', changeOrigin: true }
		}
	}
});
