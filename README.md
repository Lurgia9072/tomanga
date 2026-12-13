# Tomanga 🛍️🇵🇪

Marketplace móvil (Android e iOS) que conecta a clientes de todo el Perú con los comerciantes y
mayoristas de **Gamarra, Mesa Redonda, Barrio Chino (Capón), El Hueco y Polvos Azules**.

- Precio de fábrica y **precio por mayor automático** (mientras más llevas, menos pagas).
- **Entregas en 24 h en Lima** y **2–4 días a provincias** (agencias Shalom/Olva/Marvisur), en vez de 15–20 días de importación.
- Cada tienda muestra **galería, piso/sótano y stand exactos**, con un mini mapa del edificio: el cliente ya no se cansa buscando.
- Pagos peruanos: **Yape, Plin, tarjeta, PagoEfectivo y contraentrega**.
- **Login con Google (Firebase)** al abrir la app, con intro animada del logo. Ver `docs/FIREBASE.md`.
- Modo **Comprador** y modo **Emprendedor** con la misma cuenta: el vendedor tiene su propia
  navegación (Panel, Catálogo, Ventas, Mi negocio) y un registro guiado de 4 pasos.

Color de marca: `#B9D175`. Logo original (bolsa con "T"), en `src/components/Logo.tsx` y en `assets/`.

## Ejecutar

```bash
npm install
cp .env.example .env  # opcional: sin .env la app usa una cuenta demo
npx expo start        # Expo Go (modo demo) o development build (login real)
npx expo start --web  # vista previa en el navegador
```

El login real con Google necesita un *development build* (no funciona en Expo Go): ver `docs/FIREBASE.md`.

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

Identificadores: `pe.tomanga.app` (Android e iOS), en `app.config.ts`.

## Estructura

```
src/
  app/                    Pantallas (Expo Router: cada archivo es una ruta)
    login.tsx             Registro / inicio de sesión con Google (como Temu) + cupón de bienvenida
    (tabs)/               Modo Comprador: Inicio · Categorías · Mercados · Carrito · Tú
    (seller)/             Modo Emprendedor: Panel · Catálogo · Ventas · Mi negocio
    product/[id].tsx      Ficha: precio por mayor, tallas/colores, envío por departamento, tienda y ubicación
    store/[id].tsx        Tienda: mini mapa del edificio (piso/sótano), seguir, WhatsApp
    search.tsx            Búsqueda sin tildes, filtros: mayoreo, llega hoy, hecho en Perú, mercado
    checkout.tsx          Dirección por departamento, tipo de envío, Yape/Plin/…, cupón
    order/[id].tsx        Seguimiento del pedido
    seller/               Registro del negocio (4 pasos con vista previa) y publicar producto
  components/             UI reutilizable, tarjeta de producto, logo, panel del vendedor
  data/                   Datos de ejemplo: mercados, tiendas, productos, envíos y pagos de Perú
  lib/                    Tema, estado global, sesión (auth.tsx) y Firebase
docs/
  ESTRATEGIA.md           Estrategia de producto y crecimiento
  ARQUITECTURA.md         Backend y pasos para pasar de prototipo a producción
  FIREBASE.md             Cómo activar el login con Google
```

## Estado actual

Es un **prototipo funcional de front-end**: todo el flujo funciona (comprar, pagar, seguir pedido,
registrarse como vendedor, publicar productos con hasta 3 fotos), y los datos se guardan en el teléfono.
El catálogo trae 4 tiendas de ejemplo (tecnología, electrohogar, calzado y moda, niños) con 38 productos
y fotos reales del dataset Amazon Berkeley Objects (CC BY 4.0, ver `assets/products/CREDITOS.md`);
las tiendas y precios son ficticios. Los pagos son simulados. Para producción hay que
conectar un backend, una pasarela de pagos y los couriers: ver `docs/ARQUITECTURA.md`.

## Notificaciones, ubicación, recomendaciones y foto

Ver [docs/NOTIFICACIONES.md](docs/NOTIFICACIONES.md): cómo activar Google Vision (Cloud Functions) y cómo funcionan la bandeja y los avisos push.
