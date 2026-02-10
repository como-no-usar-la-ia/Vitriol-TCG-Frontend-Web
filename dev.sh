#!/bin/bash
# Script para desarrollo del frontend móvil
# Uso: ./dev.sh [comando]
# Comandos: start | sync | android | build | clean

set -e  # Salir si hay errores

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para mensajes
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

# Configurar Android SDK
setup_android_sdk() {
    log_info "Configurando Android SDK..."

    # Detectar ubicación del Android SDK
    if [ -d "$HOME/Android/Sdk" ]; then
        export ANDROID_HOME="$HOME/Android/Sdk"
    elif [ -d "$HOME/Library/Android/sdk" ]; then
        export ANDROID_HOME="$HOME/Library/Android/sdk"
    elif [ -d "/opt/android-sdk" ]; then
        export ANDROID_HOME="/opt/android-sdk"
    else
        log_error "Android SDK no encontrado."
        log_error "Instálalo desde Android Studio o descárgalo de:"
        log_error "https://developer.android.com/studio"
        exit 1
    fi

    # Configurar variables de entorno
    export ANDROID_SDK_ROOT="$ANDROID_HOME"
    export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin:$PATH"

    log_success "Android SDK: $ANDROID_HOME"
}

# Cargar NVM
load_nvm() {
    log_info "Cargando NVM..."
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    if ! command -v nvm &> /dev/null; then
        log_error "NVM no está instalado. Instálalo desde: https://github.com/nvm-sh/nvm"
        exit 1
    fi

    # Usar Node 22 (definido en .nvmrc)
    log_info "Cambiando a Node 22..."
    nvm use 22 || {
        log_warning "Node 22 no está instalado. Instalando..."
        nvm install 22
        nvm use 22
    }

    log_success "Node $(node -v) | npm $(npm -v)"
}

# Verificar dependencias instaladas
check_dependencies() {
    log_info "Verificando dependencias..."
    if [ ! -d "node_modules" ]; then
        log_warning "Dependencias no instaladas. Ejecutando npm install..."
        npm install
    fi
    log_success "Dependencias OK"
}

# Iniciar servidor de desarrollo
start_dev_server() {
    log_info "Iniciando servidor de desarrollo Vite..."
    log_info "El servidor estará disponible en:"
    log_info "  - Local:     http://localhost:5173"
    log_info "  - Emulador:  http://10.0.2.2:5173"
    log_info ""
    log_warning "Presiona Ctrl+C para detener el servidor"
    log_info ""
    npm run dev
}

# Sincronizar con Capacitor
sync_capacitor() {
    log_info "Construyendo aplicación web..."
    npm run build

    log_info "Sincronizando con Capacitor Android..."
    npx cap sync android

    log_success "Sincronización completa"
    log_info ""
    log_info "Ahora puedes:"
    log_info "  1. Abrir Android Studio: android/"
    log_info "  2. O ejecutar: ./dev.sh android"
}

# Ejecutar en Android
run_android() {
    log_info "Construyendo y ejecutando en Android..."
    npm run build
    npx cap sync android

    log_info "Abriendo en Android (emulador o dispositivo)..."
    npx cap run android
}

# Build para producción
build_production() {
    log_info "Construyendo para producción..."
    npm run build

    log_info "Sincronizando con Android..."
    npx cap sync android

    log_info "Compilando APK de release..."
    cd android && ./gradlew assembleRelease

    log_success "Build completo"
    log_info "APK generado en: android/app/build/outputs/apk/release/"
}

# Limpiar builds y cache
clean_all() {
    log_warning "Limpiando builds y cache..."

    # Limpiar Vite
    rm -rf .svelte-kit build

    # Limpiar Gradle
    if [ -d "android" ]; then
        cd android && ./gradlew clean && cd ..
    fi

    log_success "Limpieza completa"
}

# Mostrar ayuda
show_help() {
    echo ""
    echo "🚀 Script de desarrollo para MTCG Frontend Móvil"
    echo ""
    echo "Uso: ./dev.sh [comando]"
    echo ""
    echo "Comandos disponibles:"
    echo "  start    - Iniciar servidor de desarrollo Vite (hot-reload)"
    echo "  sync     - Construir y sincronizar con Capacitor Android"
    echo "  android  - Construir, sincronizar y ejecutar en Android"
    echo "  build    - Build de producción + APK release"
    echo "  clean    - Limpiar builds y cache"
    echo "  help     - Mostrar esta ayuda"
    echo ""
    echo "Ejemplos:"
    echo "  ./dev.sh start          # Desarrollo web (localhost:5173)"
    echo "  ./dev.sh sync           # Sincronizar cambios con Android"
    echo "  ./dev.sh android        # Probar en emulador/dispositivo"
    echo ""
    echo "Flujo típico de desarrollo:"
    echo "  1. ./dev.sh start       # Terminal 1: servidor dev"
    echo "  2. Editar código web"
    echo "  3. ./dev.sh sync        # Terminal 2: cuando quieras probar en Android"
    echo "  4. Abrir Android Studio y Run"
    echo ""
    echo "Nota: Este script usa Node 22 via nvm (.nvmrc)"
    echo ""
}

# Main
main() {
    cd "$(dirname "$0")"  # Ir al directorio del script

    load_nvm

    COMMAND=${1:-help}

    # Setup Android SDK solo para comandos que lo necesitan
    case $COMMAND in
        sync|android|build)
            setup_android_sdk
            ;;
    esac

    case $COMMAND in
        start)
            check_dependencies
            start_dev_server
            ;;
        sync)
            check_dependencies
            sync_capacitor
            ;;
        android)
            check_dependencies
            run_android
            ;;
        build)
            check_dependencies
            build_production
            ;;
        clean)
            clean_all
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            log_error "Comando desconocido: $COMMAND"
            show_help
            exit 1
            ;;
    esac
}

main "$@"
