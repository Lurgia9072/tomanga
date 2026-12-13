import type { SaleType } from './catalog';

/** Las tres formas de vender. Importadores, talleres o emprendedores eligen la que les toca. */
export const SALE_MODES: { id: SaleType; emoji: string; name: string; text: string; example: string; badge: string; recommended?: boolean }[] = [
  {
    id: 'ambos', emoji: '🛍️', name: 'Por menor y por mayor', recommended: true,
    text: 'Vendo desde 1 unidad y también hago precio por docena o cantidad.',
    example: 'Tu cliente verá: 1 und S/ 25 · desde 12 und S/ 18 c/u',
    badge: 'VENDE POR MAYOR Y MENOR',
  },
  {
    id: 'mayor', emoji: '📦', name: 'Solo por mayor',
    text: 'Vendo a revendedores, bodegas y negocios. Pido un mínimo por pedido.',
    example: 'Tu cliente verá: S/ 18 c/u · mínimo 12 und',
    badge: 'SOLO POR MAYOR',
  },
  {
    id: 'menor', emoji: '🧍', name: 'Solo por menor',
    text: 'Vendo por unidad al cliente final.',
    example: 'Tu cliente verá: S/ 25 c/u · compra desde 1 und',
    badge: 'VENDE POR MENOR',
  },
];

export const SALE_MODE: Record<SaleType, (typeof SALE_MODES)[number]> = Object.fromEntries(
  SALE_MODES.map((m) => [m.id, m]),
) as Record<SaleType, (typeof SALE_MODES)[number]>;

