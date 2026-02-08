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

## 📚 Documentación

- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - Guía completa de desarrollo, arquitectura, y roadmap
- **[ANDROID_SETUP.md](./ANDROID_SETUP.md)** - Configuración y troubleshooting para Android

## 🛠️ Stack

- **SvelteKit 2** + **Svelte 5** - Framework y UI
- **Tailwind CSS v4** - Styling
- **Skeleton UI** - Component library
- **Capacitor 6** - Wrapper nativo (Android)
- **TypeScript** - Type safety

## 📱 Features (Fase 1)

✅ Autenticación (login, registro, logout)
✅ Persistencia de sesión
✅ Auto-refresh de tokens
✅ Layout responsive (TopBar + BottomNav)
✅ Profile page
✅ Toast notifications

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
- 🚧 **Fase 2:** Colección (CRUD de items)
- 📅 **Fase 3:** Búsqueda de cartas
- 📅 **Fase 4:** Ubicaciones físicas
- 📅 **Fase 5:** Dashboard con stats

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

**Versión:** 0.1.0
**Estado:** Fase 1 completada
**Última actualización:** 2026-02-08
