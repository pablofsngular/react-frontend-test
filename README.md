# MobileStore — Prueba Técnica Front-End (React)

Miniaplicación SPA para explorar y comprar dispositivos móviles, construida de forma evolutiva con **React + JavaScript (ES6+) + Vite + CSS Modules**.

## Vistas principales

1. **PLP (Product List Page):** catálogo adaptable (máximo 4 dispositivos por fila) con filtrado en tiempo real por marca y modelo.
2. **PDP (Product Details Page):** vista en dos columnas con imagen del dispositivo, ficha técnica completa, selectores de almacenamiento y color, y acción de añadir a la cesta.

## Requisitos previos

- **Node.js** `>= 18`
- **npm** `>= 9`

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (SPA en modo desarrollo)
npm start

# Compilar para producción
npm run build

# Ejecutar suite de tests
npm test

# Comprobar calidad y estilo de código
npm run lint
```

## Arquitectura del proyecto

El código sigue una separación ligera inspirada en arquitectura hexagonal en cliente para aislar el acceso HTTP y el sistema de caché de los componentes de interfaz:

```text
src/
├── domain/          # Modelos normalizados, formateadores y lógica pura de filtrado
├── infrastructure/  # Cliente HTTP, caché en cliente con TTL (1h) y servicios de API
├── state/           # Estado global y persistencia del contador del carrito
├── ui/              # Vistas (PLP, PDP), cabecera con breadcrumbs y componentes reutilizables
└── styles/          # Tokens CSS y reset base
```

## Integración API y persistencia

- **Base URL:** `https://itx-frontend-test.onrender.com`
- **Endpoints:**
  - `GET /api/product` — Listado de productos.
  - `GET /api/product/:id` — Detalle técnico y opciones del producto.
  - `POST /api/cart` — Añade un producto (`{ id, colorCode, storageCode }`) y devuelve `{ count }`.
- **Caché en cliente:** las respuestas de lectura del API se almacenan en cliente con un tiempo de expiración (**TTL**) de **1 hora**, revalidándose automáticamente una vez expirado.
