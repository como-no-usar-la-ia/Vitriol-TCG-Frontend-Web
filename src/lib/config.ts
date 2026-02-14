/**
 * Application configuration.
 *
 * Uses $env/static/public for SvelteKit environment variables.
 * In production, set PUBLIC_API_URL in .env.production
 */

import { PUBLIC_API_URL, PUBLIC_APP_VERSION } from '$env/static/public';

export const config = {
	apiUrl: PUBLIC_API_URL || '/api/v1',
	enableOcr: true,
	enableHaptics: true,
	appVersion: PUBLIC_APP_VERSION || '0.1.0',
} as const;
