# Búsqueda por foto (Google Vision) y notificaciones

## 1. Búsqueda por foto con Google Cloud Vision

**Cómo funciona**

1. El cliente toma una foto o elige una de su galería.
2. La app la envía a la función `visionSearch` en Firebase (`functions/index.js`).
3. La función le pregunta a Google Cloud Vision qué hay en la foto. Vision responde en inglés, por ejemplo "Hoodie" o "Sneakers".
4. La app traduce eso a palabras del catálogo (`src/lib/vision.ts`) y ordena los productos por parecido.
5. Arriba de los resultados, el cliente ve "Encontramos en tu foto: polera · casaca".

**Seguridad**

- La clave de Google **no** va en la app: la función usa la cuenta del proyecto de Firebase automáticamente.
- Solo usuarios con sesión iniciada pueden usarla, para que nadie gaste tu cuota.

**Activarla (una sola vez)**

1. En Firebase Console → ⚙️ → *Uso y facturación*, pasa el proyecto `tencii-38372` al plan **Blaze** (pago por uso). Las Cloud Functions lo exigen.
   - Vision da **1,000 fotos gratis al mes**; luego cuesta aprox. US$ 1.50 por cada 1,000.
   - Pon una alerta de presupuesto (por ejemplo US$ 5) en Google Cloud → *Facturación → Presupuestos*.
2. En Google Cloud Console (mismo proyecto) → *APIs y servicios* → **Habilitar** "Cloud Vision API".
3. En tu PC, dentro de la carpeta del proyecto:
   ```bash
   npm install -g firebase-tools
   firebase login
   cd functions
   npm install
   cd ..
   firebase deploy --only functions
   ```
4. Listo: la búsqueda por foto empieza a usar Vision en la web y en el APK (no en Expo Go).

**Mientras no esté desplegada**, la app no se rompe: muestra lo más vendido y deja afinar por categoría.

**Agregar productos nuevos al reconocimiento**: edita la lista `MAP` en `src/lib/vision.ts`. Cada fila une palabras en inglés de Vision con palabras del título de tus productos.

## 2. Notificaciones (estilo Temu)

### Bandeja dentro de la app

Está en la 🔔 del inicio y en *Tú → Notificaciones*. Tiene pestañas: Regalos, Ofertas, Precios y Pedidos. Cada día se generan, con datos reales del catálogo:

- 🎁 **Regalo**: el cupón de S/ 20 (se reclama desde la misma bandeja) o el envío gratis del día.
- ⚡ **Oferta relámpago del día.**
- ❤️ **Tu favorito, o algo que viste, está con descuento.**
- 🛒 **Recordatorio del carrito.**
- 📦 **Cada cambio de estado de un pedido.**

Código: `src/lib/notifications.tsx` (generador) y `src/app/notifications.tsx` (pantalla).

### Avisos en el celular (push)

Con `expo-notifications` y programados en el propio celular, así que funcionan sin servidor:

| Aviso | Cuándo |
|---|---|
| Ofertas relámpago | Todos los días a las 12:23 |
| Tu regalo del día | Todos los días a las 20:07 |
| Tu carrito te espera | 3 h después de dejar productos en el carrito |
| Cambio de estado del pedido | Al momento |

- El permiso se pide desde la bandeja ("Activar notificaciones"), no apenas se abre la app.
- Al tocar un aviso, se abre la pantalla correspondiente.
- En la web no hay avisos push, solo la bandeja.

### Siguiente paso: avisos enviados desde el servidor

Sirven para "bajó de precio" cuando una tienda cambia un precio real. Hace falta:

1. Guardar productos y favoritos en Firestore.
2. Registrar el token push de cada celular (`getDevicePushTokenAsync`, con `google-services.json` para FCM).
3. Crear una función que, al cambiar el precio de un producto, avise a quienes lo tienen en favoritos.
