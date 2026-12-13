import type { Point } from './places';
// Datos de ejemplo para el prototipo. En producción vienen del backend (ver docs/ARQUITECTURA.md).

export type MarketId = 'gamarra' | 'mesa-redonda' | 'capon' | 'hueco' | 'polvos-azules';

export interface Market {
  id: MarketId;
  name: string;
  short: string;
  district: string;
  specialty: string;
  emoji: string;
  color: string;
  stores: number;
}

export interface Store {
  id: string;
  name: string;
  /** Emporio donde está; vacío si es una tienda propia, taller o tienda de provincia. */
  market?: MarketId;
  /** Punto exacto en el mapa (tiendas registradas por el vendedor). */
  point?: Point;
  /** Dirección o zona visible: "Av. Perú 1234, San Martín de Porres". */
  address?: string;
  /** Distrito o ciudad corta: "Los Olivos", "Arequipa". */
  area?: string;
  gallery: string; // galería / edificio
  level: string; // sótano o piso
  stand: string;
  reference: string; // cómo llegar dentro del mercado
  rating: number;
  followers: number;
  sales: number;
  verified: boolean;
  wholesale: boolean;
  madeInPeru: boolean;
  responseMin: number; // minutos promedio de respuesta
  logo: string;
  /** Logo subido por la tienda (data URI o URL). Si no hay, se usa `logo`. */
  logoUri?: string;
  color: string;
  since: number;
  ships: string; // horario de despacho
}

export type Tag = 'flash' | 'mayoreo' | 'express' | 'nuevo' | 'peru' | 'top';

export interface Tier {
  min: number; // desde X unidades
  price: number; // precio unitario
}

/** Cómo vende la tienda este producto. */
export type SaleType = 'menor' | 'mayor' | 'ambos';

export interface Product {
  id: string;
  title: string;
  category: string;
  store: string;
  price: number;
  oldPrice: number;
  /** menor: solo por unidad · mayor: solo por mayor (pedido mínimo = tiers[0].min) · ambos: las dos opciones. */
  sale?: SaleType;
  /** Precio por unidad según cantidad. En "mayor" el primer escalón es el pedido mínimo. */
  tiers: Tier[];
  /** Estado de precio de hoy (lo calcula src/lib/pricing.ts). */
  live?: { deal?: 'flash' | 'rebaja'; endsAt?: number; basePrice: number };
  sold: number;
  rating: number;
  reviews: number;
  emoji: string;
  bg: string;
  colors?: string[];
  sizes?: string[];
  tags: Tag[];
  stock: number;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  subs: { name: string; emoji: string }[];
}

export const MARKETS: Market[] = [
  { id: 'gamarra', name: 'Emporio Comercial de Gamarra', short: 'Gamarra', district: 'La Victoria', specialty: 'Textil y confecciones', emoji: '👕', color: '#E8F3CF', stores: 1240 },
  { id: 'mesa-redonda', name: 'Mesa Redonda', short: 'Mesa Redonda', district: 'Cercado de Lima', specialty: 'Juguetes, útiles, fiestas', emoji: '🧸', color: '#FFE9DC', stores: 860 },
  { id: 'capon', name: 'Barrio Chino (Capón)', short: 'Barrio Chino', district: 'Cercado de Lima', specialty: 'Importados y menaje', emoji: '🏮', color: '#FFE3E3', stores: 410 },
  { id: 'hueco', name: 'El Hueco', short: 'El Hueco', district: 'Cercado de Lima', specialty: 'Accesorios y celulares', emoji: '📱', color: '#E2EEFF', stores: 520 },
  { id: 'polvos-azules', name: 'Polvos Azules', short: 'Polvos Azules', district: 'La Victoria', specialty: 'Electrónica y zapatillas', emoji: '🎧', color: '#E9E4FF', stores: 690 },
];

