import type { MarketId, Store } from '../data/catalog';
import { DEPARTMENTS, SAME_DAY_CUTOFF } from '../data/peru';
import { DEPT_POINTS, LIMA_DISTRICTS, MARKET_POINTS, distanceKm, type Point } from '../data/places';
import { addDays, shortDate } from './utils';

/** Dónde está el cliente: lo elige a mano o lo toma del GPS. */
export interface CustomerLocation {
  department: string;
  district?: string;
  point?: Point;
  source: 'gps' | 'manual';
}

export const isLimaDept = (d?: string) => d === 'Lima' || d === 'Callao';

/** Punto del cliente: GPS, o el centro de su distrito, o la capital de su departamento. */
export function customerPoint(loc: CustomerLocation): Point | undefined {
  if (loc.point) return loc.point;
  const d = loc.district && LIMA_DISTRICTS.find((x) => x.name === loc.district);
  return d || DEPT_POINTS[loc.department];
}

/** Origen de un envío: un mercado conocido o el punto exacto de una tienda. */
export type Origin = MarketId | Point;
const originPoint = (o: Origin): Point => (typeof o === 'string' ? MARKET_POINTS[o] : o);

/** Dónde despacha una tienda: su punto en el mapa o la entrada de su mercado. */
export function storeOrigin(st?: Pick<Store, 'market' | 'point'> | null): Origin {
  return st?.point ?? st?.market ?? 'gamarra';
}

/** Km de un origen (mercado o tienda) al cliente. */
export function kmTo(o: Origin, loc: CustomerLocation | null) {
  const p = loc && customerPoint(loc);
  return p ? distanceKm(originPoint(o), p) : undefined;
}

/** Departamento de un punto, si está fuera de Lima y Callao (tiendas de provincia). */
function provinceOf(p: Point): string | undefined {
  if (distanceKm(p, MARKET_POINTS.gamarra) < 70) return undefined;
  return Object.entries(DEPT_POINTS).map(([name, pt]) => ({ name, km: distanceKm(p, pt) })).sort((a, b) => a.km - b.km)[0]?.name;
}

/** Km de la tienda (su mercado) al cliente. */
export function kmToMarket(market: MarketId, loc: CustomerLocation | null) {
  const p = loc && customerPoint(loc);
  return p ? distanceKm(MARKET_POINTS[market], p) : undefined;
}

export interface Eta {
  minDays: number;
  maxDays: number;
  /** Km hasta la tienda más lejana del pedido. */
  km?: number;
  /** "Llega hoy", "Llega mañana", "Llega en 2 a 4 días". */
  title: string;
  /** "sáb 12 dic – mar 15 dic". */
  dates: string;
  /** Por qué ese tiempo: "Las tiendas están a 6 km de ti". */
  reason: string;
  /** true si llega hoy o mañana. */
  fast: boolean;
}

const fmtKm = (km: number) => (km < 10 ? km.toFixed(1) : Math.round(km).toString());

/**
 * Cuándo llega un pedido según dónde están las tiendas y dónde está el cliente.
 * - Lima cerca (≤ 15 km): hoy si se pide antes de las 2 p. m., si no mañana.
 * - Lima lejos: 1 a 2 días.
 * - Provincias: envío por agencia, 2 a 4 días + los días extra del departamento.
 */
export function estimateDelivery(origins: Origin[], loc: CustomerLocation | null, now: number): Eta {
  const date = new Date(now);
  const beforeCutoff = date.getHours() < SAME_DAY_CUTOFF;
  const uniq = [...new Set(origins.map((o) => (typeof o === 'string' ? o : `${o.lat.toFixed(4)},${o.lng.toFixed(4)}`)))].map((k) => origins.find((o) => (typeof o === 'string' ? o : `${o.lat.toFixed(4)},${o.lng.toFixed(4)}`) === k)!);
  const provinces = uniq.map((o) => provinceOf(originPoint(o))).filter((d): d is string => !!d);
  let min: number;
  let max: number;
  let reason: string;
  let km: number | undefined;

  if (!loc) {
    min = beforeCutoff ? 0 : 1; max = 2;
    reason = 'Elige tu ubicación para ver la fecha exacta';
  } else if (provinces.length) {
    // Tienda de provincia: reparto local si el cliente está cerca, si no, por agencia.
    km = Math.max(0, ...uniq.map((o) => kmTo(o, loc) ?? 500));
    if (km <= 30) { min = beforeCutoff ? 0 : 1; max = 1; reason = `La tienda está a ${fmtKm(km)} km de ti`; }
    else {
      const extra = isLimaDept(loc.department) ? 1 : DEPARTMENTS.find((d) => d.name === loc.department)?.extra ?? 1;
      min = 2 + extra; max = 4 + extra;
      reason = `Envío por agencia (Shalom, Olva) desde ${provinces[0]} · ${Math.round(km)} km`;
    }
  } else if (isLimaDept(loc.department)) {
    km = Math.max(0, ...uniq.map((o) => kmTo(o, loc) ?? 10));
    if (km <= 15) { min = beforeCutoff ? 0 : 1; max = min; }
    else if (km <= 30) { min = 1; max = 1; }
    else { min = 1; max = 2; }
    const where = uniq.length > 1 ? 'Las tiendas de tu pedido están' : 'La tienda está';
    reason = `${where} a ${fmtKm(km)} km de ti${min === 0 ? ' · pide antes de las 2 p. m.' : ''}`;
  } else {
    const extra = DEPARTMENTS.find((d) => d.name === loc.department)?.extra ?? 1;
    km = DEPT_POINTS[loc.department] ? Math.round(distanceKm(MARKET_POINTS.gamarra, DEPT_POINTS[loc.department])) : undefined;
    min = 2 + extra; max = 4 + extra;
    reason = `Envío por agencia (Shalom, Olva) a ${loc.department}${km ? ` · ${km} km` : ''}`;
  }

  const title = max === 0 ? 'Llega hoy' : min === 0 ? 'Llega hoy o mañana' : max === 1 ? 'Llega mañana' : min === max ? `Llega en ${min} días` : `Llega en ${min} a ${max} días`;
  const dates = min === max ? shortDate(addDays(min, date)) : `${shortDate(addDays(min, date))} – ${shortDate(addDays(max, date))}`;
  return { minDays: min, maxDays: max, km, title, dates, reason, fast: max <= 1 };
}

/** Fin del día (23:59) a N días de una fecha: sirve para guardar la fecha de entrega del pedido. */
export const endOfDayIn = (days: number, from: number) => {
  const d = addDays(days, new Date(from));
  d.setHours(23, 59, 0, 0);
  return d.getTime();
};
