import type { BusinessType } from '../lib/store';

export const BUSINESS_TYPES: { id: BusinessType; emoji: string; name: string; text: string }[] = [
  { id: 'emprendedor', emoji: '🚀', name: 'Emprendedor', text: 'Vendo por unidad: ropa, accesorios, productos hechos por mí' },
  { id: 'mayorista', emoji: '📦', name: 'Mayorista', text: 'Vendo por docena o ciento a bodegas y revendedores' },
  { id: 'fabricante', emoji: '🧵', name: 'Fabricante / taller', text: 'Confecciono mis productos en mi taller en Perú' },
  { id: 'importador', emoji: '🚢', name: 'Importador', text: 'Traigo productos y los distribuyo en el Perú' },
];

export const BUSINESS_NAME: Record<BusinessType, string> = Object.fromEntries(
  BUSINESS_TYPES.map((b) => [b.id, b.name]),
) as Record<BusinessType, string>;

export const STORE_LOGOS = ['🏪', '👕', '👗', '👖', '🧶', '👟', '🧸', '🎒', '💍', '📱', '🌹', '🦙'];
export const STORE_COLORS = ['#E8F5E9', '#FCE4EC', '#E3F2FD', '#FFF3E0', '#EDE7F6', '#FFFDE7', '#E0F7FA', '#EFEBE9'];
