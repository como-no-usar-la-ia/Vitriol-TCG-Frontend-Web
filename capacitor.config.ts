import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.mtcg.collection',
	appName: 'MTCG Collection',
	webDir: 'build',
	android: {
		allowMixedContent: true,
		backgroundColor: '#00000000'
	},
	server: {
		androidScheme: 'https'
		// NOTA: Para desarrollo con live reload, descomenta:
		// url: 'http://localhost:5173',
		// cleartext: true
	},
	plugins: {
		Camera: {}
	}
};

export default config;
