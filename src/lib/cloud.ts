import { firebaseApp, firebaseReady } from './firebase';
import type { AppNotification, NotifPrefs } from './store';

/**
 * Envía avisos importantes al servidor para que lleguen también por correo y WhatsApp.
 * La app escribe en Firestore: users/{uid}/outbox/{id}. La función `onOutbox`
 * (functions/index.js) los manda por correo y WhatsApp según las preferencias del cliente.
 * En modo demo (sin Firebase) no hace nada.
 */
export async function queueOutbox(items: AppNotification[], profile: { name?: string; email?: string; phone?: string; prefs: NotifPrefs }) {
  if (!firebaseReady || items.length === 0) return false;
  try {
    const [{ getFirebaseAuth }, fs] = await Promise.all([import('./firebaseAuth'), import('firebase/firestore')]);
    const uid = getFirebaseAuth().currentUser?.uid;
    if (!uid) return false;
    const db = fs.getFirestore(firebaseApp());
    await fs.setDoc(fs.doc(db, 'users', uid), {
      name: profile.name ?? null,
      email: profile.email ?? null,
      // Celular en formato internacional para WhatsApp (Perú: +51).
      phone: profile.phone ? `+51${profile.phone}` : null,
      prefs: profile.prefs,
      updatedAt: fs.serverTimestamp(),
    }, { merge: true });
    const batch = fs.writeBatch(db);
    for (const n of items) {
      batch.set(fs.doc(db, 'users', uid, 'outbox', n.id), {
        kind: n.kind, title: n.title, body: n.body, href: n.href ?? null, emoji: n.emoji,
        priority: n.priority ?? 3, createdAt: fs.serverTimestamp(),
      });
    }
    await batch.commit();
    return true;
  } catch (e) {
    console.warn('No se pudo enviar el aviso al servidor', e);
    return false;
  }
}
