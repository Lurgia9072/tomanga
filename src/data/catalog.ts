import type { Point } from './places';
import { PRODUCT_PHOTOS } from './productPhotos';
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
  /** Hasta 3 fotos: assets incluidos (require) o URIs subidas por la tienda. Si no hay, se muestra el emoji. */
  images?: (number | string)[];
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
  /** Subcategorías: `q` es la palabra que se busca (si no, el nombre). */
  subs: { name: string; emoji: string; q?: string }[];
}

export const MARKETS: Market[] = [
  { id: 'gamarra', name: 'Emporio Comercial de Gamarra', short: 'Gamarra', district: 'La Victoria', specialty: 'Textil y confecciones', emoji: '👕', color: '#E8F3CF', stores: 1240 },
  { id: 'mesa-redonda', name: 'Mesa Redonda', short: 'Mesa Redonda', district: 'Cercado de Lima', specialty: 'Juguetes, útiles, fiestas', emoji: '🧸', color: '#FFE9DC', stores: 860 },
  { id: 'capon', name: 'Barrio Chino (Capón)', short: 'Barrio Chino', district: 'Cercado de Lima', specialty: 'Importados y menaje', emoji: '🏮', color: '#FFE3E3', stores: 410 },
  { id: 'hueco', name: 'El Hueco', short: 'El Hueco', district: 'Cercado de Lima', specialty: 'Accesorios y celulares', emoji: '📱', color: '#E2EEFF', stores: 520 },
  { id: 'polvos-azules', name: 'Polvos Azules', short: 'Polvos Azules', district: 'La Victoria', specialty: 'Electrónica y zapatillas', emoji: '🎧', color: '#E9E4FF', stores: 690 },
];

/**
 * Tiendas de ejemplo (ficticias) con fotos reales de producto.
 * Cada tienda real que se registre reemplaza esto con sus propios datos y fotos.
 */
export const STORES: Store[] = [
  {
    id: 's1', name: 'Conecta Tech Perú', area: 'Cercado de Lima', address: 'Av. Garcilaso de la Vega 1250', point: { lat: -12.0566, lng: -77.0386 },
    gallery: 'Galería Tecno Plaza', level: 'Piso 2', stand: '214', reference: 'Subiendo la escalera eléctrica, a la izquierda',
    rating: 4.8, followers: 9300, sales: 24100, verified: true, wholesale: true, madeInPeru: false, responseMin: 6,
    logo: '🎧', color: '#E3F2FD', since: 2015, ships: 'Despacha antes de las 3 p. m.',
  },
  {
    id: 's2', name: 'ElectroHogar Santa Rosa', area: 'San Juan de Lurigancho', address: 'Av. Próceres de la Independencia 1820', point: { lat: -12.0002, lng: -77.0031 },
    gallery: '', level: '', stand: '', reference: 'Frente al paradero Santa Rosa, local con toldo azul',
    rating: 4.7, followers: 6100, sales: 12800, verified: true, wholesale: true, madeInPeru: false, responseMin: 9,
    logo: '🔌', color: '#FFF3E0', since: 2012, ships: 'Despacha el mismo día',
  },
  {
    id: 's3', name: 'Moda y Calzado Valeria', market: 'gamarra', area: 'La Victoria', address: 'Jr. Gamarra 1040',
    gallery: 'Galería El Paraíso', level: 'Piso 3', stand: '305', reference: 'Al salir del ascensor, tercer stand a la derecha',
    rating: 4.8, followers: 14800, sales: 31600, verified: true, wholesale: true, madeInPeru: false, responseMin: 5,
    logo: '👟', color: '#FCE4EC', since: 2010, ships: 'Despacha antes de las 2 p. m.',
  },
  {
    id: 's4', name: 'Pasitos Kids', market: 'mesa-redonda', area: 'Cercado de Lima', address: 'Jr. Andahuaylas 860',
    gallery: 'Galería Plaza Kids', level: 'Piso 1', stand: 'B-18', reference: 'Pasadizo B, junto a la escalera',
    rating: 4.9, followers: 7200, sales: 18900, verified: true, wholesale: true, madeInPeru: false, responseMin: 7,
    logo: '🧸', color: '#E8F5E9', since: 2017, ships: 'Despacha el mismo día',
  },
];

