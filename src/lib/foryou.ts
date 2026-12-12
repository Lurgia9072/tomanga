import type { Product } from '../data/catalog';

/**
 * Recomendaciones "tipo TikTok": si el cliente se queda mirando un producto, sube su interés
 * por esa categoría (ver acción 'dwell' en store.tsx) y le mostramos más de eso.
 */

/** Segundos mirando un producto para contarlo como interés. */
export const DWELL_MIN_SECS = 5;
/** Segundos para mostrar el aviso "Más como este". */
export const DWELL_SUGGEST_SECS = 8;
/** Interés acumulado (segundos) para enviar la notificación "más de lo que te gusta". */
export const INTEREST_NOTIFY = 45;

const pop = (p: Product) => Math.log10(p.sold + 10) * 3;

export function rankForYou(products: Product[], interest: Record<string, number>) {
  const total = Object.values(interest).reduce((a, b) => a + b, 0);
  if (total < DWELL_MIN_SECS) return products; // sin datos aún: orden normal
  const score = (p: Product) => (interest[p.category] ?? 0) * 1.5 + pop(p) + (p.live?.deal ? 4 : 0);
  return [...products].sort((a, b) => score(b) - score(a));
}

export function similarTo(p: Product, products: Product[], interest: Record<string, number>) {
  const score = (x: Product) =>
    (x.category === p.category ? 30 : 0) + (x.store === p.store ? 8 : 0) +
    x.tags.filter((t) => p.tags.includes(t)).length * 2 + (interest[x.category] ?? 0) * 0.2 + pop(x);
  return products.filter((x) => x.id !== p.id).sort((a, b) => score(b) - score(a));
}

export function topInterest(interest: Record<string, number>) {
  return Object.entries(interest).sort((a, b) => b[1] - a[1]);
}
