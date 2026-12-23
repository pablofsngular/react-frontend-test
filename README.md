# MobileStore — Prueba Técnica Front-End (React)

Miniaplicación **SPA (Single Page Application)** para explorar y comprar dispositivos móviles, desarrollada de forma evolutiva con **React + JavaScript (ES6+) + Vite + CSS Modules**.

## Vistas de la aplicación

Respetando estrictamente la restricción de **2 únicas vistas** con enrutado en cliente (sin SSR ni MPA):

1. **PLP — Product List Page (`/`):**
   - Grid adaptativo de **máximo 4 dispositivos por fila** (`4 → 3 → 2 → 1` según resolución).
   - Tarjetas con imagen, marca, modelo y precio formateado.
   - Buscador en tiempo real (`SEARCH`) por **marca y modelo** (insensible a mayúsculas y acentos, compatible con búsquedas combinadas).
   - Estados visibles de carga (skeleton + aviso de *cold start* en Render), error con reintento y vacío/sin resultados.
2. **PDP — Product Details Page (`/product/:id`):**
   - Layout responsive en **2 columnas**: imagen del producto a la izquierda; ficha técnica (`DESCRIPTION`) y configuración/compra (`ACTIONS`) a la derecha.
   - Ficha con los **11 atributos requeridos**: Marca, Modelo, Precio, CPU, RAM, Sistema Operativo, Resolución de pantalla, Batería, Cámaras, Dimensiones y Peso.
   - Selectores accesibles de **Almacenamiento** y **Colores**, botón **Añadir** conectado a `POST /api/cart` y enlace para volver al listado.
3. **Cabecera común (`Header`):**
   - Logo y título clicables hacia `/`.
   - *Breadcrumbs* dinámicos (`Catálogo` en PLP y `Catálogo / Marca Modelo` en PDP).
   - Contador de ítems del carrito a la derecha, persistido entre vistas, recargas y pestañas.

---

## Stack tecnológico

- **UI y enrutado:** React 19, React Router DOM 7, JavaScript ES6+.
- **Build y desarrollo:** Vite 6.
- **Estilos:** CSS Modules + variables CSS (design tokens) sin dependencias externas.
- **Calidad y testing:** ESLint 9 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`), Vitest 3, React Testing Library, `@testing-library/user-event` y `jsdom`.

---

## Runbook: instalación, ejecución y verificación

### Requisitos previos

- **Node.js** `>= 18`
- **npm** `>= 9`

### Configuración opcional

Por defecto la aplicación apunta a `https://itx-frontend-test.onrender.com`. Puede sobrescribirse mediante variable de entorno:

```bash
VITE_API_BASE_URL=https://itx-frontend-test.onrender.com
```

### Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm install` | Instala las dependencias del proyecto |
| `npm start` | Inicia la aplicación SPA en modo desarrollo (`http://localhost:5173`) |
| `npm run build` | Compila la aplicación optimizada para producción en `dist/` |
| `npm run preview` | Sirve localmente la build de producción generada en `dist/` |
| `npm test` | Ejecuta la suite completa de tests unitarios y de integración |
| `npm run test:watch` | Ejecuta Vitest en modo observación durante el desarrollo |
| `npm run lint` | Ejecuta ESLint sobre todo el proyecto |

### Verificación rápida en local

1. Ejecuta `npm start` y abre `http://localhost:5173`.
   - *Nota sobre Render:* la primera petición tras inactividad puede tardar varios segundos en despertar la instancia gratuita. Si la carga supera los 3 s, se muestra un aviso informativo y la petición dispone de un timeout de 45 s + botón **Reintentar**.
2. Comprueba la caché en cliente desde **DevTools → Application → Local Storage** (`mobilestore:cache:*`) y **DevTools → Network**: al navegar de vuelta a la PLP o reabrir una PDP visitada dentro de la ventana de 1 hora, no se repiten llamadas al servidor.
3. Añade un producto en PDP y recarga el navegador (`F5` / `Cmd+R`): el contador del carrito (`mobilestore:cart:count`) permanece persistido.
4. Ejecuta la batería de validación completa antes de desplegar:
   ```bash
   npm run lint && npm test && npm run build
   ```

