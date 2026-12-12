import type { Product } from '../data/catalog';

/**
 * Precios que cambian con el tiempo, como en Temu:
 * - Oferta relámpago: los productos "flash" tienen precio de oferta 3 de cada 4 días.
 *   El día que no hay oferta, vuelven a su precio normal (+20 %).
 * - Rebaja del día: cada día algunos productos bajan 10 %.
 * Todo se calcula con la fecha, así que es igual para todos los clientes y la app
 * puede avisar de verdad cuando algo del carrito baja o sube de precio.
 * (Cuando los productos estén en Firestore, esto lo decidirá cada tienda.)
 */

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Número de día local (cambia a medianoche en Perú). */
export const localDay = (now: number) => {
  const d = new Date(now);
  return Math.floor((now - d.getTimezoneOffset() * 60000) / 86400000);
};

/** Medianoche siguiente: ahí termina la oferta del día. */
export const nextMidnight = (now: number) => {
  const d = new Date(now);
  d.setHours(24, 0, 0, 0);
  return d.getTime();
};

const round = (x: number) => Math.round(x * 10) / 10;

export function livePrice(p: Product, now: number): Product {
  const day = localDay(now);
  const h = hash(p.id);
  const isFlashProduct = p.tags.includes('flash');
  const flashToday = isFlashProduct && (h + day) % 4 !== 0;
  const rebajaToday = !isFlashProduct && (h + day) % 6 === 0;

  let factor = 1;
  let deal: 'flash' | 'rebaja' | undefined;
  if (isFlashProduct && !flashToday) factor = 1.2;
  if (flashToday) deal = 'flash';
  if (rebajaToday) { factor = 0.9; deal = 'rebaja'; }

  const cap = p.oldPrice * 0.95;
  const scale = (x: number) => (factor === 1 ? x : Math.min(round(x * factor), round(cap)));
  const tiers = p.tiers.map((t) => ({ ...t, price: scale(t.price) }));
  return {
    ...p,
    price: tiers[0].price,
    tiers,
    tags: isFlashProduct && !flashToday ? p.tags.filter((t) => t !== 'flash') : p.tags,
    live: { deal, endsAt: deal ? nextMidnight(now) : undefined, basePrice: p.price },
  };
}
