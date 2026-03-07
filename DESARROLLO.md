# Guía de Desarrollo - MTCG Frontend Móvil

Aplicación móvil híbrida con **SvelteKit + Capacitor** para gestión de colecciones de TCG.

---

## 📋 Requisitos Previos

- **Node.js 22+** (gestionado con nvm, ver `.nvmrc`)
- **Android Studio** con Android SDK instalado en `~/Android/Sdk`
- **Java 21** (embebido en Android Studio: `/home/desarrollador/android-studio/jbr`)
- **nvm** (Node Version Manager) v0.40.1+

### Verificar instalación

```bash
# Verificar nvm
nvm --version

# Verificar Node (debe ser 22.x)
node --version

# Verificar npm
npm --version

# Verificar Android Studio JDK
/home/desarrollador/android-studio/jbr/bin/java -version  # Debe ser 21.x

# Verificar Android SDK
ls ~/Android/Sdk  # Debe mostrar: build-tools, platform-tools, platforms, etc.
```

### ⚙️ Configuración Automática del Android SDK

El script `dev.sh` **configura automáticamente** el Android SDK cuando ejecutas comandos relacionados con Android (`sync`, `android`, `build`).

**No necesitas hacer nada manual**, pero si quieres tener estas variables de entorno disponibles globalmente en tu terminal:

```bash
# Opción 1: Cargar manualmente cuando lo necesites
source /home/desarrollador/ProyectoMagicTCG/frontend/.android-env

# Opción 2: Agregar a tu .bashrc (permanente)
echo 'source /home/desarrollador/ProyectoMagicTCG/frontend/.android-env' >> ~/.bashrc
source ~/.bashrc
```

---

## 🚀 Script de Desarrollo Rápido

Hemos creado un script `dev.sh` que automatiza todo el flujo de desarrollo:

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend

# Ver todos los comandos disponibles
./dev.sh help

# Iniciar servidor de desarrollo (hot-reload web)
./dev.sh start

# Sincronizar cambios con Android
./dev.sh sync

# Ejecutar en emulador/dispositivo Android
./dev.sh android

# Build de producción
./dev.sh build

# Limpiar cache y builds
./dev.sh clean
```

---

## 🔄 Flujo de Desarrollo Completo (Paso a Paso)

### 1️⃣ **Primera vez - Configuración inicial**

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend

# Cargar nvm en tu sesión
source ~/.nvm/nvm.sh

# Instalar/usar Node 22 (definido en .nvmrc)
nvm install 22
nvm use 22

# Instalar dependencias
npm install

# Sincronizar con Capacitor por primera vez
npm run build
npx cap sync android
```

### 2️⃣ **Desarrollo diario (Recomendado)**

```bash
# Terminal 1: Servidor de desarrollo con hot-reload
./dev.sh start

# Terminal 2 (cuando quieras probar en Android):
# Conectar dispositivo por USB y ejecutar:
~/Android/Sdk/platform-tools/adb reverse tcp:5173 tcp:5173
./dev.sh android
```

### 3️⃣ **Desarrollo Web (Browser únicamente)**

Para desarrollar solo la interfaz web sin Android:

```bash
# Terminal 1: Servidor de desarrollo
./dev.sh start
# O manualmente:
npm run dev
```

Abre el navegador en: **http://localhost:5173**

- ✅ Hot-reload automático
- ✅ Cambios en tiempo real
- ✅ DevTools del navegador

### 3️⃣ **Desarrollo Móvil (con Android)**

#### **Opción A: Servidor dev en vivo (Recomendado)**

Esta es la forma más rápida para desarrollo activo:

```bash
# Terminal 1: Mantener servidor dev corriendo
./dev.sh start

# Terminal 2: Cuando hagas cambios y quieras probar en Android
./dev.sh sync

# Abrir Android Studio
# File > Open > /home/desarrollador/ProyectoMagicTCG/frontend/android
# Click Run ▶️
```

**Ventaja:** Los cambios de código se reflejan al refrescar la app (no rebuild completo)

#### **Opción B: Todo-en-uno desde terminal**

```bash
# Build + Sync + Abrir en emulador (automático)
./dev.sh android
```

### 4️⃣ **Sincronizar Cambios con Android**