---

## Arquitectura del proyecto

Se ha aplicado una separación ligera inspirada en **arquitectura hexagonal en frontend**, desacoplando lógica de negocio, acceso HTTP/caché y estado global de los componentes React para maximizar claridad y testabilidad:

```text
src/
├── domain/                          # Lógica pura sin dependencias de React ni navegador
│   ├── filterProducts.js            # Filtrado normalizado por marca y modelo
│   └── product.js                   # Mappers defensivos de API y formateo de precios/specs
├── infrastructure/                  # Adaptadores externos (HTTP y almacenamiento)
│   ├── api/
│   │   ├── cartApi.js               # POST /api/cart
│   │   └── productApi.js            # GET /api/product y GET /api/product/:id
│   ├── cache/
│   │   └── ttlCache.js              # Caché en cliente con expiración TTL de 1 hora
│   ├── http/
│   │   └── httpClient.js            # Cliente fetch con ApiError y control de timeout
│   ├── repositories/
│   │   └── productRepository.js     # Orquestación caché TTL + API + peek síncrono
│   └── index.js                     # Composition root (instancias por defecto y fábricas)
├── state/                           # Estado global del carrito
│   ├── CartContext.jsx              # Provider sincronizado con POST /api/cart y tabs
│   ├── cartStorage.js               # Persistencia en localStorage y reconciliación de count
│   └── useCart.js                   # Hook de consumo del contexto
├── ui/                              # Capa de presentación (React + CSS Modules)
│   ├── components/                  # Header, Breadcrumbs, SearchBar, ProductCard,
│   │                                # ProductImage, ProductDescription, ProductActions,
│   │                                # StateFeedback
│   ├── hooks/                       # useProducts, useProductDetail
│   └── pages/                       # ProductListPage (PLP), ProductDetailPage (PDP)
├── styles/                          # tokens.css y reset.css
├── test/                            # setupTests.js (jsdom + jest-dom)
├── AppRoutes.jsx                    # Definición de rutas SPA y breadcrumbs dinámicos
└── App.jsx                          # Envoltorio raíz (BrowserRouter + CartProvider)
```

---

## Decisiones técnicas y trade-offs

### 1. Caché en cliente con TTL de 1 hora (`ttlCache.js`)
- **Decisión:** persistir las respuestas de `GET /api/product` y `GET /api/product/:id` en `localStorage` bajo el prefijo `mobilestore:cache:` guardando `{ value, expiresAt }`, con un TTL de `3.600.000 ms` (1 hora) y revalidación automática al expirar.
- **Resiliencia:** si `localStorage` no está disponible, supera cuota o contiene JSON corrupto, la caché degrada transparentemente a un `Map` en memoria sin romper la aplicación. Además, `clear()` borra exclusivamente claves de su namespace para nunca eliminar el estado del carrito.
- **Deduplicación de peticiones en vuelo:** `getOrLoad` comparte promesas concurrentes para la misma clave (evitando dobles llamadas bajo React `StrictMode`) y `productRepository` desacopla la cancelación local (`AbortSignal`) del suscriptor para que un desmontaje intermedio no aborte el llenado compartido de caché.
- **Trade-off:** se prioriza simplicidad y consistencia determinista frente a estrategias *stale-while-revalidate* en segundo plano, cumpliendo fielmente el contrato de "almacenar 1 hora y revalidar al caducar".

### 2. Persistencia del carrito y reconciliación de `POST /api/cart`
- **Decisión:** persistir el contador bajo `mobilestore:cart:count` en `localStorage` (con fallback en memoria y sincronización entre pestañas mediante el evento `storage`).
- **Trade-off frente al backend stateless:** el endpoint de pruebas `POST /api/cart` en Render suele responder `{ count: 1 }` en cada petición al no mantener sesión persistente cross-origin. La función pura `reconcileCartCount(prev, reported)` adopta el valor del servidor si refleja un total acumulado (`reported > prev`) y acumula sobre el valor persistido (`prev + Math.max(1, reported)`) cuando el servidor responde de forma stateless.
- **Alcance de la cabecera:** el icono del carrito muestra únicamente el contador persistido y no enlaza a una tercera vista, respetando la restricción de 2 vistas y la ausencia de endpoints `GET/DELETE /api/cart`.

