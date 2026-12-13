import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { getStore, PRODUCTS, type MarketId, type Product, type SaleType, type Store } from '../data/catalog';
import type { PaymentId, ShipMethod } from '../data/peru';
import type { Point } from '../data/places';
import type { CustomerLocation } from './delivery';
import { livePrice } from './pricing';
import { nowMs, shortDate, unitPrice } from './utils';

export interface CartLine {
  key: string; // producto + variante
  productId: string;
  color?: string;
  size?: string;
  qty: number;
  selected: boolean;
  /** Precio por unidad cuando lo agregó (para avisar si baja o sube). */
  addedUnit?: number;
}

export type OrderStatus = 'pagado' | 'preparando' | 'en_camino' | 'entregado';

export interface Order {
  id: string;
  createdAt: number;
  lines: { productId: string; qty: number; unit: number; color?: string; size?: string }[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  method: ShipMethod['id'];
  payment: PaymentId;
  address: string;
  department: string;
  status: OrderStatus;
  /** Fecha de entrega estimada (rango, en ms). */
  etaMin?: number;
  etaMax?: number;
}

export interface Address {
  name: string;
  phone: string;
  department: string;
  district: string;
  line: string;
}

/** Tipo de negocio de versiones anteriores; hoy solo se usa para migrar perfiles guardados. */
export type BusinessType = 'emprendedor' | 'mayorista' | 'fabricante' | 'importador';

export interface SellerProfile {
  /** Cómo vende la tienda: por menor y mayor, solo mayor o solo menor. */
  sale?: SaleType;
  /** Fabrica sus propios productos en el Perú (taller, confección). */
  maker?: boolean;
  /** @deprecated perfiles antiguos: se convierte con sellerSale / sellerMaker. */
  type?: BusinessType;
  /** Logo subido (data URI JPEG de 256 px). */
  logoUri?: string;
  /** @deprecated ícono y color de versiones anteriores. */
  logo?: string;
  color?: string;
  /** WhatsApp o celular de contacto del negocio (9 dígitos). */
  phone?: string;
  email?: string;
  /** Instagram, Facebook, TikTok o web (opcional). */
  social?: string;
  /** Razón social o nombre del titular (opcional). */
  legalName?: string;
  categories: string[];
  reference: string;
  createdAt: number;
  storeName: string;
  /** Emporio (gamarra, mesa-redonda…) si la tienda está en uno; vacío si no. */
  market?: string;
  /** Punto marcado en el mapa. */
  point?: Point;
  /** Calle y número: "Av. Perú 1234". */
  address?: string;
  /** Distrito o ciudad, calculado del mapa: "Los Olivos". */
  area?: string;
  department?: string;
  /** Galería, centro comercial o edificio (opcional). */
  gallery: string;
  level: string;
  stand: string;
  ruc: string;
  yape: string;
}

export type Mode = 'buyer' | 'seller';

export type NotifKind = 'oferta' | 'precio' | 'pedido' | 'regalo';

export interface AppNotification {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  emoji: string;
  /** A dónde lleva al tocarla. */
  href?: string;
  productId?: string;
  /** Regalo que se puede reclamar desde la bandeja. */
  gift?: 'welcomeCoupon';
  /** 1 = importante (pedido, carrito), 2 = medio, 3 = informativo. */
  priority?: 1 | 2 | 3;
  /** Ya se envió por correo/WhatsApp. */
  sent?: boolean;
}

export interface NotifPrefs {
  channels: { app: boolean; email: boolean; whatsapp: boolean };
  kinds: Record<NotifKind, boolean>;
}

export const DEFAULT_PREFS: NotifPrefs = {
  channels: { app: true, email: true, whatsapp: true },
  kinds: { pedido: true, precio: true, oferta: true, regalo: true },
};

interface State {
  hydrated: boolean;
  mode: Mode;
  cart: CartLine[];
  favorites: string[];
  following: string[];
  orders: Order[];
  address: Address | null;
  couponClaimed: boolean;
  couponUsed: boolean;
  seller: SellerProfile | null;
  sellerProducts: Product[];
  recent: string[];
  notifications: AppNotification[];
  /** Último día (AAAA-MM-DD) en que se generaron las notificaciones diarias. */
  notifDay: string;
  /** Ubicación del cliente para calcular tiempos de entrega y tiendas cercanas. */
  location: CustomerLocation | null;
  /** Último precio avisado por producto (carrito y favoritos). */
  priceSeen: Record<string, number>;
  /** Interés por categoría según el tiempo que mira productos (lógica tipo TikTok). */
  interest: Record<string, number>;
  notifPrefs: NotifPrefs;
}

const initial: State = {
  hydrated: false,
  mode: 'buyer',
  cart: [],
  favorites: [],
  following: [],
  orders: [],
  address: null,
  couponClaimed: false,
  couponUsed: false,
  seller: null,
  sellerProducts: [],
  recent: [],
  notifications: [],
  notifDay: '',
  location: null,
  priceSeen: {},
  interest: {},
  notifPrefs: DEFAULT_PREFS,
};

type Action =
  | { type: 'hydrate'; state: Partial<State> }
  | { type: 'add'; productId: string; qty: number; color?: string; size?: string; unit?: number }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'toggleSelect'; key: string }
  | { type: 'selectAll'; value: boolean }
  | { type: 'fav'; productId: string }
  | { type: 'follow'; storeId: string }
  | { type: 'order'; order: Order }
  | { type: 'orderStatus'; id: string; status: OrderStatus; at: number }
  | { type: 'address'; address: Address }
  | { type: 'claimCoupon' }
  | { type: 'mode'; mode: Mode }
  | { type: 'seller'; seller: SellerProfile }
  | { type: 'sellerProduct'; product: Product }
  | { type: 'viewed'; productId: string }
  | { type: 'notify'; items: AppNotification[]; day?: string }
  | { type: 'readNotif'; id: string }
  | { type: 'readAllNotifs' }
  | { type: 'markSent'; ids: string[] }
  | { type: 'priceSeen'; prices: Record<string, number> }
  | { type: 'location'; location: CustomerLocation }
  | { type: 'dwell'; category: string; secs: number }
  | { type: 'notifPrefs'; prefs: NotifPrefs }
  | { type: 'reset' };