export const STORES: Store[] = [
  { id: 's1', name: 'Confecciones Rosita', market: 'gamarra', gallery: 'Galería Guizado', level: 'Sótano 1', stand: '104', reference: 'Jr. Gamarra 1050, bajando la escalera a la derecha', rating: 4.8, followers: 12400, sales: 38200, verified: true, wholesale: true, madeInPeru: true, responseMin: 6, logo: '🌹', color: '#FCE4EC', since: 2009, ships: 'Despacha antes de las 2 p. m.' },
  { id: 's2', name: 'Denim Andino', market: 'gamarra', gallery: 'Centro Comercial El Rey', level: 'Piso 7', stand: '712', reference: 'Av. Aviación cdra. 6, ascensor B', rating: 4.7, followers: 8900, sales: 21500, verified: true, wholesale: true, madeInPeru: true, responseMin: 9, logo: '👖', color: '#E3F2FD', since: 2014, ships: 'Despacha el mismo día' },
  { id: 's3', name: 'Algodón Pima Store', market: 'gamarra', gallery: 'Galería Santa Lucía', level: 'Piso 3', stand: '318', reference: 'Jr. Gamarra 840, frente a la tienda de botones', rating: 4.9, followers: 20100, sales: 52800, verified: true, wholesale: true, madeInPeru: true, responseMin: 4, logo: '🌿', color: '#E8F5E9', since: 2006, ships: 'Despacha antes de las 4 p. m.' },
  { id: 's4', name: 'Kids Moda Perú', market: 'gamarra', gallery: 'Galería Parque Cánepa', level: 'Sótano 2', stand: 'B-27', reference: 'Jr. Antonio Bazo 950, pasadizo B', rating: 4.6, followers: 5400, sales: 14300, verified: true, wholesale: true, madeInPeru: true, responseMin: 12, logo: '🧒', color: '#FFF3E0', since: 2016, ships: 'Despacha el mismo día' },
  { id: 's5', name: 'Juguetería El Trébol', market: 'mesa-redonda', gallery: 'Galería Mesa Redonda Plaza', level: 'Piso 2', stand: '245', reference: 'Jr. Andahuaylas 801, por la escalera eléctrica', rating: 4.5, followers: 7600, sales: 19800, verified: true, wholesale: true, madeInPeru: false, responseMin: 10, logo: '☘️', color: '#E0F7FA', since: 2011, ships: 'Despacha antes de la 1 p. m.' },
  { id: 's6', name: 'Útiles Escolares Inti', market: 'mesa-redonda', gallery: 'Centro Comercial Nicolini', level: 'Piso 1', stand: '18', reference: 'Jr. Cusco 700, entrada principal', rating: 4.7, followers: 6300, sales: 17100, verified: true, wholesale: true, madeInPeru: false, responseMin: 8, logo: '✏️', color: '#FFFDE7', since: 2012, ships: 'Despacha el mismo día' },
  { id: 's7', name: 'Hogar Dragón Rojo', market: 'capon', gallery: 'Galería Capón Center', level: 'Piso 1', stand: '9', reference: 'Jr. Paruro 870, al costado del chifa', rating: 4.6, followers: 4800, sales: 11900, verified: true, wholesale: true, madeInPeru: false, responseMin: 15, logo: '🐉', color: '#FFEBEE', since: 2010, ships: 'Despacha antes de las 3 p. m.' },
  { id: 's8', name: 'Cel Accesorios Hueco', market: 'hueco', gallery: 'Galería El Hueco', level: 'Sótano 1', stand: 'A-56', reference: 'Jr. Abancay 400, pasaje A', rating: 4.4, followers: 9900, sales: 27600, verified: true, wholesale: true, madeInPeru: false, responseMin: 7, logo: '🔌', color: '#EDE7F6', since: 2013, ships: 'Despacha el mismo día' },
  { id: 's9', name: 'Zapatillas Polvos', market: 'polvos-azules', gallery: 'Polvos Azules', level: 'Piso 2', stand: '2-140', reference: 'Av. Paseo de la República, pasadizo 4', rating: 4.5, followers: 11200, sales: 24400, verified: true, wholesale: false, madeInPeru: false, responseMin: 9, logo: '👟', color: '#E8EAF6', since: 2008, ships: 'Despacha antes de las 5 p. m.' },
  { id: 's10', name: 'Chompas Alpaca Sur', market: 'gamarra', gallery: 'Galería Los Ángeles', level: 'Piso 5', stand: '503', reference: 'Jr. Gamarra 1200, segundo ascensor', rating: 4.9, followers: 6700, sales: 9800, verified: true, wholesale: true, madeInPeru: true, responseMin: 5, logo: '🦙', color: '#EFEBE9', since: 2015, ships: 'Despacha el mismo día' },
];

