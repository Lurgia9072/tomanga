import type { Product } from '../data/catalog';

/** Id corto de pedido, p. ej. TM48213977. */
export const newOrderId = () => {
  const createdAt = Date.now();
  return { id: `TM${createdAt.toString().slice(-8)}`, createdAt };
};

export const soles = (n: number) => {
  const [int, dec] = n.toFixed(2).split('.');
  return `S/ ${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
};

export const compact = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '')} mil` : `${n}`;

export const discount = (p: Product) => Math.round((1 - p.price / p.oldPrice) * 100);

/** Precio por unidad según la cantidad (precio por mayor automático). */
export const unitPrice = (p: Product, qty: number) => {
  let price = p.tiers[0].price;
  for (const t of p.tiers) if (qty >= t.min) price = t.price;
  return price;
};

/** Siguiente escalón de mayoreo, para mostrar "Lleva 3 más y paga S/ X c/u". */
export const nextTier = (p: Product, qty: number) => p.tiers.find((t) => t.min > qty);

const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];

export const addDays = (d: number, from = new Date()) => {
  const x = new Date(from);
  x.setDate(x.getDate() + d);
  return x;
};

export const shortDate = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

export const etaLabel = (min: number, max: number) => {
  if (max === 0) return 'Hoy mismo';
  if (min === 0 && max === 1) return 'Hoy o mañana';
  if (min === max) return shortDate(addDays(min));
  return `${shortDate(addDays(min))} – ${shortDate(addDays(max))}`;
};
