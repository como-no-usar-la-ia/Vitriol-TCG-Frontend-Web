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
		// Para desarrollo: localhost + ADB reverse port forwarding
		// Dispositivo físico: adb reverse tcp:5173 tcp:5173
		// Emulador: cambiar a http://10.0.2.2:5173
		url: 'http://localhost:5173',
		cleartext: true
	}
};

export default config;