export const CATEGORIES: Category[] = [
  { id: 'mujer', name: 'Mujer', emoji: '👗', subs: [{ name: 'Blusas', emoji: '👚' }, { name: 'Vestidos', emoji: '👗' }, { name: 'Jeans', emoji: '👖' }, { name: 'Leggings', emoji: '🩱' }, { name: 'Casacas', emoji: '🧥' }, { name: 'Pijamas', emoji: '🛌' }] },
  { id: 'hombre', name: 'Hombre', emoji: '👔', subs: [{ name: 'Polos', emoji: '👕' }, { name: 'Camisas', emoji: '👔' }, { name: 'Jeans', emoji: '👖' }, { name: 'Buzos', emoji: '🩳' }, { name: 'Casacas', emoji: '🧥' }, { name: 'Ropa interior', emoji: '🩲' }] },
  { id: 'ninos', name: 'Niños', emoji: '🧒', subs: [{ name: 'Bebés', emoji: '👶' }, { name: 'Uniformes', emoji: '🎒' }, { name: 'Conjuntos', emoji: '👕' }, { name: 'Pijamas', emoji: '🛌' }] },
  { id: 'calzado', name: 'Calzado', emoji: '👟', subs: [{ name: 'Zapatillas', emoji: '👟' }, { name: 'Sandalias', emoji: '🩴' }, { name: 'Botas', emoji: '🥾' }, { name: 'Escolares', emoji: '👞' }] },
  { id: 'juguetes', name: 'Juguetes', emoji: '🧸', subs: [{ name: 'Peluches', emoji: '🧸' }, { name: 'Didácticos', emoji: '🧩' }, { name: 'Muñecas', emoji: '🪆' }, { name: 'Carros', emoji: '🚗' }] },
  { id: 'hogar', name: 'Hogar', emoji: '🏠', subs: [{ name: 'Cocina', emoji: '🍳' }, { name: 'Organizadores', emoji: '🧺' }, { name: 'Ropa de cama', emoji: '🛏️' }, { name: 'Decoración', emoji: '🪴' }] },
  { id: 'tecno', name: 'Tecnología', emoji: '📱', subs: [{ name: 'Audífonos', emoji: '🎧' }, { name: 'Cargadores', emoji: '🔌' }, { name: 'Fundas', emoji: '📱' }, { name: 'Smartwatch', emoji: '⌚' }] },
  { id: 'escolar', name: 'Escolar', emoji: '✏️', subs: [{ name: 'Mochilas', emoji: '🎒' }, { name: 'Cuadernos', emoji: '📒' }, { name: 'Colores', emoji: '🖍️' }, { name: 'Loncheras', emoji: '🥪' }] },
  { id: 'fiestas', name: 'Fiestas', emoji: '🎉', subs: [{ name: 'Navidad', emoji: '🎄' }, { name: 'Cumpleaños', emoji: '🎂' }, { name: 'Disfraces', emoji: '🦸' }, { name: 'Globos', emoji: '🎈' }] },
  { id: 'belleza', name: 'Belleza', emoji: '💄', subs: [{ name: 'Maquillaje', emoji: '💄' }, { name: 'Accesorios', emoji: '💍' }, { name: 'Cabello', emoji: '💇' }, { name: 'Bisutería', emoji: '📿' }] },
];

const S = ['S', 'M', 'L', 'XL'];
const KIDS = ['2', '4', '6', '8', '10', '12'];
const SHOES = ['36', '37', '38', '39', '40', '41', '42'];

type Seed = [
  id: string, title: string, category: string, store: string, price: number, oldPrice: number,
  wholesale: [number, number][], sold: number, rating: number, emoji: string, bg: string, tags: Tag[],
  extra?: { colors?: string[]; sizes?: string[]; sale?: SaleType },
];

