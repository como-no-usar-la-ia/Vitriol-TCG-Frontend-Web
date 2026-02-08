# Guía de Desarrollo - Frontend MTCG

## 📋 Índice

- [Resumen del Proyecto](#resumen-del-proyecto)
- [Stack Tecnológico](#stack-tecnológico)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Fase 0: Setup](#fase-0-setup)
- [Fase 1: Auth + Layout](#fase-1-auth--layout)
- [Desarrollo Local](#desarrollo-local)
- [Testing en Android](#testing-en-android)
- [Roadmap](#roadmap)

---

## 🎯 Resumen del Proyecto

Aplicación móvil híbrida (web + Android) para gestionar colecciones de cartas TCG (Trading Card Games), iniciando con Magic: The Gathering. El backend ya está completo (5 microservicios + BFF), este es el desarrollo del frontend.

**Estado Actual:** Fase 0 + Fase 1 completadas (Setup + Auth + Layout base)

---

## 🛠️ Stack Tecnológico

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **SvelteKit** | 2.50.2 | Framework principal (SSR disabled, SPA mode) |
| **Svelte** | 5.50.0 | UI framework (usando runes: $state, $derived, $effect) |
| **Tailwind CSS** | 4.1.18 | Styling (via @tailwindcss/vite) |
| **Skeleton UI** | 3.2.2 | Component library + cerberus theme |
| **TypeScript** | 5.9.3 | Type safety |
| **Capacitor** | 6.2.1 | Wrapper nativo (web → Android) |
| **Vite** | 6.4.1 | Build tool + dev server |
| **lucide-svelte** | 0.563.0 | Iconos |

### Por qué este stack

- **SvelteKit 2**: Routing file-based, SSR/SPA flexible, excelente DX
- **Svelte 5**: Runes simplifican reactividad, menos boilerplate que React
- **Tailwind v4**: Nueva sintaxis CSS, performance mejorada
- **Skeleton UI**: Componentes pre-hechos, accesibles, tematizables
- **Capacitor 6**: Más moderno que Cordova, APIs nativas simples, hot reload en dev

---

## 📁 Estructura del Proyecto

```
frontend/
├── android/                      # Proyecto Android (generado por Capacitor)
├── build/                        # Output del build (SPA estático)
├── src/
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts        # Fetch wrapper con auth + refresh
│   │   │   └── types.ts         # Interfaces TypeScript (BFF schemas)
│   │   ├── stores/
│   │   │   ├── auth.ts          # Store de autenticación
│   │   │   └── ui.ts            # Store de UI (toasts)
│   │   └── components/
│   │       ├── layout/
│   │       │   ├── TopBar.svelte
│   │       │   └── BottomNav.svelte
│   │       └── ui/
│   │           ├── Toast.svelte
│   │           └── LoadingSpinner.svelte
│   └── routes/
│       ├── +layout.svelte       # Root layout (auth guard, toasts)
│       ├── +layout.ts           # Config: ssr=false, prerender=false
│       ├── +error.svelte        # Global error page
│       ├── login/+page.svelte
│       ├── register/+page.svelte
│       └── (app)/               # Route group (authenticated routes)
│           ├── +layout.svelte   # App layout (TopBar + BottomNav)
│           ├── +page.svelte     # Home/Dashboard
│           ├── collection/+page.svelte
│           ├── search/+page.svelte
│           ├── locations/+page.svelte
│           └── profile/+page.svelte
├── static/                      # Assets estáticos
├── capacitor.config.ts          # Config de Capacitor
├── svelte.config.js             # Config de SvelteKit (adapter-static)
├── vite.config.ts               # Config de Vite (proxy, host)
├── tsconfig.json                # TypeScript config
├── package.json
├── DEVELOPMENT.md               # Este archivo
├── ANDROID_SETUP.md             # Guía de Android
└── README.md                    # Resumen rápido

```

---

## 🚀 Fase 0: Setup

### Objetivos
Crear proyecto base con todas las dependencias y configuraciones necesarias.

### Implementación

#### 1. Crear proyecto SvelteKit

```bash
cd /home/desarrollador/ProyectoMagicTCG
mkdir frontend && cd frontend
npm init -y
```

#### 2. Instalar dependencias

```bash
# Core
npm install @sveltejs/kit@^2 @sveltejs/vite-plugin-svelte@^5 svelte@^5 vite@^6 typescript@^5

# Adapter y build
npm install @sveltejs/adapter-static@^3

# Styling
npm install -D tailwindcss@^4 @tailwindcss/vite@^4

# UI Components
npm install -D @skeletonlabs/skeleton@^3 @skeletonlabs/skeleton-svelte@^1

# Icons
npm install lucide-svelte@^0

# Mobile
npm install @capacitor/core@^6
npm install -D @capacitor/cli@^6 @capacitor/android@^6

# Dev tools
npm install -D svelte-check@^4
```

#### 3. Configurar SvelteKit (SPA mode)

**`svelte.config.js`:**
```javascript
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      fallback: 'index.html',  // SPA fallback
      strict: false
    })
  }
};
```

**`src/routes/+layout.ts`:**
```typescript
export const prerender = false;
export const ssr = false;  // Modo SPA
```

#### 4. Configurar Vite

**`vite.config.ts`:**
```typescript
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss(), sveltekit()],
  server: {
    host: '0.0.0.0',  // ✅ Necesario para Android
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
      '/health': { target: 'http://localhost:8000', changeOrigin: true }
    }
  }
});
```

**Importante:** `host: '0.0.0.0'` permite conexiones desde dispositivos Android en la red local.

#### 5. Configurar Tailwind + Skeleton

**`src/app.css`:**
```css
@import 'tailwindcss';
@import '@skeletonlabs/skeleton/themes/cerberus';
@import '@skeletonlabs/skeleton';
```

**`src/app.html`:**
```html
<!doctype html>
<html lang="es" data-theme="cerberus">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <link rel="icon" href="%sveltekit.assets%/favicon.png" />
    %sveltekit.head%
  </head>
  <body data-sveltekit-preload-data="hover">
    <div style="display: contents">%sveltekit.body%</div>
  </body>
</html>
```

**Nota:** `viewport-fit=cover` es necesario para pantallas con notch.

#### 6. Configurar Capacitor

```bash
# Inicializar Capacitor
npx cap init "MTCG Collection" "com.mtcg.collection" --web-dir build

# Agregar Android
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap add android
```

**`capacitor.config.ts`:**
```typescript
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mtcg.collection',
  appName: 'MTCG Collection',
  webDir: 'build',
  android: {
    allowMixedContent: true  // Solo para desarrollo
  },
  server: {
    androidScheme: 'https',
    // Para desarrollo con hot reload:
    url: 'http://192.0.2.13:5173',
    cleartext: true
  }
};

export default config;
```

**Nota:** En producción, quitar `server.url` y `cleartext`.

#### 7. Verificar setup

```bash
# Build
npm run build
# Debe generar build/index.html

# Dev server
npm run dev
# Debe abrir en http://localhost:5173

# Capacitor
npx cap ls
# Debe mostrar: android
```

---

## 🔐 Fase 1: Auth + Layout

### Objetivos
Implementar autenticación completa y layout base de la aplicación.

### Features Implementadas

✅ Login / Registro
✅ Logout
✅ Persistencia de sesión (localStorage)
✅ Auto-refresh de tokens (401 interceptor)
✅ Auth guard (redirect a /login si no autenticado)
✅ Toast notifications
✅ TopBar + BottomNav
✅ Profile page
✅ Placeholders para otras páginas

### Implementación

#### 1. Types (`src/lib/api/types.ts`)

Interfaces derivadas de los Pydantic schemas del BFF:

```typescript
// Auth
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { email: string; password: string; full_name?: string; }
export interface TokenResponse { access_token: string; refresh_token: string; token_type: string; expires_in: number; }
export interface UserResponse { id: string; user_id: string; tenant_id: string; email: string; full_name: string | null; role: string; is_active: boolean; is_verified: boolean; created_at: string; last_login_at: string | null; }

// Errors
export interface ApiError { status: number; error: string; code: string; details?: string; }
```

#### 2. API Client (`src/lib/api/client.ts`)

Wrapper de `fetch` con features:

- ✅ Auto-inyección de `Authorization: Bearer <token>`
- ✅ Interceptor de 401 → refresh automático
- ✅ Deduplicación de refresh (solo un call si múltiples requests fallan)
- ✅ Normalización de errores a `ApiError`
- ✅ Métodos: `get<T>()`, `post<T>()`, `put<T>()`, `delete()`

**Flujo de auto-refresh:**
```
Request falla con 401
  → ¿Hay refresh_token?
    → SÍ: POST /auth/refresh
      → OK: guarda tokens, reintenta request original
      → FAIL: limpia auth, redirect a /login
    → NO: redirect a /login
```

#### 3. Auth Store (`src/lib/stores/auth.ts`)

Store de Svelte con:

**Estado:**
- `user: UserResponse | null`
- `accessToken: string | null`
- `__REDACTADO_REFRESH_TOKEN__: string | null`
- `isLoading: boolean`
- `initialized: boolean`

**Derived:**
- `isAuthenticated` (computed)
- `currentUser` (computed)
- `authLoading` (computed)
- `authInitialized` (computed)

**Acciones:**
- `login(email, password)` → POST /auth/login
- `register(email, password, fullName?)` → POST /auth/register
- `logout()` → POST /auth/logout + limpia localStorage
- `loadFromStorage()` → restaura sesión al iniciar
- `fetchCurrentUser()` → GET /auth/me

**Storage keys:** `mtcg_access_token`, `mtcg_refresh_token`, `mtcg_user`

#### 4. UI Store + Toast (`src/lib/stores/ui.ts` + `src/lib/components/ui/Toast.svelte`)

Store __REDACTADO_PASSWORDS__ para toasts:

```typescript
toasts.success('Mensaje');
toasts.error('Error');
toasts.warning('Advertencia');
toasts.info('Info');
```

Componente Toast:
- Fijo arriba con safe-area
- Auto-dismiss (3s success/warning/info, 5s error)
- Colores por tipo
- Botón cerrar manual

#### 5. Layout System

**Root Layout (`src/routes/+layout.svelte`):**
- Importa `app.css`
- Monta `<Toast />`
- Llama `authStore.loadFromStorage()` en `onMount`
- Auth guard: redirige a `/login` si no autenticado (excepto rutas públicas)
- Muestra `<LoadingSpinner>` mientras verifica auth

**App Layout (`src/routes/(app)/+layout.svelte`):**
- Route group para rutas autenticadas
- `<TopBar>` fijo arriba (56px + safe-area)
- `<BottomNav>` fijo abajo (64px + safe-area)
- Content area con padding `pt-14 pb-16`

**TopBar:**
- Título dinámico por ruta
- Slot para acciones (botones a la derecha)

**BottomNav:**
- 5 tabs con iconos (lucide-svelte)
- Home (House), Colección (Library), Buscar (Search), Ubicaciones (MapPin), Perfil (User)
- Tab activo en color primario, inactivo en gris
- Safe-area para notch/home indicator

#### 6. Login Page

Features:
- Input email + password (con show/hide toggle)
- Botón "Iniciar Sesión"
- Link a /register
- Validación client-side básica
- Submit → `authStore.login()` → redirect a `/`
- Errores → toast rojo

#### 7. Register Page

Features:
- Input email, nombre (opcional), password, confirmar password
- Validación client-side: min 8 chars, passwords match
- Submit → `authStore.register()` → toast success → redirect a `/login`
- Link a /login

#### 8. Profile Page

Features:
- Avatar con inicial del email
- Info: email, nombre, rol, fecha creación, último login
- Botón "Cambiar Contraseña" (placeholder)
- Botón "Cerrar Sesión" → `authStore.logout()`
- Versión de la app

#### 9. Placeholder Pages

- Home (`/`) → Dashboard (placeholder)
- Colección (`/collection`) → En construcción
- Buscar (`/search`) → En construcción
- Ubicaciones (`/locations`) → En construcción

---

## 💻 Desarrollo Local

### Prerequisitos

- Node.js 18.19.1+
- npm 9.2.0+
- Backend (BFF) corriendo en `localhost:8000`

### Iniciar desarrollo

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend

# Instalar dependencias (solo primera vez)
npm install

# Iniciar dev server
npm run dev
```

Abre http://localhost:5173 en tu navegador.

### Scripts disponibles

```bash
npm run dev         # Dev server (hot reload)
npm run build       # Build para producción
npm run preview     # Preview del build
npm run check       # TypeScript + Svelte check
```

### Hot Reload

SvelteKit tiene HMR (Hot Module Replacement):
- Cambios en `.svelte` → actualización instantánea
- Cambios en `.ts` → recarga automática
- Cambios en `vite.config.ts` → reiniciar servidor

### Debugging

**Browser DevTools:**
- Chrome DevTools funciona normalmente
- Svelte DevTools extension: https://chrome.google.com/webstore/detail/svelte-devtools

**VS Code:**
1. Instala extensión "Svelte for VS Code"
2. TypeScript autocompletion y errores en tiempo real

---

## 📱 Testing en Android

Ver [ANDROID_SETUP.md](./ANDROID_SETUP.md) para guía completa.

### Resumen rápido

```bash
# 1. Build
npm run build

# 2. Sync con Android
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap sync

# 3. Abrir en Android Studio
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap open android

# 4. Run en dispositivo/emulador
# Click en el botón verde "Run" en Android Studio
```

### Desarrollo con Hot Reload en Android

Con `server.url` configurado en `capacitor.config.ts`, la app carga desde Vite:

1. Mantén `npm run dev` corriendo
2. Corre la app en Android
3. Cambios en código → refrescan automáticamente en el dispositivo

**Requisitos:**
- Dispositivo y PC en misma red WiFi
- Puerto 5173 abierto en firewall:
  ```bash
  sudo ufw allow 5173/tcp
  ```

---

## 🗺️ Roadmap

### ✅ Fase 0: Setup (Completada)
- [x] Proyecto SvelteKit + Capacitor
- [x] Tailwind + Skeleton UI
- [x] Configuración de build (adapter-static)
- [x] Android platform setup

### ✅ Fase 1: Auth + Layout (Completada)
- [x] Types y API client
- [x] Auth store con refresh automático
- [x] Login / Register
- [x] Auth guard
- [x] TopBar + BottomNav
- [x] Profile page
- [x] Toast notifications

### 🚧 Fase 2: Colección (Pendiente)
- [ ] Listado de items (con paginación)
- [ ] Filtros (foil, condición, ubicación)
- [ ] Búsqueda por nombre
- [ ] Agregar item
- [ ] Editar item
- [ ] Eliminar item
- [ ] Stats (total, foils, etc.)

**Endpoints:** GET/POST/PUT/DELETE `/api/v1/library/items`, GET `/api/v1/library/stats`

### 📅 Fase 3: Búsqueda (Pendiente)
- [ ] Search bar con autocompletado
- [ ] Resultados con imagen/nombre/set
- [ ] Filtros (color, rareza, tipo, CMC)
- [ ] "Agregar a colección" desde resultados
- [ ] Metadata (sets, tipos, colores)

**Endpoints:** GET `/api/v1/search`, GET `/api/v1/search/autocomplete`, GET `/api/v1/search/metadata/*`

### 📅 Fase 4: Ubicaciones (Pendiente)
- [ ] Listado de ubicaciones
- [ ] Crear ubicación
- [ ] Editar ubicación
- [ ] Eliminar ubicación (si está vacía)
- [ ] Asignar items a ubicaciones

**Endpoints:** GET/POST/PUT/DELETE `/api/v1/library/locations`

### 📅 Fase 5: Dashboard (Pendiente)
- [ ] Cards con stats
- [ ] Items recientes
- [ ] Ubicaciones populares
- [ ] Cartas más repetidas
- [ ] Gráfico de crecimiento (opcional)

**Endpoints:** GET `/api/v1/library/dashboard`

### 📅 Fase 6: Features Avanzadas (Futuro)
- [ ] Escaneo de cartas (Camera API)
- [ ] Exportar/importar colección
- [ ] Compartir colección (links)
- [ ] Dark mode manual
- [ ] Multi-idioma
- [ ] Notificaciones push
- [ ] Modo offline (Service Worker)

---

## 🎨 Convenciones de Código

### Svelte 5 Runes

Usamos las nuevas runes de Svelte 5:

```svelte
<script lang="ts">
  // State reactivo
  let count = $state(0);

  // Computed
  let doubled = $derived(count * 2);

  // Effect
  $effect(() => {
    console.log('Count changed:', count);
  });

  // Props
  interface Props {
    title: string;
    optional?: number;
  }
  let { title, optional = 10 }: Props = $props();
</script>
```

### TypeScript

- Todas las interfaces de API en `src/lib/api/types.ts`
- Props tipadas con `interface Props`
- Evitar `any`, usar `unknown` si es necesario
- Funciones async con `Promise<T>` explícito

### CSS/Tailwind

- Usar clases de Skeleton UI cuando sea posible
- Tailwind para spacing/layout custom
- Variables CSS de Skeleton para colores: `text-primary-500`, `bg-surface-900`
- Safe-area: `padding-top: env(safe-area-inset-top)`

### Naming

- Componentes: PascalCase (`TopBar.svelte`)
- Stores: camelCase (`authStore`, `toasts`)
- Funciones: camelCase (`handleSubmit`)
- Constantes: UPPER_SNAKE_CASE (`BASE_URL`)
- Archivos: kebab-case para utils, PascalCase para componentes

---

## 🐛 Troubleshooting

### Build falla con error de CSS

**Error:** `Invalid declaration: 'default as Accordion'`

**Solución:** Verifica imports en `app.css`:
```css
@import 'tailwindcss';
@import '@skeletonlabs/skeleton/themes/cerberus';
@import '@skeletonlabs/skeleton';
```

**NO** uses `/dist/` en las rutas (los exports de package.json lo manejan).

### Vite no recarga cambios

**Solución:**
```bash
# Limpiar cache
rm -rf .svelte-kit node_modules/.vite
npm install
npm run dev
```

### TypeScript errors en componentes

**Error:** `Cannot find module '$lib/...'`

**Solución:**
```bash
npx svelte-kit sync
```

Esto regenera `.svelte-kit/tsconfig.json` con los path aliases.

### Android "Webpage not available"

Ver [ANDROID_SETUP.md](./ANDROID_SETUP.md#-error-común-neterrconnectionrefused)

**TL;DR:** Abre puerto en firewall:
```bash
sudo ufw allow 5173/tcp
```

---

## 📚 Recursos

- **SvelteKit:** https://kit.svelte.dev/docs
- **Svelte 5 Runes:** https://svelte-5-preview.vercel.app/docs/runes
- **Tailwind CSS v4:** https://tailwindcss.com/docs
- **Skeleton UI:** https://www.skeleton.dev/docs
- **Capacitor:** https://capacitorjs.com/docs
- **Lucide Icons:** https://lucide.dev/icons

---

**Última actualización:** 2026-02-08
**Versión:** 0.1.0
**Estado:** Fase 1 completada