### 3. Manejo de variantes en PDP (`ProductActions.jsx`)
- **Decisión:** mostrar siempre los selectores de **Almacenamiento** y **Colores** como grupos accesibles (`role="radiogroup"`). Si un atributo tiene **1 única opción**, se preselecciona automáticamente al cargar; si existen **múltiples opciones**, el usuario debe seleccionar explícitamente antes de habilitar el botón **Añadir**.
- **Por qué:** refleja fielmente la regla condicional del enunciado (*"si solo hay 1 opción, seleccionada por defecto"*), evita añadir al carrito una variante no deseada por omisión (patrón habitual de retail) y garantiza por diseño que `POST /api/cart` siempre recibe `{ id, colorCode, storageCode }` válidos.

### 4. Normalización defensiva del API (`domain/product.js`)
- **Decisión:** aislar en mappers de dominio las irregularidades reales del dataset de `itx-frontend-test.onrender.com`:
  - Productos con `price: ""` se normalizan a `null` y se presentan como *"Consultar precio"*.
  - Typos conocidos del payload (`dimentions` → `dimensions`, `secondaryCmera` → `secondaryCamera`).
  - Formatos mixtos (`string` o `string[]` en cámaras, peso numérico sin unidad `"260"` → `"260 g"`, marcadores `"-"` → `"No especificado"`).

### 5. Breadcrumbs instantáneos en PDP
- **Decisión:** al navegar a `/product/:id`, `Breadcrumbs` resuelve el título (`Marca Modelo`) inmediatamente desde `productRepository.peekCachedProduct(id)` y se actualiza también vía `onProductLoaded` cuando se accede directamente por URL con la caché fría.

---

## Cobertura de pruebas

La suite (`npm test`) valida 7 ficheros (16 tests):

- **`ttlCache.test.js`**: validez dentro de 1h, evicción/revalidación exacta al superar 1h, deduplicación de peticiones concurrentes, invalidación aislada por namespace y recuperación ante fallos de storage.
- **`productRepository.test.js`**: cacheo de listado/detalle con TTL de 1h, `forceRefresh` y `peekCachedProduct`.
- **`product.test.js`**: precios vacíos y normalización de inconsistencias reales del API.
- **`ProductListPage.test.jsx`**: renderizado de catálogo, filtrado en tiempo real por marca/modelo/combinado, estado vacío con limpieza y reintento ante error.
- **`ProductDetailPage.test.jsx`**: verificación de los 11 atributos técnicos, autoselección de opción única, bloqueo de **Añadir** con múltiples opciones hasta completar la selección, llamada a `POST /api/cart` y manejo de error.
- **`CartContext.test.jsx`**: hidratación tras recarga y reconciliación stateful/stateless.
- **`App.test.jsx`**: navegación SPA entre PLP y PDP y actualización dinámica de *breadcrumbs*.

---

## Entrega evolutiva (ramas e hitos)

El desarrollo se ha estructurado en 8 ramas integradas mediante *merge commits* sobre `main` para conservar trazabilidad completa de hitos y commits atómicos:

1. `chore/project-setup` — Scaffolding React + Vite, README inicial, ESLint y Vitest.
2. `feat/api-cache-layer` — Cliente HTTP, adaptadores de endpoints, mappers de dominio y caché TTL de 1 hora.
3. `feat/cart-state` — Estado persistido del carrito, sincronización con `POST /api/cart` y `Header`.
4. `feat/plp-catalog` — Grid adaptativo de hasta 4 columnas, tarjetas y buscador en tiempo real.
5. `feat/pdp-details` — Vista en 2 columnas, ficha técnica completa, selectores de variantes y alta en cesta.
6. `feat/routing-and-breadcrumbs` — Rutas SPA (`/` y `/product/:id`) y *breadcrumbs* dinámicos.
7. `test/views-and-cache` — Pruebas unitarias y de integración de caché, dominio, vistas y carrito.
8. `docs/finalize-readme` — Documentación final de arquitectura, decisiones/trade-offs y runbook.