const seeds: Seed[] = [
  ['p1', 'Polo básico de algodón pima, cuello redondo', 'hombre', 's3', 19.9, 39.9, [[6, 16.5], [12, 13.9]], 18420, 4.9, '👕', '#E8F5E9', ['top', 'peru', 'express'], { colors: ['Blanco', 'Negro', 'Melange', 'Azul'], sizes: S }],
  ['p2', 'Jean mom fit tiro alto para dama', 'mujer', 's2', 49.9, 89.9, [[6, 42], [12, 36.5]], 9310, 4.7, '👖', '#E3F2FD', ['peru', 'flash'], { colors: ['Celeste', 'Azul oscuro', 'Negro'], sizes: ['26', '28', '30', '32'] }],
  ['p3', 'Blusa de gasa manga globo', 'mujer', 's1', 24.9, 49.9, [[6, 20.5], [12, 17.9]], 12050, 4.8, '👚', '#FCE4EC', ['flash', 'peru', 'express'], { colors: ['Rosa', 'Blanco', 'Lila', 'Negro'], sizes: S }],
  ['p4', 'Conjunto deportivo de niño, polo + short', 'ninos', 's4', 29.9, 55, [[6, 25], [12, 21.9]], 6230, 4.6, '🩳', '#FFF3E0', ['peru'], { colors: ['Rojo', 'Azul', 'Verde'], sizes: KIDS }],
  ['p5', 'Chompa tejida de alpaca, cuello alto', 'mujer', 's10', 89.9, 159, [[3, 79], [6, 72]], 2140, 4.9, '🧶', '#EFEBE9', ['peru', 'nuevo', 'top'], { colors: ['Camel', 'Gris', 'Crema'], sizes: S }],
  ['p6', 'Peluche llama gigante de 60 cm', 'juguetes', 's5', 34.9, 69.9, [[6, 28], [12, 24.5]], 8800, 4.7, '🦙', '#E0F7FA', ['flash', 'express'], { colors: ['Blanco', 'Marrón', 'Rosado'] }],
  ['p7', 'Set de 24 colores + estuche escolar', 'escolar', 's6', 12.9, 24.9, [[12, 9.9], [50, 8.5]], 25600, 4.8, '🖍️', '#FFFDE7', ['top', 'express'], { sale: 'mayor' }],
  ['p8', 'Audífonos inalámbricos Bluetooth 5.3', 'tecno', 's8', 39.9, 99, [[6, 33], [12, 29.9]], 31200, 4.5, '🎧', '#EDE7F6', ['flash', 'top', 'express'], { colors: ['Blanco', 'Negro'] }],
  ['p9', 'Zapatillas urbanas suela gruesa', 'calzado', 's9', 79.9, 149.9, [], 7400, 4.6, '👟', '#E8EAF6', ['nuevo'], { colors: ['Blanco', 'Negro', 'Beige'], sizes: SHOES }],
  ['p10', 'Juego de ollas antiadherentes x5', 'hogar', 's7', 89, 179, [[3, 79], [6, 72.5]], 3900, 4.6, '🍳', '#FFEBEE', ['flash'], { colors: ['Negro', 'Granito'] }],
  ['p11', 'Polera con capucha unisex felpa', 'hombre', 's3', 44.9, 79.9, [[6, 38], [12, 33.9]], 10450, 4.8, '🧥', '#E8F5E9', ['peru', 'express'], { colors: ['Negro', 'Verde olivo', 'Plomo', 'Vino'], sizes: S }],
  ['p12', 'Vestido floral manga corta', 'mujer', 's1', 39.9, 75, [[6, 33.5], [12, 29.9]], 5600, 4.7, '👗', '#FCE4EC', ['peru', 'nuevo'], { colors: ['Floral rojo', 'Floral azul'], sizes: S }],
  ['p13', 'Árbol de Navidad 1.80 m + luces LED', 'fiestas', 's5', 119, 229, [], 4100, 4.6, '🎄', '#E8F5E9', ['flash', 'top'] ],
  ['p14', 'Cargador rápido 33W tipo C + cable', 'tecno', 's8', 24.9, 59, [[12, 18.5], [50, 15.9]], 22300, 4.4, '🔌', '#EDE7F6', ['express'], { sale: 'mayor' }],
  ['p15', 'Mochila escolar impermeable', 'escolar', 's6', 45, 89, [[6, 38.9], [12, 34]], 7700, 4.7, '🎒', '#FFFDE7', ['mayoreo'], { colors: ['Azul', 'Rosado', 'Negro', 'Verde'] }],
  ['p16', 'Pijama polar para niña', 'ninos', 's4', 32.9, 59.9, [[6, 27.9], [12, 24]], 4300, 4.7, '🛌', '#FFF3E0', ['peru', 'nuevo'], { colors: ['Rosado', 'Lila'], sizes: KIDS }],
  ['p17', 'Organizadores de tela x6 plegables', 'hogar', 's7', 29.9, 54.9, [], 6900, 4.5, '🧺', '#FFEBEE', ['express'], { colors: ['Gris', 'Beige'] }],
  ['p18', 'Smartwatch deportivo con oxímetro', 'tecno', 's8', 69.9, 159, [], 11800, 4.3, '⌚', '#EDE7F6', ['flash'], { colors: ['Negro', 'Rosado', 'Plateado'] }],
  ['p19', 'Leggings de compresión tiro alto', 'mujer', 's1', 22.9, 45, [[6, 18.9], [12, 16.5]], 16700, 4.8, '🩱', '#FCE4EC', ['peru', 'top', 'express'], { colors: ['Negro', 'Plomo', 'Azul'], sizes: S }],
  ['p20', 'Camisa Oxford manga larga', 'hombre', 's2', 54.9, 99, [[6, 47], [12, 42]], 3800, 4.6, '👔', '#E3F2FD', ['peru'], { colors: ['Celeste', 'Blanco', 'Rosa'], sizes: S }],
  ['p21', 'Sandalias de baño antideslizantes', 'calzado', 's9', 14.9, 29.9, [[12, 10.9]], 19800, 4.5, '🩴', '#E8EAF6', ['flash', 'express'], { colors: ['Negro', 'Blanco', 'Verde'], sizes: SHOES }],
  ['p22', 'Rompecabezas didáctico de madera', 'juguetes', 's5', 18.9, 35, [[12, 14.5]], 5200, 4.8, '🧩', '#E0F7FA', ['nuevo'], { sale: 'mayor' }],
  ['p23', 'Aretes y collar bañados en oro (set)', 'belleza', 's7', 16.9, 39.9, [[12, 11.9]], 13400, 4.4, '💍', '#FFEBEE', ['flash'], { sale: 'mayor' }],
  ['p24', 'Body de algodón para bebé x3', 'ninos', 's3', 35.9, 64.9, [], 6100, 4.9, '👶', '#E8F5E9', ['peru', 'top'], { colors: ['Blanco', 'Pastel'], sizes: ['0-3m', '3-6m', '6-12m'] }],
];