export const CATEGORIES: Category[] = [
  { id: 'tecno', name: 'Tecnología', emoji: '📱', subs: [{ name: 'Audífonos', emoji: '🎧' }, { name: 'Parlantes', emoji: '🔊' }, { name: 'Teclados', emoji: '⌨️', q: 'teclado' }, { name: 'Mouse', emoji: '🖱️' }] },
  { id: 'electro', name: 'Electrohogar', emoji: '🔌', subs: [{ name: 'Freidoras', emoji: '🍟', q: 'freidora' }, { name: 'Licuadoras', emoji: '🥤', q: 'licuadora' }, { name: 'Cafeteras', emoji: '☕', q: 'cafetera' }, { name: 'Microondas', emoji: '📦' }, { name: 'Ventiladores', emoji: '🌀', q: 'ventilador' }, { name: 'Aspiradoras', emoji: '🧹', q: 'aspiradora' }, { name: 'Lavadoras', emoji: '🧺', q: 'lavadora' }, { name: 'Arroceras', emoji: '🍚', q: 'arrocera' }] },
  { id: 'calzado', name: 'Calzado', emoji: '👟', subs: [{ name: 'Zapatillas', emoji: '👟' }, { name: 'Botas y botines', emoji: '🥾', q: 'bot' }, { name: 'Sandalias', emoji: '🩴' }, { name: 'Ballerinas', emoji: '🥿' }, { name: 'Mujer', emoji: '👠', q: 'mujer' }, { name: 'Hombre', emoji: '👞', q: 'hombre' }] },
  { id: 'ninos', name: 'Niños', emoji: '🧒', subs: [{ name: 'Zapatillas', emoji: '👟' }, { name: 'Botines', emoji: '👢', q: 'bot' }, { name: 'Sandalias', emoji: '🩴' }, { name: 'Invierno', emoji: '🧤', q: 'invierno' }, { name: 'Audífonos', emoji: '🎧' }] },
  { id: 'mujer', name: 'Mujer', emoji: '👗', subs: [{ name: 'Carteras', emoji: '👜', q: 'cartera' }] },
  { id: 'escolar', name: 'Escolar', emoji: '✏️', subs: [{ name: 'Zapatos escolares', emoji: '👞', q: 'escolares' }] },
  { id: 'juguetes', name: 'Juguetes', emoji: '🧸', subs: [{ name: 'Peluches', emoji: '🧸', q: 'peluche' }] },
  { id: 'hombre', name: 'Hombre', emoji: '👔', subs: [{ name: 'Polos', emoji: '👕' }, { name: 'Camisas', emoji: '👔' }, { name: 'Jeans', emoji: '👖' }, { name: 'Buzos', emoji: '🩳' }, { name: 'Casacas', emoji: '🧥' }, { name: 'Ropa interior', emoji: '🩲' }] },
  { id: 'hogar', name: 'Hogar', emoji: '🏠', subs: [{ name: 'Cocina', emoji: '🍳' }, { name: 'Organizadores', emoji: '🧺' }, { name: 'Ropa de cama', emoji: '🛏️' }, { name: 'Decoración', emoji: '🪴' }] },
  { id: 'fiestas', name: 'Fiestas', emoji: '🎉', subs: [{ name: 'Navidad', emoji: '🎄' }, { name: 'Cumpleaños', emoji: '🎂' }, { name: 'Disfraces', emoji: '🦸' }, { name: 'Globos', emoji: '🎈' }] },
  { id: 'belleza', name: 'Belleza', emoji: '💄', subs: [{ name: 'Maquillaje', emoji: '💄' }, { name: 'Accesorios', emoji: '💍' }, { name: 'Cabello', emoji: '💇' }, { name: 'Bisutería', emoji: '📿' }] },
];

const KIDS_SHOES = ['24', '25', '26', '27', '28', '29', '30'];
const WOMEN_SHOES = ['35', '36', '37', '38', '39'];
const MEN_SHOES = ['39', '40', '41', '42', '43'];

type Seed = [
  id: string, title: string, category: string, store: string, price: number, oldPrice: number,
  wholesale: [number, number][], sold: number, rating: number, emoji: string, tags: Tag[],
  extra: { photo: string; colors?: string[]; sizes?: string[]; sale?: SaleType },
];