Cuándo necesitas sincronizar:
- ✅ Después de instalar/actualizar plugins de Capacitor
- ✅ Después de cambiar `capacitor.config.ts`
- ✅ Cuando quieras probar cambios en el emulador/dispositivo
- ❌ NO necesitas sincronizar en cada cambio de código (usa servidor dev)

```bash
# Opción 1: Con script
./dev.sh sync

# Opción 2: Manual
npm run build
npx cap sync android
```

---

## 🏗️ Arquitectura del Proyecto

### Estructura de Archivos

```
frontend/
├── src/                          # Código fuente SvelteKit
│   ├── routes/                   # Rutas de la app (páginas)
│   │   ├── (auth)/              # Grupo de rutas autenticadas
│   │   │   ├── dashboard/       # Dashboard principal
│   │   │   ├── search/          # Búsqueda de cartas
│   │   │   ├── collection/      # Colección del usuario
│   │   │   └── locations/       # Gestión de ubicaciones
│   │   ├── login/               # Login
│   │   └── register/            # Registro
│   ├── lib/                     # Librerías compartidas
│   │   ├── api/                 # Cliente API HTTP
│   │   ├── stores/              # Stores de Svelte
│   │   └── components/          # Componentes reutilizables
│   └── app.html                 # Template HTML base
├── static/                      # Archivos estáticos (imágenes, etc.)
├── android/                     # Proyecto Android nativo (Capacitor)
│   ├── app/                     # Módulo de la app Android
│   │   ├── build.gradle         # Configuración del build
│   │   └── src/main/            # Código Android
│   ├── gradle.properties        # Propiedades Gradle (JDK, etc.)
│   └── variables.gradle         # Versiones de Android SDK
├── build/                       # Build de producción (generado)
├── .svelte-kit/                 # Cache de SvelteKit (generado)
├── capacitor.config.ts          # Configuración de Capacitor
├── vite.config.ts               # Configuración de Vite
├── package.json                 # Dependencias npm
├── .nvmrc                       # Versión de Node (22)
├── dev.sh                       # Script de desarrollo ⭐
└── DESARROLLO.md                # Este archivo
```

### Flujo de Datos

```
Usuario → SvelteKit (Frontend) → API BFF (Backend) → Microservicios
                                      ↓
                                   Redis Cache
                                   PostgreSQL
                                   NATS Events
```

---

## 📱 Configuración de Capacitor

### `capacitor.config.ts`

```typescript
{
  appId: 'com.mtcg.collection',
  appName: 'MTCG Collection',
  webDir: 'build',  // Salida del build de SvelteKit
  server: {
    url: 'http://10.0.2.2:5173',  // Servidor dev para emulador
    cleartext: true,               // Permite HTTP en dev
    androidScheme: 'https'
  }
}
```

**IPs importantes:**
- `localhost:5173` - Tu máquina host
- `10.0.2.2:5173` - Desde emulador Android → tu host
- `192.168.x.x:5173` - Desde dispositivo físico en misma red

### Servidor de Desarrollo vs Producción

| Modo | Build | URL | Uso |
|------|-------|-----|-----|
| **Dev** | No necesario | `http://10.0.2.2:5173` | Desarrollo con hot-reload |
| **Producción** | `npm run build` | Assets locales en APK | APK final |

---

## 🔧 Configuración de Android

### Variables importantes (`android/variables.gradle`)

```gradle
ext {
    minSdkVersion = 22        // Android 5.0 Lollipop (mínimo)
    compileSdkVersion = 36    // Android 15 (Vanilla Ice Cream)
    targetSdkVersion = 36     // Android 15
}
```

### Configuración de Gradle (`android/gradle.properties`)

```properties
# Usar JDK de Android Studio (Java 21) solo para este proyecto
org.gradle.java.home=/home/desarrollador/android-studio/jbr

# Memoria para Gradle
org.gradle.jvmargs=-Xmx1536m
```

**Nota:** Tu Java 8 global NO se ve afectado. Solo este proyecto usa Java 21.

---

## 🛠️ Comandos npm Disponibles

```bash
# Desarrollo web
npm run dev              # Servidor dev Vite (localhost:5173)
npm run build            # Build de producción
npm run preview          # Preview del build

# Verificación de código
npm run check            # Type-check con svelte-check

# Capacitor
npx cap sync android     # Sincronizar web → Android
npx cap run android      # Build + Sync + Run en emulador
npx cap open android     # Abrir proyecto en Android Studio
```