export const PRODUCTS: Product[] = seeds.map(([id, title, category, store, retail, oldPrice, w, sold, rating, emoji, bg, seedTags, extra]) => {
  const sale: SaleType = extra?.sale ?? (w.length ? 'ambos' : 'menor');
  const wholesale = w.map(([min, p]) => ({ min, price: p }));
  const tiers = sale === 'mayor' ? wholesale : [{ min: 1, price: retail }, ...wholesale];
  const price = tiers[0].price;
  const tags: Tag[] = sale === 'menor' ? seedTags : [...seedTags, 'mayoreo'];
  const howToBuy =
    sale === 'menor' ? 'Venta por unidad.'
      : sale === 'mayor' ? `Venta solo por mayor: pedido mínimo de ${tiers[0].min} unidades, puedes mezclar colores y tallas.`
        : 'Puedes llevar 1 unidad o comprar por mayor: mientras más llevas, menos pagas por unidad.';
  return {
  id, title, category, store, price, oldPrice, sale,
  tiers,
  sold, rating, reviews: Math.round(sold / 7), emoji, bg, tags,
  colors: extra?.colors, sizes: extra?.sizes,
  stock: 40 + ((sold * 7) % 460),
  description: `${title}. Producto de ${STORES.find((s) => s.id === store)?.name}, con fotos reales de la tienda. ${howToBuy} Cambios hasta 7 días después de recibirlo.`,
  };
});

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
export const getStore = (id: string) => STORES.find((s) => s.id === id);
/** Zona corta de una tienda: su emporio o su distrito/ciudad. */
export const storeArea = (st: Store) => MARKETS.find((m) => m.id === st.market)?.short ?? st.area ?? 'Perú';

/** Link a Google Maps con el punto de la tienda (o su emporio). */
export function mapsUrl(st: Store) {
  const q = st.point ? `${st.point.lat},${st.point.lng}` : encodeURIComponent(`${st.gallery} ${MARKETS.find((m) => m.id === st.market)?.name ?? ''} Lima`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export const getMarket = (id?: MarketId) => (id ? MARKETS.find((m) => m.id === id) : undefined);

export const SEARCH_TRENDS = ['polo pima', 'jean mom', 'peluche llama', 'pijama polar', 'chompa alpaca', 'útiles escolares', 'árbol de navidad', 'audífonos'];
