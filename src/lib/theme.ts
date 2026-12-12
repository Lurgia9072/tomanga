// Paleta de Tomanga. El color de marca es #B9D175 (verde lima).
// Como es un tono claro, el texto sobre él va en verde oscuro para que se lea bien.
export const C = {
  brand: '#B9D175',
  brandDark: '#8DAA45',
  brandDeep: '#2F4A0F',
  brandInk: '#1F3308',
  brandSoft: '#F2F8E3',
  chart: '#6F8C2A', // barras: versión más oscura de la marca (contraste ≥ 3:1 sobre blanco)
  brandSoft2: '#E5F0C8',
  deal: '#FF5A1F', // urgencia: ofertas relámpago
  price: '#E5361B', // precios
  gold: '#F5A800', // estrellas / premios
  blue: '#2D7FF9',
  text: '#1B1B1B',
  sub: '#6E6E6E',
  mute: '#A3A3A3',
  border: '#ECECE8',
  bg: '#F6F6F3',
  white: '#FFFFFF',
  yape: '#742284',
  plin: '#00BFB3',
  whatsapp: '#25D366',
};

export const R = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
} as const;
