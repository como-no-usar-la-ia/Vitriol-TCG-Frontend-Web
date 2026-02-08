import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'com.mtcg.collection',
	appName: 'MTCG Collection',
	webDir: 'build',
	android: {
		allowMixedContent: false
	},
	server: {
		androidScheme: 'https'
	}
};

export default config;
