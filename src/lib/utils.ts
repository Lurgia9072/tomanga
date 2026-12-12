import type { Product, SaleType } from '../data/catalog';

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

/** Cómo se vende (los productos antiguos sin `sale` se deducen de sus precios). */
export const saleType = (p: Product): SaleType => p.sale ?? (p.tiers.length > 1 ? 'ambos' : 'menor');

/** Cantidad mínima que se puede pedir: 1, o el pedido mínimo si es solo por mayor. */
export const minQty = (p: Product) => (saleType(p) === 'mayor' ? p.tiers[0].min : 1);

/** Escalones de precio por mayor (sin el precio por unidad). */
export const wholesaleTiers = (p: Product) => (saleType(p) === 'mayor' ? p.tiers : p.tiers.slice(1));

/** "1 unidad", "6 unidades". */
export const units = (n: number) => `${n} ${n === 1 ? 'unidad' : 'unidades'}`;

/** Rango de un escalón: "6 a 11 unidades" o "12 unidades o más". */
export const tierRange = (p: Product, i: number) => {
  const t = p.tiers[i];
  const next = p.tiers[i + 1];
  return next ? (next.min - 1 === t.min ? units(t.min) : `${t.min} a ${next.min - 1} unidades`) : `${t.min} unidades o más`;
};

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

/** Hora actual en ms (fuera del render, para eventos). */
export const nowMs = () => Date.now();

/** "hace 5 min", "hace 2 h", "ayer", "12 dic". */
export const timeAgo = (t: number, now: number) => {
  const m = Math.max(0, Math.round((now - t) / 60000));
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  if (h < 48) return 'ayer';
  return shortDate(new Date(t)).split(' ').slice(1).join(' ');
};
