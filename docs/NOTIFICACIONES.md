# Notificaciones, ubicación y recomendaciones

Prioridad, como en Temu: **1) pedidos → 2) carrito y precios → 3) lo que te gusta → 4) regalos y ofertas.**

## 1. Qué avisa Tomanga

| Aviso | Cuándo | Prioridad | Canales |
|---|---|---|---|
| 📦 Pedido confirmado / en preparación / en camino / entregado | Cada cambio de estado, con la fecha de llegada | 1 | App + push + correo + WhatsApp |
| 📉 Bajó de precio un producto de tu carrito | El precio actual es menor al que viste | 1 | App + push + correo + WhatsApp |
| ⏰ Terminó la oferta: subió el precio | Producto del carrito que vuelve a su precio normal | 1 | App + push + correo + WhatsApp |
| ⏳ Tu oferta termina en X h | Faltan menos de 3 h para que termine la oferta del carrito | 1 | App + push + correo + WhatsApp |
| ❤️ Tu favorito bajó de precio | Producto en favoritos | 2 | App + correo |
| ✨ Más de lo que te gusta | Cuando mira mucho una categoría (ver punto 4) | 2 | App + correo |
| 🎁 Regalo / cupón / envío gratis | Una vez al día | 2–3 | App (+ correo el cupón) |
| ⚡ Oferta relámpago del día | Una vez al día + push a las 12:23 | 3 | App + push |

- El cliente elige canales y temas en **Tú → Ajustes de notificaciones**. Los avisos de pedido siempre están activos.
- En la bandeja salen primero los no leídos e importantes, con la etiqueta **IMPORTANTE**.
- Código: `src/lib/notifications.tsx` (motor), `src/app/notifications.tsx` (bandeja), `src/app/notification-settings.tsx` (ajustes).

### Precios que cambian

Están en `src/lib/pricing.ts`:

- **Ofertas relámpago:** los productos "flash" están en oferta 3 de cada 4 días; el día que no, vuelven a su precio normal (+20 %).
- **Rebaja del día:** cada día algunos productos bajan 10 %.
- **Carrito:** guarda el precio de cuando agregaste cada producto y muestra "📉 Bajó S/ X desde que lo agregaste" o "⏰ Terminó la oferta: subió S/ X".
- **Más adelante:** cuando los productos estén en Firestore, cada tienda decidirá sus ofertas.

### Estado del pedido

Avanza solo según la fecha de entrega, calculada en `orderSchedule`:

- **Preparando:** 15 min después de pagar.
- **En camino:** 2 h después de pagar si llega el mismo día; si no, a las 9 a. m. del día de entrega.
- **Entregado:** en la fecha estimada.

Más adelante, estos cambios los marcará la tienda o el courier.

## 2. Ubicación y tiempo de entrega

- **Elegir ubicación:** el cliente usa el **GPS** (`expo-location`) o elige departamento y distrito (`src/app/location.tsx`).
- **Cálculo** (`estimateDelivery` en `src/lib/delivery.ts`), según la distancia de cada tienda (su mercado) al cliente:
  - **Lima, hasta 15 km:** llega **hoy** si pide antes de las 2 p. m.; si no, mañana.
  - **Lima, de 15 a 30 km:** **mañana**.
  - **Lima, a más de 30 km:** **1 a 2 días**.
  - **Provincias:** por agencia, **2 a 4 días** más los días extra del departamento (Loreto +3, Cusco +1…).
  - **Pedido con varias tiendas:** manda la más lejana.
- **Dónde se ve:**
  - Barra "📍 Entregar en … · llega hoy" en el inicio.
  - "Mercados cerca de ti" con km y tiempo.
  - Orden "📍 Más cerca" en la búsqueda.
  - Fecha en la ficha del producto, en el pago y en cada aviso del pedido.

## 3. Correo y WhatsApp (servidor)

Cómo funciona: la app escribe cada aviso importante en Firestore (`users/{uid}/outbox`). Dos funciones lo envían:

- `onOutboxEmail`: crea un documento en `mail`, que la extensión **Trigger Email** envía.
- `onOutboxWhatsApp`: envía una plantilla por la **API de WhatsApp Cloud** (Meta). Solo manda pedidos y carrito (prioridad 1), porque WhatsApp cobra por mensaje.

### Paso A: crear Firestore (una vez)

1. Firebase Console → **Firestore Database** → *Crear base de datos*.
2. Ubicación `southamerica-east1` (São Paulo, la más cercana) o `us-central1`.
3. Modo **producción**.
4. Sube las reglas de seguridad:
   ```bash
   firebase deploy --only firestore:rules
   ```

### Paso B: correo gratis con tu Gmail

1. En tu cuenta de Google → *Seguridad* → activa **Verificación en 2 pasos** → crea una **Contraseña de aplicación**.
2. Firebase Console → **Extensions** → instala **"Trigger Email from Firestore"**:
   - Colección: `mail`
   - SMTP URI: `smtps://TU_CORREO@gmail.com@smtp.gmail.com:465`
   - SMTP password: la contraseña de aplicación
   - Remitente: `Tomanga <TU_CORREO@gmail.com>`
3. Sube las funciones:
   ```bash
   firebase deploy --only functions
   ```

Gmail permite unos 500 correos al día. Para más volumen, usa un servicio de correo (Resend, Brevo, SendGrid) con su SMTP en la misma extensión.

### Paso C: WhatsApp (cuando tengas negocio verificado)

1. En developers.facebook.com crea una app **Business** y agrega **WhatsApp**. Registra un número que **no** uses en WhatsApp normal.
2. Crea una plantilla **de utilidad** llamada `tomanga_aviso`, en español, con el texto:
   `{{1}}` (salto de línea) `{{2}}` (salto de línea) "Revisa los detalles en la app Tomanga."
   Espera a que Meta la apruebe.
3. Copia el **Phone number ID** y crea un **token permanente** (usuario del sistema).
4. En `functions/.env` (no se sube a GitHub) escribe:
   ```
   ENABLE_WHATSAPP=true
   WHATSAPP_PHONE_ID=123456789012345
   WHATSAPP_TEMPLATE=tomanga_aviso
   ```
5. Guarda el token como secreto y sube las funciones:
   ```bash
   firebase functions:secrets:set WHATSAPP_TOKEN
   firebase deploy --only functions
   ```

Meta cobra cada mensaje de plantilla según el país; revisa la tarifa vigente para Perú en su página de precios.

## 4. Recomendaciones tipo TikTok

`src/lib/foryou.ts`. Se mide cuántos segundos el cliente mira cada producto (al salir de la ficha):

- **5 s o más:** suma interés a esa categoría (máx. 60 s por vista; lo antiguo pesa un poco menos).
- **A los 8 s:** aparece **"👀 ¿Te gusta? Mira más como este"** y baja a productos parecidos.
- **"Para ti"** (inicio) y la búsqueda ordenan primero las categorías que más le interesan.
- **Con 45 s acumulados en una categoría:** aviso **"✨ Más … que te pueden gustar"**, una vez al día.

## 5. Búsqueda por foto (Google Vision)

Ya está desplegada (`visionSearch`). Solo se cobra si pasas de 1,000 fotos al mes. Si no quieres usarla, puedes borrarla:

```bash
firebase functions:delete visionSearch
```

Sin ella, la búsqueda por foto muestra lo más vendido y deja afinar por categoría.
