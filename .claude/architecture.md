# .claude/architecture.md — frontend/
# Mapa de abstracciones reutilizables de ESTE repo.
# El agente lee esto ANTES de crear código nuevo para evitar duplicación.
# Generado por discover-project — 2026-09-29 (VIT-27 K3a), verificado contra código.

## Patrones base

| Patrón | Ubicación | Cuándo usar |
|--------|-----------|-------------|
| `config` | `src/lib/config.ts:10` | Única fuente de config pública: `apiUrl` (PUBLIC_API_URL, default '/api/v1'), flags de features, `appVersion` |
| `api` (cliente HTTP) | `src/lib/api/client.ts:146` | TODA llamada al BFF de producción. Adjunta tokens, refresh automático (`doRefresh` :64), parseo de errores (`parseError` :24). Helpers: `isNetworkError` :165, `isUnauthorizedError` :180, `getErrorMessage` :184, `getErrorType` :199 |
| Token session | `src/lib/api/client.ts:11` (`setTokens`) | Tokens en memoria + localStorage (`mtcg_access_token` / `mtcg_refresh_token`). No leer localStorage directo fuera del flujo auth |
| `authStore` | `src/lib/stores/auth.ts:28` | Login/logout/registro/inicialización. Derivados: `isAuthenticated` :150, `currentUser` :155, `authLoading` :157, `authInitialized` :159 |
| `libraryStore` | `src/lib/stores/library.ts:42` | CRUD de colección + paginación + filtros (derivados :243-247) |
| `deckStore` | `src/lib/stores/deck.ts:41` | Mazos, ítems de mazo y stats (derivados :217-221) |
| `searchStore` | `src/lib/stores/search.ts:38` | Búsqueda semántica con scope 'collection' / 'catalog' (:10) |
| `uiStore` | `src/lib/stores/ui.ts:91` | Toasts y estado de UI global. Helpers `showSuccess` :94, `showError` :97 |
| `ocrApi` (server) | `src/lib/api/ocr.ts:85` | OCR vía BFF: `extractText` :51, `checkOCRHealth` :75 |
| `ocr` (client-side) | `src/lib/utils/ocr.ts:46` | OCR local con tesseract.js: progreso (`OCRProgress` :21), candidatos (`OCRResult` :10) |
| `haptics` | `src/lib/utils/haptics.ts:38` | Feedback háptico Capacitor. Patrones predefinidos: `hapticPatterns` :173 |
| `cropToCardRegion` | `src/lib/utils/image-crop.ts:20` | Recorte de foto a región de carta antes de OCR |
| Componentes UI base | `src/lib/components/ui/` — Toast, ConfirmModal, DeleteConfirmModal, EmptyState, ErrorMessage, LoadingSpinner, LoadingState, Pagination, SearchBar, Skeleton | Cualquier UI genérica: revisar acá ANTES de crear un componente nuevo |
| Auth guard | `src/routes/+layout.svelte:17-31` | `publicPaths` ['/login','/register'] :17; `loadFromStorage` en onMount :20; redirect a /login si !isAuthenticated :29, a / si ya autenticado :31 |
| Config SPA | `src/routes/+layout.ts` (`ssr = false`, `prerender = false`) + `svelte.config.js` (adapter-static, fallback index.html) | Es una SPA pura: nada de código solo-servidor en load() |
| Proxy dev | `vite.config.ts` (proxy `/api` y `/health` → http://localhost:8000) | Dev sin CORS; en producción '/api/v1' es relativo vía nginx |

## Estructura de módulos

```
frontend/
├── src/
│   ├── lib/
│   │   ├── api/            # client.ts (wrapper fetch + tokens), search.ts, ocr.ts, types.ts (ApiError)
│   │   ├── stores/         # auth, library, deck, search, ui (Svelte stores + derived)
│   │   ├── components/
│   │   │   ├── ui/         # genéricos (10): Toast, modales, EmptyState, Skeleton, Pagination...
│   │   │   ├── layout/     # TopBar, BottomNav, Drawer
│   │   │   ├── collection/ # ItemCard, ItemFormModal, Filters, CollectionStats, SwipeableItem, ...
│   │   │   ├── deck/       # DeckCard, DeckFormModal, DeckStats
│   │   │   ├── location/   # LocationCard, LocationFormModal
│   │   │   ├── scan/       # ScannerView, ScanOverlay, CaptureControls, CardMatchList, QuickAddForm, ScanResultModal
│   │   │   └── search/     # CatalogResultCard, CollectionResultCard, GameFilter, ScopeSelector, SimilarityBadge
│   │   └── utils/          # camera (CaptureResult :11), haptics, image-crop, ocr
│   └── routes/
│       ├── +layout.svelte  # guard de auth + Toast global
│       ├── (app)/          # rutas autenticadas: '', collection/[id], decks/[id], locations/[id], search, scan, profile
│       ├── login/ register/ forgot-password/ reset-password/ verify-email/
│       └── test-*/         # tooling de dev (auth, errors, haptics, loading, scan, toast)
├── android/                # Capacitor 8 (capacitor.config.ts: appId com.mtcg.collection, webDir build/)
├── scripts/postinstall.sh  # parche build.gradle de @capgo/camera-preview (AGP 9+)
└── dev.sh                  # start | sync | android | build | clean (ver DESARROLLO.md)
```

## Anti-patrones

- NO llamar `fetch()` directo desde rutas de producto → usar `$lib/api` (client.ts centraliza tokens/refresh/errores). Excepción conocida: páginas `test-*` (tooling de dev).
- NO hardcodear la URL del BFF → `config.apiUrl` (src/lib/config.ts:10). El default relativo '/api/v1' depende del proxy/nginx.
- NO duplicar estado de sesión ni leer localStorage suelto → `authStore` y sus deriveds.
- NO crear modal/toast/spinner/empty-state nuevos sin revisar `src/lib/components/ui/` (ya hay 10 genéricos).
- NO escribir código que dependa de SSR: `ssr = false` y adapter-static con fallback (SPA pura).
- Warnings de svelte-check en código NUEVO se tratan como errores (CLAUDE.md), aunque el repo arrastre 31 warnings preexistentes (2026-09-29).

## Notas

- Tests: no hay suite en este repo. El gate estático es `npm run check` (svelte-check; 2026-09-29: 0 errors / 31 warnings preexistentes). Sin tests ejecutados un cambio NO está validado — declararlo en el MR.
- Cambios de UI de producción: `npm run build && npx cap sync android` (o `./dev.sh sync`) antes de probar en Capacitor; `webDir` es `build/`.
- El routing profundo lo resuelve el fallback `index.html` del adapter-static (nginx sirve la SPA).
