import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.mtcg.collection',
	appName: 'MTCG Collection',
	webDir: 'build',
	android: {
		allowMixedContent: true // Permite HTTP en desarrollo
	},
	server: {
		androidScheme: 'https',
		// Para desarrollo: conectar al servidor Vite en tu máquina
		// Comenta estas líneas para producción
		url: 'http://192.0.2.13:5173',
		cleartext: true
	}
};

export default config;
