# ⚠️ Archivo educativo — no usar en producción

Este repositorio se publica **tal como quedó**, como parte de la colección
[«Cómo NO usar la IA»](https://github.com/como-no-usar-la-ia): un museo de
anti-patrones sobre lo que ocurre cuando un sistema grande queda en manos de
agentes de IA sin los controles adecuados.

- **No lo uses en producción.** Credenciales, hosts y datos personales fueron
  reemplazados por placeholders, así que lo más probable es que no funcione.
- **Sin soporte ni mantenimiento.** Las ramas y el historial se conservan a propósito.
- Licencia: [AGPL-3.0](LICENSE). Las marcas y los materiales de terceros
  pertenecen a sus dueños.

---

# MTCG Frontend Mobile

Aplicación móvil híbrida con **SvelteKit + Capacitor** para gestión de colecciones de TCG.

## 🚀 Quick Start

```bash
# Desarrollo web (hot-reload)
./dev.sh start

# Build + deploy a Android (dispositivo físico)
./dev.sh android

# Ver todas las opciones
./dev.sh help
```

## 📋 Estado del Proyecto

**Fase 4 Completada** - Auth + Dashboard + Búsqueda + Colección CRUD + Ubicaciones CRUD

| Feature | Estado |
|---------|--------|
| Autenticación (Login/Register) | ✅ |
| Dashboard con stats | ✅ |
| Búsqueda de cartas + autocomplete | ✅ |
| Colección CRUD completa | ✅ |
| Infinite scroll | ✅ |
| Swipe-to-delete | ✅ |
| Edición inline de cantidad | ✅ |
| Filtros (condición, foil, ubicación) | ✅ |
| Ubicaciones/Contenedores CRUD | ✅ |
| Asignación de items a contenedores | ✅ |

## 🛠️ Stack Tecnológico

- **SvelteKit 2.x** - Framework web
- **Capacitor 8.0.2** - Wrapper nativo Android
- **Node 22** - Runtime (gestionado con nvm)
- **TailwindCSS** - Styling
- **Lucide Svelte** - Iconos

## 📱 Configuración de Dispositivo Android

### Opción 1: Dispositivo Físico (Recomendado)

1. **En el teléfono:**
   - Ve a **Ajustes → Acerca del teléfono**
   - Toca **Número de compilación** 7 veces
   - Ve a **Ajustes → Opciones de desarrollador**
   - Activa **Depuración USB**

2. **En la PC:**
   ```bash
   # Verificar conexión
   ~/Android/Sdk/platform-tools/adb devices

   # Configurar port forwarding (necesario para desarrollo)
   ~/Android/Sdk/platform-tools/adb reverse tcp:5173 tcp:5173

   # Deploy
   ./dev.sh android
   ```

### Opción 2: Emulador Android

```bash
# Listar emuladores disponibles
~/Android/Sdk/emulator/emulator -list-avds

# Iniciar emulador (reemplazar "Medium_Phone" con tu AVD)
~/Android/Sdk/emulator/emulator -avd Medium_Phone &

# Esperar 30-60 segundos, luego deploy
./dev.sh android
```

## 🔧 Requisitos Previos

- **Node.js 22+** (instalado con nvm, ver `.nvmrc`)
- **Android Studio** con Android SDK
- **Java 21** (embebido en Android Studio)

El script `dev.sh` configura automáticamente todo.

## 📚 Documentación

- **[DESARROLLO.md](./DESARROLLO.md)** - Guía completa de desarrollo
- **[SESION_2026-02-09.md](./SESION_2026-02-09.md)** - Log de cambios actualización Capacitor 8

## 🔑 Credenciales de Prueba

- **Email:** `test@example.com`
- **Password:** `__REDACTADO_PASSWORD__`

## 🌐 Configuración de Red

| Ambiente | URL | Notas |
|----------|-----|-------|
| Desarrollo | `http://localhost:5173` | Con ADB reverse |
| Backend BFF | `http://localhost:8000` | Proxy automático vía Vite |

**ADB Reverse:** Redirige `localhost:5173` del teléfono → PC. Configurado automáticamente en `dev.sh android`.

## 📁 Estructura

```
frontend/
├── src/
│   ├── lib/
│   │   ├── api/          # Cliente API + tipos
│   │   ├── stores/       # Stores Svelte (auth, library, ui)
│   │   └── components/   # Componentes reutilizables
│   └── routes/           # Páginas SvelteKit
├── android/              # Proyecto Android nativo
├── dev.sh                # Script de desarrollo
├── capacitor.config.ts   # Config Capacitor
└── vite.config.ts        # Config Vite + proxy
```

## 🐛 Troubleshooting

### App muestra "Webpage not available"

```bash
# Verificar que Vite está corriendo
curl http://localhost:5173

# Verificar ADB reverse
~/Android/Sdk/platform-tools/adb reverse --list

# Reconfigurar si es necesario
~/Android/Sdk/platform-tools/adb reverse tcp:5173 tcp:5173
```

### Emulador queda offline

Usar dispositivo físico o iniciar el emulador manualmente primero:

```bash
~/Android/Sdk/emulator/emulator -avd <AVD_NAME> &
# Esperar a que esté completamente iniciado
~/Android/Sdk/platform-tools/adb devices  # Debe mostrar "device", no "offline"
./dev.sh android
```

### Warnings de Svelte en build

Los warnings sobre `$derived()` y accesibilidad son conocidos y están documentados. No afectan funcionalidad.

---

**Última actualización:** 2026-02-09
**Versión:** 0.2.0
**Estado:** Fase 4 completa, testing funcional verificado en dispositivo físico