const seeds: Seed[] = [
  // Conecta Tech Perú — tecnología
  ['t1', 'Audífonos de estudio over-ear con cable', 'tecno', 's1', 89.9, 149, [[6, 74], [12, 68]], 4210, 4.8, '🎧', ['top', 'express'], { photo: 'audifonos-estudio', colors: ['Negro'] }],
  ['t2', 'Audífonos gamer con micrófono para PC y consolas', 'tecno', 's1', 79.9, 139, [[6, 66]], 6830, 4.7, '🎧', ['flash', 'express'], { photo: 'audifonos-gamer-azul', colors: ['Negro con azul'] }],
  ['t3', 'Kit teclado y mouse inalámbricos', 'tecno', 's1', 69.9, 119, [[6, 58], [12, 52]], 5120, 4.7, '⌨️', ['top'], { photo: 'teclado-mouse-inalambrico' }],
  ['t4', 'Teclado gamer con luces LED', 'tecno', 's1', 99, 179, [], 2380, 4.6, '⌨️', ['nuevo'], { photo: 'teclado-gamer-led' }],
  ['t5', 'Parlante Bluetooth mini portátil', 'tecno', 's1', 49.9, 89, [[12, 38]], 9440, 4.6, '🔊', ['flash', 'express'], { photo: 'parlante-bluetooth-mini', colors: ['Gris'] }],
  ['t6', 'Parlante karaoke con luces, radio FM y micrófono', 'tecno', 's1', 249, 399, [], 1720, 4.7, '🔊', ['top'], { photo: 'parlante-karaoke-luces' }],
  ['t7', 'Parlantes 2.1 para PC con subwoofer', 'tecno', 's1', 119, 199, [[6, 102]], 2960, 4.5, '🔊', [], { photo: 'parlantes-21-subwoofer' }],
  ['t8', 'Mouse inalámbrico + pad', 'tecno', 's1', 0, 45, [[12, 18.5], [50, 15.9]], 12600, 4.5, '🖱️', ['express'], { photo: 'mouse-inalambrico-pad', sale: 'mayor', colors: ['Azul'] }],
  ['t9', 'Audífonos in-ear con micrófono', 'tecno', 's1', 0, 25, [[12, 8.9], [50, 7.5]], 25400, 4.4, '🎧', ['flash'], { photo: 'audifonos-in-ear-mic', sale: 'mayor', colors: ['Verde', 'Negro', 'Blanco'] }],

  // ElectroHogar Santa Rosa — electrodomésticos
  ['e1', 'Freidora de aire con temporizador', 'electro', 's2', 229, 399, [], 8730, 4.8, '🍟', ['flash', 'top'], { photo: 'freidora-de-aire', colors: ['Negro'] }],
  ['e2', 'Licuadora 1.5 L con jarra de vidrio', 'electro', 's2', 139, 229, [], 5410, 4.7, '🥤', ['express'], { photo: 'licuadora-15l' }],
  ['e3', 'Cafetera de goteo 5 tazas', 'electro', 's2', 99, 169, [], 3120, 4.6, '☕', [], { photo: 'cafetera-5-tazas' }],
  ['e4', 'Cafetera espresso con espumador de leche', 'electro', 's2', 349, 599, [], 1180, 4.7, '☕', ['nuevo'], { photo: 'cafetera-espresso' }],
  ['e5', 'Horno microondas 20 L', 'electro', 's2', 289, 449, [], 4020, 4.6, '📦', ['flash'], { photo: 'microondas-20l', colors: ['Negro'] }],
  ['e6', 'Tostadora de 2 panes', 'electro', 's2', 79.9, 139, [], 2670, 4.5, '🍞', ['express'], { photo: 'tostadora-2-panes', colors: ['Blanco'] }],
  ['e7', 'Ventilador de mesa 16" con 3 velocidades', 'electro', 's2', 89.9, 149, [[6, 76], [12, 69]], 7350, 4.6, '🌀', ['flash', 'express'], { photo: 'ventilador-mesa-16', colors: ['Blanco'] }],
  ['e8', 'Aspiradora de trineo con bolsa', 'electro', 's2', 279, 449, [], 1940, 4.5, '🧹', [], { photo: 'aspiradora-trineo' }],
  ['e9', 'Arrocera mini 4 tazas', 'electro', 's2', 119, 189, [], 3380, 4.7, '🍚', ['nuevo'], { photo: 'arrocera-mini' }],
  ['e10', 'Lavadora automática 7.5 kg', 'electro', 's2', 1199, 1699, [], 860, 4.8, '🧺', ['top'], { photo: 'lavadora-75kg' }],

  // Moda y Calzado Valeria — calzado y moda
  ['r1', 'Zapatillas urbanas negro con rojo, hombre', 'calzado', 's3', 129, 219, [[6, 109], [12, 98]], 6540, 4.7, '👟', ['flash', 'express'], { photo: 'zapatillas-urbanas-negro-rojo', sizes: MEN_SHOES }],
  ['r2', 'Zapatillas blancas con pasadores rojos, mujer', 'calzado', 's3', 89.9, 159, [[6, 76], [12, 69]], 9820, 4.8, '👟', ['top', 'express'], { photo: 'zapatillas-blancas-mujer', sizes: WOMEN_SHOES }],
  ['r3', 'Botines de taco color camel', 'calzado', 's3', 149, 249, [[6, 129]], 3310, 4.7, '👢', ['nuevo'], { photo: 'botines-taco-camel', sizes: WOMEN_SHOES }],
  ['r4', 'Botas Chelsea de cuero, hombre', 'calzado', 's3', 189, 299, [], 2240, 4.8, '👞', [], { photo: 'botas-chelsea-hombre', colors: ['Negro'], sizes: MEN_SHOES }],
  ['r5', 'Ballerinas de gamuza color mostaza', 'calzado', 's3', 69.9, 119, [[6, 58], [12, 52]], 5170, 4.6, '🥿', ['express'], { photo: 'ballerinas-mostaza', sizes: WOMEN_SHOES }],
  ['r6', 'Cartera de mano mini color arena', 'mujer', 's3', 99, 179, [[6, 84]], 2890, 4.7, '👜', ['nuevo'], { photo: 'cartera-mini-arena' }],
  ['r7', 'Zapatillas para caminar livianas, hombre', 'calzado', 's3', 109, 189, [[6, 92]], 4060, 4.6, '👟', [], { photo: 'zapatillas-walking-hombre', sizes: MEN_SHOES }],
  ['r8', 'Sandalias planas de cuero, mujer', 'calzado', 's3', 34.9, 59, [[12, 26]], 11300, 4.5, '🩴', ['flash'], { photo: 'sandalias-planas-mujer', sizes: WOMEN_SHOES }],
  ['r9', 'Zapatillas tejidas azul marino, hombre', 'calzado', 's3', 99, 169, [], 3570, 4.6, '👟', [], { photo: 'zapatillas-tejidas-azul', sizes: MEN_SHOES }],

  // Pasitos Kids — niños
  ['n1', 'Zapatillas tejidas con velcro para niña', 'ninos', 's4', 59.9, 99, [[6, 49], [12, 44]], 6980, 4.8, '👟', ['flash', 'express'], { photo: 'zapatillas-nina-rosadas', sizes: KIDS_SHOES }],
  ['n2', 'Botines de gamuza rojos para niña', 'ninos', 's4', 79.9, 129, [[6, 68]], 3120, 4.8, '👢', ['top'], { photo: 'botines-nina-rojos', sizes: KIDS_SHOES }],
  ['n3', 'Sandalias deportivas para niña', 'ninos', 's4', 49.9, 85, [[6, 42]], 4470, 4.7, '🩴', ['express'], { photo: 'sandalias-deportivas-nina', sizes: KIDS_SHOES }],
  ['n4', 'Zapatillas perforadas livianas', 'ninos', 's4', 39.9, 69, [[12, 29.9]], 8250, 4.6, '👟', ['flash'], { photo: 'zapatillas-perforadas-rosa', colors: ['Rosado'], sizes: KIDS_SHOES }],
  ['n5', 'Peluche elefante de 20 cm', 'juguetes', 's4', 29.9, 55, [[12, 22]], 9870, 4.9, '🐘', ['top', 'express'], { photo: 'peluche-elefante' }],
  ['n6', 'Set de gorro y guantes de invierno para niña', 'ninos', 's4', 34.9, 59, [[12, 26]], 5340, 4.7, '🧤', ['nuevo'], { photo: 'gorro-guantes-nina' }],
  ['n7', 'Audífonos para niños con volumen limitado', 'ninos', 's4', 49.9, 89, [], 2760, 4.7, '🎧', [], { photo: 'audifonos-ninos', colors: ['Verde'] }],
  ['n8', 'Zapatos escolares de cuero con velcro, niño', 'escolar', 's4', 89.9, 149, [[6, 78], [12, 72]], 7610, 4.8, '👞', ['top'], { photo: 'zapatos-escolares-nino', colors: ['Negro'], sizes: KIDS_SHOES }],
  ['n9', 'Botas con forro polar diseño zorrito', 'ninos', 's4', 89.9, 149, [], 1980, 4.8, '🥾', ['nuevo'], { photo: 'botas-zorrito', sizes: KIDS_SHOES }],
  ['n10', 'Zapatillas con velcro para niño', 'ninos', 's4', 69.9, 119, [[6, 59]], 3890, 4.7, '👟', [], { photo: 'zapatillas-velcro-nino', colors: ['Azul'], sizes: KIDS_SHOES }],
];

export const PRODUCTS: Product[] = seeds.map(([id, title, category, store, retail, oldPrice, w, sold, rating, emoji, seedTags, extra]) => {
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
  sold, rating, reviews: Math.round(sold / 7), emoji, bg: '#FFFFFF', tags,
  images: PRODUCT_PHOTOS[extra.photo],
  colors: extra?.colors, sizes: extra?.sizes,
  stock: 40 + ((sold * 7) % 460),
  description: `${title}. Vendido por ${STORES.find((s) => s.id === store)?.name}. ${howToBuy} Cambios hasta 7 días después de recibirlo.`,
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

export const SEARCH_TRENDS = ['freidora de aire', 'audífonos', 'zapatillas', 'licuadora', 'parlante bluetooth', 'zapatos escolares', 'botines', 'teclado gamer'];
