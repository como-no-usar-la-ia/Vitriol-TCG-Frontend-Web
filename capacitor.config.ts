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
		// Para desarrollo: usar 10.0.2.2 (IP especial de ADB)
		// Esta IP funciona automáticamente cuando el dispositivo está conectado vía ADB
		url: 'http://10.0.2.2:5173',
		cleartext: true
	}
};

export default config;
