import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { getStore, PRODUCTS, type MarketId, type Product, type Store } from '../data/catalog';
import type { PaymentId, ShipMethod } from '../data/peru';
import { unitPrice } from './utils';

export interface CartLine {
  key: string; // producto + variante
  productId: string;
  color?: string;
  size?: string;
  qty: number;
  selected: boolean;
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
}

export interface Address {
  name: string;
  phone: string;
  department: string;
  district: string;
  line: string;
}

export type BusinessType = 'emprendedor' | 'mayorista' | 'fabricante' | 'importador';

export interface SellerProfile {
  type: BusinessType;
  logo: string;
  color: string;
  categories: string[];
  reference: string;
  createdAt: number;
  storeName: string;
  market: string;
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
}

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
};

type Action =
  | { type: 'hydrate'; state: Partial<State> }
  | { type: 'add'; productId: string; qty: number; color?: string; size?: string }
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
  | { type: 'reset' };

const ORDER_TEXT: Record<OrderStatus, [string, string, string]> = {
  pagado: ['✅', 'Pedido confirmado', 'La tienda ya está preparando tu pedido.'],
  preparando: ['📦', 'Tu pedido se está empacando', 'Sale hoy de la tienda.'],
  en_camino: ['🚚', 'Tu pedido va en camino', 'Llega pronto. Puedes seguirlo en tiempo real.'],
  entregado: ['🎉', '¡Pedido entregado!', 'Cuéntanos qué te pareció y gana puntos.'],
};

function orderNotif(id: string, status: OrderStatus, at: number): AppNotification {
  const [emoji, title, body] = ORDER_TEXT[status];
  return { id: `order-${id}-${status}`, kind: 'pedido', emoji, title, body: `${body} Pedido ${id}.`, createdAt: at, read: false, href: `/order/${id}` };
}

const lineKey = (id: string, color?: string, size?: string) => [id, color ?? '', size ?? ''].join('|');

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'hydrate':
      return { ...s, ...a.state, hydrated: true };
    case 'add': {
      const key = lineKey(a.productId, a.color, a.size);
      const found = s.cart.find((l) => l.key === key);
      const cart = found
        ? s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + a.qty, selected: true } : l))
        : [{ key, productId: a.productId, color: a.color, size: a.size, qty: a.qty, selected: true }, ...s.cart];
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
        notifications: [orderNotif(a.order.id, 'pagado', a.order.createdAt), ...s.notifications],
        orders: [a.order, ...s.orders],
        cart: s.cart.filter((l) => !l.selected),
        couponUsed: s.couponUsed || a.order.discount > 0,
      };
    case 'orderStatus':
      return {
        ...s,
        orders: s.orders.map((o) => (o.id === a.id ? { ...o, status: a.status } : o)),
        notifications: [orderNotif(a.id, a.status, a.at), ...s.notifications],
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
}

export const MY_STORE_ID = 'mine';

function sellerStore(sp: SellerProfile, followers: number): Store {
  return {
    id: MY_STORE_ID, name: sp.storeName, market: sp.market as MarketId, gallery: sp.gallery, level: sp.level,
    stand: sp.stand, reference: sp.reference || 'Pregunta por la tienda en la entrada de la galería',
    rating: 5, followers, sales: 0, verified: false, wholesale: sp.type !== 'emprendedor',
    madeInPeru: sp.type === 'fabricante', responseMin: 10, logo: sp.logo, color: sp.color,
    since: new Date(sp.createdAt).getFullYear(), ships: 'Despacha el mismo día',
  };
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, dispatch] = useReducer(reducer, initial);
  const ready = useRef(false);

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
    const allProducts = [...s.sellerProducts, ...PRODUCTS];
    const mine = s.seller ? sellerStore(s.seller, s.following.includes(MY_STORE_ID) ? 1 : 0) : undefined;
    return {
      s, dispatch, allProducts,
      product: (id) => allProducts.find((p) => p.id === id),
      storeOf: (id) => (id === MY_STORE_ID ? mine : getStore(id)),
    };
  }, [s]);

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
