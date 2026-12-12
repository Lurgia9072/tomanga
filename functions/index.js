/**
 * Funciones de servidor de Tomanga.
 *
 * visionSearch: recibe una foto (base64) desde la app y devuelve lo que Google Cloud Vision
 * reconoce en ella (etiquetas y objetos, en inglés). La app traduce eso a categorías y
 * palabras del catálogo para mostrar productos parecidos.
 *
 * La credencial de Google la pone Firebase automáticamente (cuenta de servicio del proyecto):
 * NO hace falta, ni se debe, poner ninguna clave aquí ni en la app.
 */
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const { ImageAnnotatorClient } = require('@google-cloud/vision');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret, defineString } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();

setGlobalOptions({ region: 'us-central1', maxInstances: 10 });

const vision = new ImageAnnotatorClient();
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB de imagen como máximo

exports.visionSearch = onCall({ memory: '512MiB', timeoutSeconds: 30 }, async (req) => {
  // Solo usuarios con sesión iniciada (evita que cualquiera gaste tu cuota de Vision).
  if (!req.auth) throw new HttpsError('unauthenticated', 'Inicia sesión para buscar con una foto.');

  const image = typeof req.data?.image === 'string' ? req.data.image.replace(/^data:image\/\w+;base64,/, '') : '';
  if (!image) throw new HttpsError('invalid-argument', 'Falta la imagen.');
  if (Buffer.byteLength(image, 'base64') > MAX_BYTES) throw new HttpsError('invalid-argument', 'La foto es muy pesada.');

  const [res] = await vision.annotateImage({
    image: { content: image },
    features: [
      { type: 'LABEL_DETECTION', maxResults: 15 },
      { type: 'OBJECT_LOCALIZATION', maxResults: 5 },
    ],
  });
  if (res.error?.message) throw new HttpsError('internal', 'No pudimos analizar la foto.');

  const labels = [
    ...(res.localizedObjectAnnotations ?? []).map((o) => ({ name: o.name, score: o.score ?? 0 })),
    ...(res.labelAnnotations ?? []).map((l) => ({ name: l.description, score: l.score ?? 0 })),
  ].filter((l) => l.name);

  return { labels };
});

/* ------------------------------------------------------------------ */
/* Avisos por correo y WhatsApp                                        */
/* ------------------------------------------------------------------ */
/*
 * La app escribe cada aviso importante en users/{uid}/outbox/{id}.
 * - Correo: se crea un documento en la colección `mail`, que la extensión oficial
 *   "Trigger Email from Firestore" envía con tu SMTP (ver docs/NOTIFICACIONES.md).
 * - WhatsApp: con la API de WhatsApp Cloud (Meta). Se activa poniendo
 *   ENABLE_WHATSAPP=true en functions/.env y guardando el token como secreto.
 */

const BRAND = '#B9D175';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function loadUser(uid) {
  const snap = await getFirestore().doc(`users/${uid}`).get();
  return snap.exists ? snap.data() : null;
}

const wants = (user, channel, kind) =>
  user?.prefs?.channels?.[channel] !== false && user?.prefs?.kinds?.[kind] !== false;

exports.onOutboxEmail = onDocumentCreated('users/{uid}/outbox/{id}', async (event) => {
  const n = event.data?.data();
  if (!n) return;
  const user = await loadUser(event.params.uid);
  if (!user?.email || !wants(user, 'email', n.kind)) return;
  await getFirestore().collection('mail').add({
    to: user.email,
    message: {
      subject: `${n.emoji ?? ''} ${n.title}`.trim(),
      text: `${n.title}\n\n${n.body}\n\nÁbrelo en la app Tomanga.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
        <div style="background:${BRAND};padding:18px 20px;border-radius:14px 14px 0 0;font-size:22px;font-weight:800;color:#1F3308">tomanga</div>
        <div style="background:#fff;border:1px solid #eee;border-top:0;padding:20px;border-radius:0 0 14px 14px">
          <div style="font-size:30px">${esc(n.emoji)}</div>
          <h2 style="margin:8px 0;color:#1A1A1A">${esc(n.title)}</h2>
          <p style="color:#555;font-size:15px;line-height:1.5">${esc(n.body)}</p>
          <p style="color:#888;font-size:13px">Ábrelo en la app Tomanga para verlo.</p>
        </div>
        <p style="color:#999;font-size:11px;text-align:center">Puedes cambiar estos avisos en Tomanga → Tú → Ajustes de notificaciones.</p>
      </div>`,
    },
    createdAt: FieldValue.serverTimestamp(),
  });
});

if (process.env.ENABLE_WHATSAPP === 'true') {
  const WHATSAPP_TOKEN = defineSecret('WHATSAPP_TOKEN');
  const WHATSAPP_PHONE_ID = defineString('WHATSAPP_PHONE_ID');
  const WHATSAPP_TEMPLATE = defineString('WHATSAPP_TEMPLATE', { default: 'tomanga_aviso' });

  exports.onOutboxWhatsApp = onDocumentCreated({ document: 'users/{uid}/outbox/{id}', secrets: [WHATSAPP_TOKEN] }, async (event) => {
    const n = event.data?.data();
    // WhatsApp cobra por mensaje: solo lo importante (pedidos y carrito).
    if (!n || n.priority !== 1 || !['pedido', 'precio'].includes(n.kind)) return;
    const user = await loadUser(event.params.uid);
    if (!user?.phone || !wants(user, 'whatsapp', n.kind)) return;
    const res = await fetch(`https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_ID.value()}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${WHATSAPP_TOKEN.value()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: user.phone.replace('+', ''),
        type: 'template',
        template: {
          name: WHATSAPP_TEMPLATE.value(),
          language: { code: 'es' },
          components: [{ type: 'body', parameters: [{ type: 'text', text: n.title }, { type: 'text', text: n.body }] }],
        },
      }),
    });
    if (!res.ok) console.error('WhatsApp falló', res.status, await res.text());
  });
}