---

## 🐛 Troubleshooting

### ❌ Error: "Gradle requires JVM 17 or later"

**Solución:** Ya está configurado en `gradle.properties`:
```properties
org.gradle.java.home=/home/desarrollador/android-studio/jbr
```

Si persiste:
```bash
# Verificar que Android Studio tenga JDK 21
/home/desarrollador/android-studio/jbr/bin/java -version
```

---

### ❌ Error: "NVM command not found"

**Solución:**
```bash
# Cargar nvm en tu sesión actual
source ~/.nvm/nvm.sh

# Agregar a tu .bashrc para que cargue automáticamente
echo 'export NVM_DIR="$HOME/.nvm"' >> ~/.bashrc
echo '[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"' >> ~/.bashrc
```

---

### ❌ Error: "ERR_CONNECTION_REFUSED (10.0.2.2:5173)"

**Causas posibles:**

1. **Servidor dev no está corriendo**
   ```bash
   # Terminal 1: Iniciar servidor
   ./dev.sh start
   ```

2. **Firewall bloqueando puerto 5173**
   ```bash
   # Verificar firewall
   sudo ufw status

   # Permitir puerto 5173
   sudo ufw allow 5173/tcp
   ```

3. **Capacitor no sincronizado**
   ```bash
   ./dev.sh sync
   ```

4. **Red corporativa con proxy (Fortinet)**
   - El firewall corporativo puede bloquear la conexión
   - Solución: Usar dispositivo físico por USB en lugar de emulador
   ```bash
   # Habilitar depuración USB en el dispositivo
   # Conectar por USB
   adb devices  # Verificar que aparece
   ./dev.sh android
   ```

---

### ❌ Error: "Build failed - Duplicate class kotlin..."

**Solución:** Ya está configurado en `android/app/build.gradle`:
```gradle
configurations.all {
    resolutionStrategy {
        force 'org.jetbrains.kotlin:kotlin-stdlib:1.9.0'
    }
}
```

---

### ❌ El emulador está muy lento

**Opciones:**

1. **Habilitar KVM (virtualización de hardware)**
   ```bash
   # Verificar soporte KVM
   egrep -c '(vmx|svm)' /proc/cpuinfo  # Debe ser > 0

   # Instalar KVM
   sudo apt install qemu-kvm
   sudo usermod -aG kvm $USER
   # Cerrar sesión y volver a entrar
   ```

2. **Usar dispositivo físico**
   - Más rápido que emulador
   - Habilitar "Depuración USB" en opciones de desarrollador
   - Conectar por USB
   - Ejecutar: `./dev.sh android`

---

### ❌ Cambios de código no se reflejan en la app

**Posibles causas:**

1. **Usando build en lugar de servidor dev**
   - ❌ No hagas: `./dev.sh sync` en cada cambio
   - ✅ Sí mantén: `./dev.sh start` corriendo

2. **Cache del navegador en WebView**
   - Solución: En la app, Settings → Clear cache
   - O fuerza refresh: Cerrar y abrir app

3. **Build antiguo en assets**
   ```bash
   # Limpiar y rebuild
   ./dev.sh clean
   ./dev.sh sync
   ```

---

## 📦 Workflow de Release (Producción)

### Build de APK de Release

```bash
# Opción 1: Con script
./dev.sh build

# Opción 2: Manual
npm run build
npx cap sync android
cd android
./gradlew assembleRelease

# APK generado en:
# android/app/build/outputs/apk/release/app-release-unsigned.apk
```

### Firmar APK (para publicar en Play Store)

```bash
cd android

# Generar keystore (solo primera vez)
keytool -genkey -v -keystore mtcg-release.keystore \
  -alias mtcg -keyalg RSA -keysize 2048 -validity 10000

# Configurar signing en android/app/build.gradle
# (Ver documentación de Android: https://developer.android.com/studio/publish/app-signing)

# Build de release firmado
./gradlew assembleRelease

# APK firmado:
# android/app/build/outputs/apk/release/app-release.apk
```

---

## 🔥 Tips de Desarrollo

### 1. **Desarrollo Eficiente**

