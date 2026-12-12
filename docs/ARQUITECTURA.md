# Arquitectura: de prototipo a producción

## Hoy (prototipo)

- **App**: Expo SDK 58 + React Native + Expo Router + TypeScript. Un solo código para Android, iOS y web.
- **Estado**: `src/lib/store.tsx` (useReducer + AsyncStorage). Carrito, favoritos, pedidos, modo vendedor.
- **Datos**: `src/data/*.ts` (ejemplos estáticos).

## Lo que falta para producción

| Pieza | Recomendación | Notas |
|---|---|---|
| Backend + base de datos | Supabase (Postgres + Auth + Storage) o NestJS + Postgres | Tablas: users, stores, products, variants, price_tiers, carts, orders, order_items, shipments, payouts, reviews |
| Login | Celular con código por SMS/WhatsApp | El cliente peruano usa más el celular que el correo |
| Fotos | Storage + CDN, compresión y quitado de fondo al subir | Reemplazar los íconos actuales por `expo-image` |
| Búsqueda | Meilisearch o Typesense | Tolerante a errores y sin tildes, sinónimos ("polera" = "hoodie") |
| Pagos | Culqi, Niubiz, Izipay o Mercado Pago | Yape vía pasarela; PagoEfectivo para efectivo; conciliación de contraentrega |
| Pagos al vendedor | Liquidación 48 h después de la entrega | Retener el dinero hasta la entrega (compra protegida) |
| Envíos Lima | Courier propio o aliado (99minutos, Urbaner, Chazki) | Recojo por galería 2 veces al día |
| Envíos provincias | Integración con Shalom, Olva, Marvisur | Guía y seguimiento en la app |
| Notificaciones | expo-notifications + WhatsApp Business API | Estado del pedido, bajadas de precio |
| Facturación | Boleta/factura electrónica (SUNAT) vía OSE | Requisito para vendedores con RUC |
| Analítica | PostHog o Firebase Analytics | Embudos: visita → carrito → pago |

## Seguridad y confianza

- Verificación de tienda: DNI/RUC + foto del stand + visita de campo.
- Moderación de productos (prohibidos, réplicas de marcas registradas).
- Libro de reclamaciones virtual (obligatorio en Perú, Indecopi).
- Políticas de privacidad conforme a la Ley 29733 de datos personales.