const ORDER_TEXT: Record<OrderStatus, [string, string, string]> = {
  pagado: ['✅', 'Pedido confirmado', 'La tienda ya está preparando tu pedido.'],
  preparando: ['📦', 'Tu pedido se está empacando', 'Sale hoy de la tienda.'],
  en_camino: ['🚚', 'Tu pedido va en camino', 'Llega pronto. Puedes seguirlo en tiempo real.'],
  entregado: ['🎉', '¡Pedido entregado!', 'Cuéntanos qué te pareció y gana puntos.'],
};

function orderNotif(id: string, status: OrderStatus, at: number, eta?: { etaMin?: number; etaMax?: number }): AppNotification {
  const [emoji, title, body] = ORDER_TEXT[status];
  const when = eta?.etaMin && status !== 'entregado'
    ? ` Llega ${eta.etaMax && shortDate(new Date(eta.etaMax)) !== shortDate(new Date(eta.etaMin)) ? `entre el ${shortDate(new Date(eta.etaMin))} y el ${shortDate(new Date(eta.etaMax))}` : `el ${shortDate(new Date(eta.etaMin))}`}.`
    : '';
  return { id: `order-${id}-${status}`, kind: 'pedido', emoji, title, body: `${body}${when} Pedido ${id}.`, createdAt: at, read: false, href: `/order/${id}`, priority: 1 };
}