```bash
# Terminal 1 (dejar corriendo)
./dev.sh start

# Terminal 2 (para Git, etc.)
git status
git add .
git commit -m "feat: nueva funcionalidad"
```

### 2. **Hot Reload en Android**

Mientras `./dev.sh start` esté corriendo:
1. Haz cambios en el código
2. Guarda el archivo
3. En el emulador/dispositivo: **Pull-to-refresh** en la app
4. ¡Los cambios aparecen sin rebuild!

### 3. **Debugging con Chrome DevTools**

```bash
# Abrir Chrome
chrome://inspect

# Seleccionar el WebView de tu app
# ¡Tienes acceso completo a DevTools!
```

### 4. **Ver logs de Android**

```bash
# Ver todos los logs
adb logcat

# Filtrar por tu app
adb logcat | grep "Capacitor"

# Limpiar logs
adb logcat -c
```

### 5. **Reiniciar servidor dev rápidamente**

```bash
# Ctrl+C para detener
# Luego:
./dev.sh start
```

---

## 📚 Recursos Adicionales

- **SvelteKit Docs:** https://kit.svelte.dev/docs
- **Capacitor Docs:** https://capacitorjs.com/docs
- **Vite Docs:** https://vitejs.dev/guide
- **Android Docs:** https://developer.android.com

---

## 🎯 Checklist de Desarrollo Diario

### Cada vez que empieces a trabajar:

- [ ] `source ~/.nvm/nvm.sh` (si no carga automáticamente)
- [ ] `cd /home/desarrollador/ProyectoMagicTCG/frontend`
- [ ] `./dev.sh start` (Terminal 1 - dejar corriendo)
- [ ] Abrir Android Studio (opcional, solo si vas a probar en móvil)

### Antes de hacer commit:

- [ ] `npm run check` (type-check)
- [ ] `./dev.sh sync` (verificar que sincroniza sin errores)
- [ ] Probar en emulador/dispositivo

### Antes de PR/Merge:

- [ ] `./dev.sh build` (verificar que el build de release funciona)
- [ ] Probar APK de release en dispositivo real

---

## 📞 Soporte

¿Problemas? Revisa:
1. Este archivo (`DESARROLLO.md`)
2. `./dev.sh help`
3. Logs de Gradle: `android/build/reports/`
4. Docs de Capacitor: https://capacitorjs.com/docs/troubleshooting

---

**Última actualización:** 2026-02-17
**Stack:** SvelteKit 2 + Capacitor 8 + Node 22 + Android SDK 36

---

## 🔍 Búsqueda Semántica (2026-02-17)

**Estado: UI ✅ | Backend ❌ no funciona**

### Archivos nuevos

| Archivo | Descripción |
|---------|-------------|
| `src/lib/api/search.ts` | Módulo API: `searchCatalogSemantic()`, `searchMyCollection()`, `fetchGames()` |
| `src/lib/stores/search.ts` | Store reactivo con query, scope, gameId, results, loading, error |
| `src/lib/components/search/ScopeSelector.svelte` | Segmented control "Mi Colección" / "Catálogo" |
| `src/lib/components/search/GameFilter.svelte` | Pills horizontales por juego |
| `src/lib/components/search/SimilarityBadge.svelte` | Badge % similitud (verde/amarillo/rojo) |
| `src/lib/components/search/CatalogResultCard.svelte` | Card para resultados de catálogo |
| `src/lib/components/search/CollectionResultCard.svelte` | Card para resultados de colección con printings |

### Tipos agregados en `src/lib/api/types.ts`

- `SemanticSearchResult`, `SemanticSearchResponse` — resultados catálogo global
- `CollectionPrinting`, `CollectionSearchResult`, `CollectionSearchResponse` — resultados colección

### Endpoints BFF que usa

| Endpoint | Scope | Estado |
|----------|-------|--------|
| `GET /search/semantic?q=...` | Catálogo | ❌ roto (devuelve vacío) |
| `GET /search/my-collection?q=...` | Mi Colección | ❌ roto (devuelve vacío) |

### Nota

La UI de `/search` está completa y funcional (search bar, scope selector, game filter, grid de resultados, estados loading/empty/error). El problema es que el backend Vector Indexer no devuelve resultados útiles — la causa exacta está sin investigar.
