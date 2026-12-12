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
