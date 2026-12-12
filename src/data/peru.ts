// Envíos, pagos y ubicaciones pensados para Perú.

export interface ShipMethod {
  id: 'express' | 'standard' | 'agency' | 'pickup';
  name: string;
  detail: string;
  cost: number;
  minDays: number;
  maxDays: number;
  icon: string;
  limaOnly?: boolean;
  provinceOnly?: boolean;
}

export const SHIP_METHODS: ShipMethod[] = [
  { id: 'express', name: 'Express Lima', detail: 'Pide antes de las 2 p. m. y llega hoy', cost: 9.9, minDays: 0, maxDays: 1, icon: 'flash', limaOnly: true },
  { id: 'standard', name: 'Delivery estándar', detail: 'A la puerta de tu casa', cost: 6.9, minDays: 1, maxDays: 2, icon: 'bicycle', limaOnly: true },
  { id: 'agency', name: 'Envío a agencia', detail: 'Shalom, Olva o Marvisur: recoges en tu ciudad', cost: 12, minDays: 2, maxDays: 4, icon: 'bus', provinceOnly: true },
  { id: 'pickup', name: 'Recojo en tienda', detail: 'Te esperamos en el stand, sin colas', cost: 0, minDays: 0, maxDays: 0, icon: 'storefront' },
];

// Días extra por departamento sobre el tiempo base del método.
export const DEPARTMENTS: { name: string; extra: number }[] = [
  { name: 'Lima', extra: 0 }, { name: 'Callao', extra: 0 }, { name: 'Arequipa', extra: 0 },
  { name: 'La Libertad', extra: 0 }, { name: 'Lambayeque', extra: 0 }, { name: 'Piura', extra: 1 },
  { name: 'Ica', extra: 0 }, { name: 'Junín', extra: 0 }, { name: 'Cusco', extra: 1 },
  { name: 'Puno', extra: 1 }, { name: 'Áncash', extra: 0 }, { name: 'Cajamarca', extra: 1 },
  { name: 'Huánuco', extra: 1 }, { name: 'Ayacucho', extra: 1 }, { name: 'Tacna', extra: 1 },
  { name: 'San Martín', extra: 2 }, { name: 'Ucayali', extra: 2 }, { name: 'Loreto', extra: 3 },
  { name: 'Madre de Dios', extra: 3 }, { name: 'Amazonas', extra: 2 }, { name: 'Apurímac', extra: 1 },
  { name: 'Huancavelica', extra: 1 }, { name: 'Moquegua', extra: 1 }, { name: 'Pasco', extra: 1 },
  { name: 'Tumbes', extra: 1 },
];

/** Hora límite para que la tienda despache el mismo día (Lima). */
export const SAME_DAY_CUTOFF = 14;

export const PAYMENTS = [
  { id: 'yape', name: 'Yape', detail: 'Paga escaneando el QR', color: '#742284', icon: 'qr-code' },
  { id: 'plin', name: 'Plin', detail: 'Desde tu app del banco', color: '#00BFB3', icon: 'phone-portrait' },
  { id: 'card', name: 'Tarjeta débito / crédito', detail: 'Visa, Mastercard, Amex, Diners', color: '#2D7FF9', icon: 'card' },
  { id: 'pagoefectivo', name: 'PagoEfectivo', detail: 'Paga en agentes y bodegas', color: '#F5A800', icon: 'cash' },
  { id: 'cod', name: 'Contraentrega', detail: 'Solo Lima, pagas al recibir', color: '#2F4A0F', icon: 'hand-left' },
] as const;

export type PaymentId = (typeof PAYMENTS)[number]['id'];

export const FREE_SHIPPING_FROM = 79; // S/ para envío gratis
