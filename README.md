# MTCG Collection - Frontend

Aplicación móvil híbrida para gestionar colecciones de cartas TCG (Magic: The Gathering, Pokémon, Yu-Gi-Oh!).

## 🚀 Quick Start

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev
# Abre http://localhost:5173

# Build
npm run build

# Android
npm run build
npx cap sync
npx cap open android
```

## 🔐 Test Credentials

Usuario de prueba para desarrollo y testing:

- **Email:** `test@example.com`
- **Password:** `__REDACTADO_PASSWORD__`
- **Tenant:** `default` (auto-provisioned)

Este usuario está configurado en el BFF y se puede usar para probar todas las funcionalidades.

## 📚 Documentación

- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - Guía completa de desarrollo, arquitectura, y roadmap
- **[ANDROID_SETUP.md](./ANDROID_SETUP.md)** - Configuración y troubleshooting para Android

## 🛠️ Stack

- **SvelteKit 2** + **Svelte 5** - Framework y UI
- **Tailwind CSS v4** - Styling
- **Skeleton UI** - Component library
- **Capacitor 6** - Wrapper nativo (Android)
- **TypeScript** - Type safety

## 📱 Features Completadas

**Fase 1 - Autenticación:**
- ✅ Login, registro, logout
- ✅ Persistencia de sesión
- ✅ Auto-refresh de tokens
- ✅ Layout responsive (TopBar + BottomNav)
- ✅ Profile page
- ✅ Toast notifications

**Fase 2 - Dashboard + Búsqueda + Contenedores:**
- ✅ Dashboard con estadísticas
- ✅ Búsqueda de cartas con autocomplete
- ✅ Gestión de contenedores/ubicaciones (CRUD)

## 🏗️ Estructura

```
src/
├── lib/
│   ├── api/          # Cliente API + types
│   ├── stores/       # Auth + UI stores
│   └── components/   # Componentes reutilizables
└── routes/
    ├── login/        # Página de login
    ├── register/     # Página de registro
    └── (app)/        # Rutas autenticadas
        ├── profile/
        ├── collection/ (placeholder)
        ├── search/     (placeholder)
        └── locations/  (placeholder)
```

## 🎯 Roadmap

- ✅ **Fase 0:** Setup (SvelteKit, Capacitor, Tailwind)
- ✅ **Fase 1:** Auth + Layout base
- ✅ **Fase 2:** Dashboard + Búsqueda + Contenedores
- 🚧 **Fase 3:** Colección (CRUD de items de biblioteca)
- 📅 **Fase 4:** Agregar cartas a la colección desde búsqueda
- 📅 **Fase 5:** Filtros avanzados y ordenamiento

## 🐛 Troubleshooting

### Android: "Webpage not available"

**Causa:** Firewall bloqueando puerto 5173.

**Solución:**
```bash
sudo ufw allow 5173/tcp
sudo ufw reload
```

Ver [ANDROID_SETUP.md](./ANDROID_SETUP.md) para más detalles.

### Vite no recarga cambios

```bash
rm -rf .svelte-kit node_modules/.vite
npm install
npm run dev
```

## 🔗 Backend

Este frontend se conecta al BFF (Backend for Frontend) que ya está implementado y corriendo en `localhost:8000`.

**Repositorio principal:** `/home/desarrollador/ProyectoMagicTCG/`

## 📄 Licencia

Ver licencia del proyecto principal.

---

**Versión:** 0.2.0
**Estado:** Fase 2 completada
**Última actualización:** 2026-02-09
