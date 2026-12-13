import { getFunctions, httpsCallable } from 'firebase/functions';
import { CATEGORIES, type Product } from '../data/catalog';
import { firebaseApp, firebaseReady } from './firebase';

export interface VisionLabel { name: string; score: number }

/**
 * Envía la foto a la función `visionSearch` (Google Cloud Vision, en el servidor).
 * Devuelve null si no está disponible (modo demo, sin internet o la función no está desplegada):
 * la app sigue funcionando con resultados genéricos.
 */
export async function analyzePhoto(base64: string): Promise<VisionLabel[] | null> {
  if (!firebaseReady) return null;
  try {
    const call = httpsCallable<{ image: string }, { labels: VisionLabel[] }>(getFunctions(firebaseApp(), 'us-central1'), 'visionSearch', { timeout: 30000 });
    const res = await call({ image: base64 });
    return res.data.labels ?? [];
  } catch (e) {
    console.warn('visionSearch no disponible', e);
    return null;
  }
}

/**
 * Lo que Vision devuelve (en inglés) → palabras de nuestro catálogo y categoría.
 * Para sumar productos nuevos, agrega aquí sus palabras.
 */
const MAP: { match: string[]; es: string; words: string[]; category?: string }[] = [
  { match: ['t-shirt', 'tshirt', 'active shirt', 'jersey', 'sleeve'], es: 'polo', words: ['polo'] },
  { match: ['jeans', 'denim', 'trousers', 'pants'], es: 'jean', words: ['jean'] },
  { match: ['dress', 'day dress', 'gown'], es: 'vestido', words: ['vestido'] },
  { match: ['blouse', 'top'], es: 'blusa', words: ['blusa'] },
  { match: ['hoodie', 'sweatshirt', 'hood'], es: 'polera', words: ['polera', 'capucha'] },
  { match: ['jacket', 'coat', 'outerwear', 'overcoat', 'blazer'], es: 'casaca', words: ['polera', 'chompa', 'capucha'] },
  { match: ['sweater', 'knit', 'wool', 'cardigan', 'woolen', 'turtleneck'], es: 'chompa', words: ['chompa', 'alpaca'] },
  { match: ['dress shirt', 'shirt', 'collar'], es: 'camisa', words: ['camisa'] },
  { match: ['leggings', 'tights', 'yoga pants', 'sportswear'], es: 'leggings', words: ['leggings'] },
  { match: ['shorts', 'board short'], es: 'short', words: ['short', 'conjunto'] },
  { match: ['pajamas', 'nightwear', 'sleepwear'], es: 'pijama', words: ['pijama'] },
  { match: ['baby', 'infant', 'baby clothing', 'romper suit'], es: 'bebé', words: ['bebé', 'body'], category: 'ninos' },
  { match: ['child', 'toddler'], es: 'niños', words: [], category: 'ninos' },
  { match: ['sneakers', 'shoe', 'footwear', 'running shoe', 'walking shoe', 'athletic shoe'], es: 'zapatillas', words: ['zapatillas'], category: 'calzado' },
  { match: ['sandal', 'slipper', 'flip-flops', 'flip flops'], es: 'sandalias', words: ['sandalias'], category: 'calzado' },
  { match: ['stuffed toy', 'plush', 'teddy bear', 'llama', 'alpaca'], es: 'peluche', words: ['peluche', 'llama'], category: 'juguetes' },
  { match: ['toy', 'puzzle', 'jigsaw puzzle', 'wooden block'], es: 'juguete', words: ['rompecabezas', 'peluche'], category: 'juguetes' },
  { match: ['headphones', 'headset', 'earphone', 'audio equipment'], es: 'audífonos', words: ['audífonos'], category: 'tecno' },
  { match: ['watch', 'smartwatch', 'wrist', 'clock'], es: 'reloj', words: ['smartwatch'], category: 'tecno' },
  { match: ['charger', 'cable', 'usb', 'power adapter', 'electronics accessory'], es: 'cargador', words: ['cargador'], category: 'tecno' },
  { match: ['backpack', 'bag', 'luggage', 'school bag'], es: 'mochila', words: ['mochila'], category: 'escolar' },
  { match: ['crayon', 'pencil', 'colored pencil', 'school supplies', 'art supply', 'office supplies'], es: 'útiles', words: ['colores'], category: 'escolar' },
  { match: ['christmas tree', 'christmas', 'christmas decoration', 'ornament'], es: 'Navidad', words: ['navidad', 'árbol'], category: 'fiestas' },
  { match: ['jewellery', 'jewelry', 'earrings', 'necklace', 'ring', 'bracelet'], es: 'bisutería', words: ['aretes', 'collar'], category: 'belleza' },
  { match: ['boot', 'ankle boot', 'chelsea boot', 'high heels', 'ballet flat', 'loafer'], es: 'botines', words: ['botines', 'botas', 'ballerinas'], category: 'calzado' },
  { match: ['handbag', 'shoulder bag', 'purse', 'wallet'], es: 'cartera', words: ['cartera'], category: 'mujer' },
  { match: ['loudspeaker', 'speaker', 'subwoofer', 'sound box'], es: 'parlante', words: ['parlante'], category: 'tecno' },
  { match: ['computer keyboard', 'keyboard', 'peripheral', 'input device'], es: 'teclado', words: ['teclado'], category: 'tecno' },
  { match: ['mouse', 'computer mouse'], es: 'mouse', words: ['mouse'], category: 'tecno' },
  { match: ['small appliance', 'home appliance', 'kitchen appliance', 'major appliance'], es: 'electrodoméstico', words: [], category: 'electro' },
  { match: ['blender', 'mixer', 'juicer'], es: 'licuadora', words: ['licuadora'], category: 'electro' },
  { match: ['coffeemaker', 'coffee maker', 'espresso machine', 'drip coffee maker'], es: 'cafetera', words: ['cafetera'], category: 'electro' },
  { match: ['microwave oven', 'microwave', 'oven', 'toaster oven'], es: 'microondas', words: ['microondas'], category: 'electro' },
  { match: ['toaster'], es: 'tostadora', words: ['tostadora'], category: 'electro' },
  { match: ['deep fryer', 'air fryer', 'fryer'], es: 'freidora', words: ['freidora'], category: 'electro' },
  { match: ['rice cooker', 'slow cooker', 'pressure cooker'], es: 'arrocera', words: ['arrocera'], category: 'electro' },
  { match: ['mechanical fan', 'fan', 'ceiling fan'], es: 'ventilador', words: ['ventilador'], category: 'electro' },
  { match: ['vacuum cleaner', 'vacuum'], es: 'aspiradora', words: ['aspiradora'], category: 'electro' },
  { match: ['washing machine', 'clothes dryer', 'laundry'], es: 'lavadora', words: ['lavadora'], category: 'electro' },
  { match: ['cookware', 'pot', 'frying pan', 'saucepan', 'kitchen'], es: 'ollas', words: ['ollas'], category: 'hogar' },
  { match: ['basket', 'storage basket', 'box', 'organizer'], es: 'organizador', words: ['organizadores'], category: 'hogar' },
];