const lineKey = (id: string, color?: string, size?: string) => [id, color ?? '', size ?? ''].join('|');

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'hydrate': {
      // Quita del carrito y favoritos los productos que ya no existen (catálogo renovado).
      const ids = new Set([...PRODUCTS.map((p) => p.id), ...(a.state.sellerProducts ?? []).map((p) => p.id)]);
      const st = { ...a.state };
      if (st.cart) st.cart = st.cart.filter((l) => ids.has(l.productId));
      if (st.favorites) st.favorites = st.favorites.filter((id) => ids.has(id));
      return { ...s, ...st, notifPrefs: { ...DEFAULT_PREFS, ...st.notifPrefs }, hydrated: true };
    }
    case 'add': {
      const key = lineKey(a.productId, a.color, a.size);
      const found = s.cart.find((l) => l.key === key);
      const cart = found
        ? s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + a.qty, selected: true } : l))
        : [{ key, productId: a.productId, color: a.color, size: a.size, qty: a.qty, selected: true, addedUnit: a.unit }, ...s.cart];
      return { ...s, cart };
    }
    case 'qty':
      return { ...s, cart: s.cart.map((l) => (l.key === a.key ? { ...l, qty: Math.max(1, a.qty) } : l)) };
    case 'remove':
      return { ...s, cart: s.cart.filter((l) => l.key !== a.key) };
    case 'toggleSelect':
      return { ...s, cart: s.cart.map((l) => (l.key === a.key ? { ...l, selected: !l.selected } : l)) };
    case 'selectAll':
      return { ...s, cart: s.cart.map((l) => ({ ...l, selected: a.value })) };
    case 'fav':
      return {
        ...s,
        favorites: s.favorites.includes(a.productId)
          ? s.favorites.filter((f) => f !== a.productId)
          : [a.productId, ...s.favorites],
      };
    case 'follow':
      return {
        ...s,
        following: s.following.includes(a.storeId)
          ? s.following.filter((f) => f !== a.storeId)
          : [...s.following, a.storeId],
      };
    case 'order':
      return {
        ...s,
        notifications: [orderNotif(a.order.id, 'pagado', a.order.createdAt, a.order), ...s.notifications],
        orders: [a.order, ...s.orders],
        cart: s.cart.filter((l) => !l.selected),
        couponUsed: s.couponUsed || a.order.discount > 0,
      };
    case 'orderStatus':
      return {
        ...s,
        orders: s.orders.map((o) => (o.id === a.id ? { ...o, status: a.status } : o)),
        notifications: [orderNotif(a.id, a.status, a.at, s.orders.find((o) => o.id === a.id)), ...s.notifications],
      };
    case 'address':
      return { ...s, address: a.address };
    case 'claimCoupon':
      return { ...s, couponClaimed: true, notifications: s.notifications.map((n) => (n.gift === 'welcomeCoupon' ? { ...n, read: true } : n)) };
    case 'notify': {
      const ids = new Set(s.notifications.map((n) => n.id));
      const fresh = a.items.filter((n) => !ids.has(n.id));
      return { ...s, notifications: [...fresh, ...s.notifications].slice(0, 60), notifDay: a.day ?? s.notifDay };
    }
    case 'readNotif':
      return { ...s, notifications: s.notifications.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'readAllNotifs':
      return { ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) };
    case 'markSent':
      return { ...s, notifications: s.notifications.map((n) => (a.ids.includes(n.id) ? { ...n, sent: true } : n)) };
    case 'priceSeen':
      return { ...s, priceSeen: { ...s.priceSeen, ...a.prices } };
    case 'location':
      return { ...s, location: a.location };
    case 'dwell': {
      // Lo reciente pesa más: todo baja un poco y suma lo que acaba de mirar (máx. 60 s por vista).
      const decayed = Object.fromEntries(Object.entries(s.interest).map(([k, v]) => [k, Math.round(v * 0.95 * 10) / 10]));
      return { ...s, interest: { ...decayed, [a.category]: (decayed[a.category] ?? 0) + Math.min(60, a.secs) } };
    }
    case 'notifPrefs':
      return { ...s, notifPrefs: a.prefs };
    case 'mode':
      return { ...s, mode: a.mode };
    case 'seller':
      return { ...s, seller: a.seller };
    case 'sellerProduct':
      return { ...s, sellerProducts: [a.product, ...s.sellerProducts] };
    case 'reset':
      return { ...initial, hydrated: true };
    case 'viewed':
      return { ...s, recent: [a.productId, ...s.recent.filter((r) => r !== a.productId)].slice(0, 20) };
  }
}

