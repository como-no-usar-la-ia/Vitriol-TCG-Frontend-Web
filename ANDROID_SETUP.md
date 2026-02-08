# Configuración y Pruebas en Android

## 🚨 Error Común: `net::ERR_CONNECTION_REFUSED`

### Causa
El dispositivo Android no puede conectarse al servidor Vite porque:
1. El firewall de Linux bloquea conexiones entrantes al puerto 5173
2. Vite no estaba configurado para escuchar en todas las interfaces de red

### ✅ Solución Aplicada

#### 1. Configurar Vite para red local (HECHO)

**Archivo:** `vite.config.ts`

```typescript
server: {
  host: '0.0.0.0', // ✅ Escucha en todas las interfaces
  port: 5173,
  proxy: {
    '/api': { target: 'http://localhost:8000', changeOrigin: true },
    '/health': { target: 'http://localhost:8000', changeOrigin: true }
  }
}
```

#### 2. Configurar Capacitor para desarrollo (HECHO)

**Archivo:** `capacitor.config.ts`

```typescript
server: {
  androidScheme: 'https',
  url: 'http://192.0.2.13:5173', // Tu IP local
  cleartext: true
}
```

#### 3. Abrir el puerto en el firewall (PENDIENTE - __REDACTADO_AUTH__)

Ejecuta estos comandos en tu terminal:

```bash
# Verificar si ufw está activo
sudo ufw status

# Si está activo, permitir puerto 5173
sudo ufw allow 5173/tcp

# Reiniciar firewall
sudo ufw reload

# O, temporalmente para desarrollo, desactivar firewall
sudo ufw disable
```

**Alternativa con iptables:**

```bash
# Permitir puerto 5173
sudo iptables -I INPUT -p tcp --dport 5173 -j ACCEPT

# Guardar reglas (Ubuntu/Debian)
sudo netfilter-persistent save
```

---

## 📱 Pasos Completos para Android

### 1. Verificar tu IP local

```bash
hostname -I | awk '{print $1}'
```

Resultado actual: **192.0.2.13**

### 2. Iniciar el servidor de desarrollo

```bash
cd /home/desarrollador/ProyectoMagicTCG/frontend
npm run dev
```

Deberías ver:
```
VITE v6.4.1  ready in XXXms

➜  Local:   http://localhost:5173/
➜  Network: http://192.0.2.13:5173/
```

### 3. Verificar conectividad (desde tu máquina)

```bash
# Probar Vite
curl http://192.0.2.13:5173/

# Probar proxy al BFF
curl http://192.0.2.13:5173/health
```

Si ambos funcionan, el problema es el firewall.

### 4. Abrir firewall (ejecutar con sudo)

```bash
sudo ufw allow 5173/tcp
sudo ufw reload
```

### 5. Sincronizar con Android

```bash
npm run build
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap sync
```

### 6. Abrir en Android Studio

```bash
ANDROID_HOME=/home/desarrollador/Android/Sdk npx cap open android
```

### 7. Ejecutar en dispositivo/emulador

1. Espera a que Gradle sincronice
2. Selecciona tu dispositivo (físico o emulador)
3. Click en **Run** (triángulo verde)
4. La app debería cargar correctamente

---

## 🔧 Troubleshooting

### Error: "Webpage not available"

**Síntomas:**
- `net::ERR_CONNECTION_REFUSED`
- La página no carga en Android

**Verificaciones:**

1. **¿Vite está corriendo?**
   ```bash
   ps aux | grep "vite dev"
   ```

2. **¿Escucha en todas las interfaces?**
   ```bash
   netstat -tln | grep 5173
   # Debe mostrar: 0.0.0.0:5173 (no 127.0.0.1:5173)
   ```

3. **¿El firewall está bloqueando?**
   ```bash
   # Probar desde otra terminal
   curl http://192.0.2.13:5173/

   # Si falla, es el firewall
   sudo ufw allow 5173/tcp
   ```