const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export interface PhotoMatch {
  /** Lo que reconocimos, en español, para mostrarlo al cliente. */
  detected: string[];
  /** Productos ordenados por parecido (los que no coinciden van al final, por más vendidos). */
  ranked: Product[];
  /** Categoría sugerida para afinar. */
  category?: string;
}

export function matchProducts(labels: VisionLabel[], products: Product[]): PhotoMatch {
  const hits = MAP.map((m) => {
    const score = Math.max(0, ...labels.filter((l) => m.match.includes(norm(l.name))).map((l) => l.score));
    return { m, score };
  }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score);

  const scoreOf = (p: Product) => {
    const title = norm(p.title);
    return hits.reduce((acc, { m, score }) =>
      acc + (m.words.some((w) => title.includes(norm(w))) ? score * 2 : 0) + (m.category === p.category ? score : 0), 0);
  };
  const ranked = [...products].map((p) => ({ p, sc: scoreOf(p) })).sort((a, b) => b.sc - a.sc || b.p.sold - a.p.sold).map((x) => x.p);
  const category = hits.find((h) => h.m.category)?.m.category ?? (ranked[0] && scoreOf(ranked[0]) > 0 ? ranked[0].category : undefined);
  return {
    detected: [...new Set(hits.map((h) => h.m.es))].slice(0, 4),
    ranked,
    category: CATEGORIES.some((c) => c.id === category) ? category : undefined,
  };
}