const KEY = 'tomanga-state-v1';

interface Ctx {
  s: State;
  dispatch: React.Dispatch<Action>;
  product: (id: string) => Product | undefined;
  /** Tienda por id; 'mine' es la tienda del usuario vendedor. */
  storeOf: (id: string) => Store | undefined;
  allProducts: Product[];
  /** Hora usada para los precios del momento (se actualiza cada minuto). */
  now: number;
}

export const MY_STORE_ID = 'mine';

export function sellerSale(sp: SellerProfile): SaleType {
  if (sp.sale) return sp.sale;
  return sp.type === 'emprendedor' ? 'menor' : 'ambos';
}

export function sellerMaker(sp: SellerProfile): boolean {
  return sp.maker ?? sp.type === 'fabricante';
}

function sellerStore(sp: SellerProfile, followers: number): Store {
  return {
    id: MY_STORE_ID, name: sp.storeName, market: (sp.market || undefined) as MarketId | undefined, point: sp.point,
    address: sp.address, area: sp.area, gallery: sp.gallery, level: sp.gallery ? sp.level : '',
    stand: sp.stand, reference: sp.reference,
    rating: 5, followers, sales: 0, verified: false, wholesale: sellerSale(sp) !== 'menor',
    madeInPeru: sellerMaker(sp), responseMin: 10, logo: sp.logo || '🏪', logoUri: sp.logoUri, color: sp.color || '#E5F0C8',
    since: new Date(sp.createdAt).getFullYear(), ships: 'Despacha el mismo día',
  };
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, dispatch] = useReducer(reducer, initial);
  const ready = useRef(false);
  // Reloj de precios: se actualiza cada minuto (ofertas que empiezan o terminan).
  const [now, setNow] = useState(nowMs);
  useEffect(() => { const t = setInterval(() => setNow(nowMs()), 60000); return () => clearInterval(t); }, []);
  const livePrices = useMemo(() => PRODUCTS.map((p) => livePrice(p, now)), [now]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => dispatch({ type: 'hydrate', state: raw ? JSON.parse(raw) : {} }))
      .catch(() => dispatch({ type: 'hydrate', state: {} }))
      .finally(() => (ready.current = true));
  }, []);

  useEffect(() => {
    if (!ready.current) return;
    const { hydrated, ...rest } = s;
    AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
  }, [s]);

  const value = useMemo<Ctx>(() => {
    const allProducts = [...s.sellerProducts, ...livePrices];
    const mine = s.seller ? sellerStore(s.seller, s.following.includes(MY_STORE_ID) ? 1 : 0) : undefined;
    return {
      s, dispatch, allProducts,
      product: (id) => allProducts.find((p) => p.id === id),
      storeOf: (id) => (id === MY_STORE_ID ? mine : getStore(id)),
      now,
    };
  }, [s, livePrices, now]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore fuera de StoreProvider');
  return c;
}

/** Totales del carrito, con precio por mayor aplicado por producto (suma todas sus variantes). */
export function useCartTotals() {
  const { s, product } = useStore();
  return useMemo(() => {
    const qtyByProduct: Record<string, number> = {};
    for (const l of s.cart) if (l.selected) qtyByProduct[l.productId] = (qtyByProduct[l.productId] ?? 0) + l.qty;
    let subtotal = 0;
    let listTotal = 0;
    let count = 0;
    for (const l of s.cart) {
      const p = product(l.productId);
      if (!p || !l.selected) continue;
      const unit = unitPrice(p, qtyByProduct[l.productId]);
      subtotal += unit * l.qty;
      listTotal += p.oldPrice * l.qty;
      count += l.qty;
    }
    const coupon = s.couponClaimed && !s.couponUsed && subtotal >= 49 ? 20 : 0;
    return { subtotal, listTotal, saved: listTotal - subtotal, count, coupon, qtyByProduct };
  }, [s.cart, s.couponClaimed, s.couponUsed, product]);
}