4. **¿El dispositivo está en la misma red?**
   - Verifica que el dispositivo Android esté conectado a la misma WiFi
   - No funciona con datos móviles

5. **¿La IP cambió?**
   ```bash
   hostname -I
   # Si cambió, actualiza capacitor.config.ts y vuelve a sincronizar
   ```

### Error: "Failed to fetch" en requests API

**Causa:** El proxy de Vite no puede llegar al BFF.

**Solución:**
```bash
# Verificar que el BFF esté corriendo
docker ps | grep mtcg-bff

# Probar el BFF directamente
curl http://localhost:8000/health
```

### Hot Reload no funciona

**Causa:** Capacitor carga desde `build/` en lugar del servidor Vite.

**Solución:** Verifica que `capacitor.config.ts` tenga:
```typescript
server: {
  url: 'http://192.0.2.13:5173',
  cleartext: true
}
```

Y ejecuta `npx cap sync` después de cualquier cambio en `capacitor.config.ts`.

---

## 🏭 Configuración para Producción

Cuando termines el desarrollo y quieras crear un APK standalone:

### 1. Quitar servidor de desarrollo

**Archivo:** `capacitor.config.ts`

```typescript
const config: CapacitorConfig = {
  appId: 'com.mtcg.collection',
  appName: 'MTCG Collection',
  webDir: 'build',
  android: {
    allowMixedContent: false // ✅ Cambiar a false en producción
  },
  server: {
    androidScheme: 'https'
    // ❌ Quitar url y cleartext
  }
};
```

### 2. Configurar API real

**Archivo:** `src/lib/api/client.ts`

```typescript
// Cambiar de proxy relativo a URL absoluta
const BASE_URL = import.meta.env.PROD
  ? 'https://tu-api-produccion.com/api/v1'
  : '/api/v1';
```

### 3. Build y generar APK

```bash
# Build optimizado
npm run build

# Sincronizar con Android
npx cap sync

# Abrir en Android Studio
npx cap open android

# En Android Studio:
# Build → Generate Signed Bundle/APK → APK
# Sigue el wizard para firmar el APK
```

---

## 📊 Estado Actual

### Configuración Aplicada

- ✅ Vite configurado para `host: '0.0.0.0'`
- ✅ Capacitor con `server.url` apuntando a IP local
- ✅ Servidor corriendo en `192.0.2.13:5173`
- ✅ Proxy a BFF funcionando
- ⚠️ **Firewall pendiente** (requiere sudo)

### Siguiente Paso

**ACCIÓN REQUERIDA:** Abrir puerto 5173 en el firewall:

```bash
sudo ufw allow 5173/tcp
sudo ufw reload
```

O temporalmente para desarrollo:

```bash
sudo ufw disable
```

Después, en Android Studio:
1. Click en **Run**
2. La app debería cargar correctamente

---

## 🔗 Red y Conectividad

### Requisitos de Red

- Dispositivo Android y PC deben estar en la **misma red WiFi**
- Router debe permitir comunicación entre dispositivos (no modo "aislamiento de clientes")
- Firewall debe permitir puerto 5173

### Verificar Red del Dispositivo

En Android:
1. Configuración → WiFi → Información de red
2. Verifica que la IP sea `192.168.0.x` (misma subred)

### Alternativa: Usar Emulador

Si tienes problemas de red, el emulador de Android Studio siempre puede acceder a `10.0.2.2`:

```typescript
// En capacitor.config.ts para emulador
server: {
  url: 'http://10.0.2.2:5173',
  cleartext: true
}
```

`10.0.2.2` es la IP especial del emulador que apunta al `localhost` del host.

---

## 📚 Documentos Relacionados

- [README.md](./README.md) - Resumen del proyecto
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Guía de desarrollo
- `capacitor.config.ts` - Configuración de Capacitor
- `vite.config.ts` - Configuración de Vite
