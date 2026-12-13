import type { MarketId } from './catalog';

export interface Point { lat: number; lng: number }

/** Ubicación aproximada de cada mercado (entrada principal). */
export const MARKET_POINTS: Record<MarketId, Point> = {
  gamarra: { lat: -12.068, lng: -77.013 },
  'mesa-redonda': { lat: -12.05, lng: -77.027 },
  capon: { lat: -12.053, lng: -77.031 },
  hueco: { lat: -12.054, lng: -77.028 },
  'polvos-azules': { lat: -12.061, lng: -77.034 },
};

/** Distritos de Lima Metropolitana y Callao (centro aproximado). */
export const LIMA_DISTRICTS: ({ name: string; dept: 'Lima' | 'Callao' } & Point)[] = [
  { name: 'Cercado de Lima', dept: 'Lima', lat: -12.0464, lng: -77.0428 },
  { name: 'La Victoria', dept: 'Lima', lat: -12.07, lng: -77.0167 },
  { name: 'Rímac', dept: 'Lima', lat: -12.029, lng: -77.03 },
  { name: 'Breña', dept: 'Lima', lat: -12.059, lng: -77.051 },
  { name: 'El Agustino', dept: 'Lima', lat: -12.045, lng: -76.995 },
  { name: 'San Luis', dept: 'Lima', lat: -12.076, lng: -76.995 },
  { name: 'Lince', dept: 'Lima', lat: -12.084, lng: -77.036 },
  { name: 'Jesús María', dept: 'Lima', lat: -12.075, lng: -77.048 },
  { name: 'Pueblo Libre', dept: 'Lima', lat: -12.076, lng: -77.064 },
  { name: 'San Isidro', dept: 'Lima', lat: -12.097, lng: -77.036 },
  { name: 'Magdalena del Mar', dept: 'Lima', lat: -12.09, lng: -77.07 },
  { name: 'San Miguel', dept: 'Lima', lat: -12.077, lng: -77.09 },
  { name: 'San Borja', dept: 'Lima', lat: -12.1, lng: -77.0 },
  { name: 'Surquillo', dept: 'Lima', lat: -12.113, lng: -77.02 },
  { name: 'Miraflores', dept: 'Lima', lat: -12.121, lng: -77.03 },
  { name: 'Barranco', dept: 'Lima', lat: -12.149, lng: -77.021 },
  { name: 'Santiago de Surco', dept: 'Lima', lat: -12.145, lng: -76.993 },
  { name: 'Chorrillos', dept: 'Lima', lat: -12.17, lng: -77.02 },
  { name: 'Santa Anita', dept: 'Lima', lat: -12.043, lng: -76.97 },
  { name: 'Ate', dept: 'Lima', lat: -12.025, lng: -76.92 },
  { name: 'La Molina', dept: 'Lima', lat: -12.08, lng: -76.93 },
  { name: 'San Juan de Lurigancho', dept: 'Lima', lat: -11.98, lng: -77.0 },
  { name: 'Independencia', dept: 'Lima', lat: -11.99, lng: -77.05 },
  { name: 'San Martín de Porres', dept: 'Lima', lat: -12.0, lng: -77.057 },
  { name: 'Los Olivos', dept: 'Lima', lat: -11.97, lng: -77.072 },
  { name: 'Comas', dept: 'Lima', lat: -11.931, lng: -77.049 },
  { name: 'Puente Piedra', dept: 'Lima', lat: -11.865, lng: -77.075 },
  { name: 'Carabayllo', dept: 'Lima', lat: -11.87, lng: -77.03 },
  { name: 'San Juan de Miraflores', dept: 'Lima', lat: -12.16, lng: -76.97 },
  { name: 'Villa María del Triunfo', dept: 'Lima', lat: -12.16, lng: -76.93 },
  { name: 'Villa El Salvador', dept: 'Lima', lat: -12.213, lng: -76.937 },
  { name: 'Chaclacayo', dept: 'Lima', lat: -11.98, lng: -76.77 },
  { name: 'Lurín', dept: 'Lima', lat: -12.275, lng: -76.87 },
  { name: 'Callao', dept: 'Callao', lat: -12.056, lng: -77.118 },
  { name: 'Bellavista', dept: 'Callao', lat: -12.06, lng: -77.1 },
  { name: 'Ventanilla', dept: 'Callao', lat: -11.875, lng: -77.13 },
];

/** Capitales de departamento (para ubicar por GPS y calcular días de envío). */
export const DEPT_POINTS: Record<string, Point> = {
  Lima: { lat: -12.0464, lng: -77.0428 }, Callao: { lat: -12.056, lng: -77.118 },
  Arequipa: { lat: -16.409, lng: -71.537 }, 'La Libertad': { lat: -8.112, lng: -79.029 },
  Lambayeque: { lat: -6.771, lng: -79.84 }, Piura: { lat: -5.194, lng: -80.632 },
  Ica: { lat: -14.068, lng: -75.728 }, Junín: { lat: -12.065, lng: -75.205 },
  Cusco: { lat: -13.532, lng: -71.967 }, Puno: { lat: -15.84, lng: -70.022 },
  Áncash: { lat: -9.528, lng: -77.528 }, Cajamarca: { lat: -7.164, lng: -78.5 },
  Huánuco: { lat: -9.93, lng: -76.242 }, Ayacucho: { lat: -13.159, lng: -74.224 },
  Tacna: { lat: -18.006, lng: -70.246 }, 'San Martín': { lat: -6.487, lng: -76.36 },
  Ucayali: { lat: -8.379, lng: -74.554 }, Loreto: { lat: -3.749, lng: -73.253 },
  'Madre de Dios': { lat: -12.593, lng: -69.189 }, Amazonas: { lat: -6.231, lng: -77.869 },
  Apurímac: { lat: -13.634, lng: -72.881 }, Huancavelica: { lat: -12.787, lng: -74.976 },
  Moquegua: { lat: -17.195, lng: -70.935 }, Pasco: { lat: -10.683, lng: -76.256 },
  Tumbes: { lat: -3.567, lng: -80.451 },
};

/** Distancia en km entre dos puntos (fórmula de haversine). */
export function distanceKm(a: Point, b: Point) {
  const R = 6371;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Del GPS al distrito (Lima/Callao) o al departamento más cercano. */
export function placeFromPoint(p: Point): { department: string; district?: string } {
  const near = LIMA_DISTRICTS.map((d) => ({ d, km: distanceKm(p, d) })).sort((a, b) => a.km - b.km)[0];
  if (near && near.km < 12) return { department: near.d.dept, district: near.d.name };
  const dept = Object.entries(DEPT_POINTS).map(([name, pt]) => ({ name, km: distanceKm(p, pt) })).sort((a, b) => a.km - b.km)[0];
  return { department: dept.name };
}

const fold = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca distritos de Lima/Callao y departamentos por nombre (sin tildes). */
export function searchPlaces(q: string): { label: string; sub: string; point: Point }[] {
  const k = fold(q.trim());
  const districts = LIMA_DISTRICTS.filter((d) => fold(d.name).includes(k)).map((d) => ({ label: d.name, sub: d.dept, point: { lat: d.lat, lng: d.lng } }));
  const depts = Object.entries(DEPT_POINTS).filter(([n]) => fold(n).includes(k)).map(([n, pt]) => ({ label: n, sub: 'Departamento', point: pt }));
  return [...districts, ...depts].slice(0, 6);
}
