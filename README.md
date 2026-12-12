# Tomanga 🛍️🇵🇪

Marketplace móvil (Android e iOS) que conecta a clientes de todo el Perú con los comerciantes y
mayoristas de **Gamarra, Mesa Redonda, Barrio Chino (Capón), El Hueco y Polvos Azules**.

- Precio de fábrica y **precio por mayor automático** (mientras más llevas, menos pagas).
- **Entregas en 24 h en Lima** y **2–4 días a provincias** (agencias Shalom/Olva/Marvisur), en vez de 15–20 días de importación.
- Cada tienda muestra **galería, piso/sótano y stand exactos**, con un mini mapa del edificio: el cliente ya no se cansa buscando.
- Pagos peruanos: **Yape, Plin, tarjeta, PagoEfectivo y contraentrega**.
- Modo **comprador** y modo **vendedor** en la misma app.

Color de marca: `#B9D175`. Logo original (bolsa con "T"), en `src/components/Logo.tsx` y en `assets/`.

## Ejecutar

```bash
npm install
npx expo start        # escanea el QR con Expo Go (Android / iOS)
npx expo start --web  # vista previa en el navegador
```

Verificación:

```bash
npm run typecheck
npm run lint
```

## Publicar en Play Store y App Store (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android   # .aab para Google Play
npx eas-cli@latest build --platform ios       # requiere cuenta Apple Developer
npx eas-cli@latest submit --platform android
```

Identificadores: `pe.tomanga.app` (Android e iOS), en `app.json`.

## Estructura

```
src/
  app/                    Pantallas (Expo Router: cada archivo es una ruta)
    (tabs)/               Inicio · Categorías · Mercados · Carrito · Tú / Mi tienda
    product/[id].tsx      Ficha: precio por mayor, tallas/colores, envío por departamento, tienda y ubicación
    store/[id].tsx        Tienda: mini mapa del edificio (piso/sótano), seguir, WhatsApp
    search.tsx            Búsqueda sin tildes, filtros: mayoreo, llega hoy, hecho en Perú, mercado
    checkout.tsx          Dirección por departamento, tipo de envío, Yape/Plin/…, cupón
    order/[id].tsx        Seguimiento del pedido
    seller/               Registro de vendedor (3 pasos), publicar producto, pedidos por preparar
  components/             UI reutilizable, tarjeta de producto, logo, panel del vendedor
  data/                   Datos de ejemplo: mercados, tiendas, productos, envíos y pagos de Perú
  lib/                    Tema (colores), estado global con persistencia, utilidades
docs/
  ESTRATEGIA.md           Estrategia de producto y crecimiento
  ARQUITECTURA.md         Backend y pasos para pasar de prototipo a producción
```

## Estado actual

Es un **prototipo funcional de front-end**: todo el flujo funciona (comprar, pagar, seguir pedido,
registrarse como vendedor, publicar productos), y los datos se guardan en el teléfono. Los
productos usan íconos en lugar de fotos y los pagos son simulados. Para producción hay que
conectar un backend, una pasarela de pagos y los couriers: ver `docs/ARQUITECTURA.md`.
