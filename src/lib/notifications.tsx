import { router } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { CATEGORIES, type Product } from '../data/catalog';
import { FREE_SHIPPING_FROM } from '../data/peru';
import { useAuth } from './auth';
import { onPushTap, pushNow, scheduleEngagement, setAppBadge } from './push';
import { queueOutbox } from './cloud';
import { INTEREST_NOTIFY, topInterest } from './foryou';
import { useStore, type AppNotification, type Order, type OrderStatus } from './store';
import { discount, soles } from './utils';

export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const dayIndex = (t: number) => Math.floor(t / 86400000);

/**
 * Notificaciones del día, como Temu: ofertas, tus favoritos con descuento, carrito y regalos.
 * Todo lo que dicen es real (precios y descuentos del catálogo). Se generan 1 vez al día.
 */
export function dailyNotifications(opts: {
  now: number; products: Product[]; favorites: string[]; recent: string[]; cartCount: number; couponClaimed: boolean; first: boolean;
}): AppNotification[] {
  const { now, products, favorites, recent, cartCount, couponClaimed, first } = opts;
  const day = dayKey(now);
  const di = dayIndex(now);
  const out: AppNotification[] = [];
  const mk = (n: Omit<AppNotification, 'createdAt' | 'read'>, minutesAgo: number): AppNotification => ({ priority: 3, ...n, createdAt: now - minutesAgo * 60000, read: false });

  if (!couponClaimed) {
    out.push(mk({ id: 'gift-welcome', kind: 'regalo', emoji: '🎁', priority: 2, title: 'Tienes un regalo: cupón de S/ 20', body: 'Para tu primera compra desde S/ 49. Reclámalo antes de que venza.', gift: 'welcomeCoupon' }, 0));
  } else {
    out.push(mk({ id: `${day}-gift`, kind: 'regalo', emoji: '🎁', title: 'Regalo del día: envío GRATIS', body: `En compras desde ${soles(FREE_SHIPPING_FROM)}. Llega en 24 h en Lima.`, href: '/' }, 2));
  }

  const flash = products.filter((p) => p.tags.includes('flash'));
  if (flash.length) {
    const p = flash[di % flash.length];
    out.push(mk({ id: `${day}-flash`, kind: 'oferta', emoji: '⚡', title: `Oferta relámpago: -${discount(p)}%`, body: `${p.title} a ${soles(p.price)}. Solo por hoy, quedan pocas unidades.`, href: `/product/${p.id}`, productId: p.id }, 35));
  }

  // Tus favoritos (o lo que viste) que están con descuento.
  const pool = (favorites.length ? favorites : recent).map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p && p.oldPrice > p.price);
  if (pool.length) {
    const p = pool[di % pool.length];
    out.push(mk({
      id: `${day}-price-${p.id}`, kind: 'precio', emoji: favorites.includes(p.id) ? '❤️' : '👀',
      title: favorites.includes(p.id) ? 'Tu favorito está en oferta' : 'Lo que viste está en oferta',
      body: `${p.title}: ${soles(p.price)} (antes ${soles(p.oldPrice)}, -${discount(p)}%).`, href: `/product/${p.id}`, productId: p.id,
    }, 80));
  }

  if (cartCount > 0) {
    out.push(mk({ id: `${day}-cart`, kind: 'oferta', emoji: '🛒', priority: 2, title: 'Tu carrito te espera', body: `Tienes ${cartCount} ${cartCount === 1 ? 'producto' : 'productos'}. Los precios de oferta pueden terminar hoy.`, href: '/cart' }, 120));
  }

  if (first) {
    out.push(mk({ id: 'tip-wholesale', kind: 'oferta', emoji: '📦', title: 'Compra por mayor y paga menos', body: 'Desde 6 unidades el precio baja solo. Ideal para revender en tu ciudad.', href: '/search?mayor=1' }, 240));
  }
  return out;
}

/** Cuándo pasa cada pedido a su siguiente estado (según su fecha de entrega). */
export function orderSchedule(o: Order): [OrderStatus, number][] {
  const c = o.createdAt;
  const etaMin = o.etaMin ?? c + 86400000;
  const sameDay = dayKey(etaMin) === dayKey(c);
  const at = (t: number, h: number) => { const d = new Date(t); d.setHours(h, 0, 0, 0); return d.getTime(); };
  const deliverAt = sameDay ? c + 5 * 3600000 : at(etaMin, 15);
  const shipAt = sameDay ? c + 2 * 3600000 : o.method === 'agency' ? c + 20 * 3600000 : at(etaMin, 9);
  return [['preparando', c + 15 * 60000], ['en_camino', Math.min(shipAt, deliverAt - 3600000)], ['entregado', deliverAt]];
}

const ORDER_FLOW: OrderStatus[] = ['pagado', 'preparando', 'en_camino', 'entregado'];

/**
 * Motor de notificaciones (prioridad como Temu):
 * 1. Pedidos: cada cambio de estado, con la fecha de llegada.
 * 2. Carrito: bajó de precio, subió porque terminó la oferta, la oferta termina pronto.
 * 3. Favoritos que bajan de precio y "más de lo que te gusta" (según lo que mira).
 * 4. Regalos y ofertas del día.
 * Los importantes también salen como aviso en el celular y, si hay Firebase, por correo y WhatsApp.
 */
export function NotificationsManager() {
  const { s, dispatch, allProducts, now } = useStore();
  const { user, guest } = useAuth();
  const active = s.hydrated && (!!user || guest) && s.mode === 'buyer';
  const prefs = s.notifPrefs;

  // Solo los tipos que el cliente quiere recibir.
  const push = useCallback((items: AppNotification[], day?: string) => {
    const allowed = items.filter((n) => prefs.kinds[n.kind] !== false);
    if (allowed.length || day) dispatch({ type: 'notify', items: allowed, day });
  }, [dispatch, prefs]);

  // 1) Notificaciones del día (una vez al día).
  useEffect(() => {
    if (!active || s.notifDay === dayKey(now)) return;
    push(dailyNotifications({ now, products: allProducts, favorites: s.favorites, recent: s.recent, cartCount: s.cart.length, couponClaimed: s.couponClaimed, first: !s.notifDay }), dayKey(now));
  }, [active, now, s.notifDay, s.favorites, s.recent, s.cart.length, s.couponClaimed, allProducts, push]);

  // 2) Vigilante de precios: carrito y favoritos (revisa cada minuto con el reloj de precios).
  useEffect(() => {
    if (!active) return;
    const inCart = new Set(s.cart.map((l) => l.productId));
    const watch = [...new Set([...inCart, ...s.favorites])];
    const seen: Record<string, number> = {};
    const out: AppNotification[] = [];
    const day = dayKey(now);
    for (const id of watch) {
      const p = allProducts.find((x) => x.id === id);
      if (!p) continue;
      const prev = s.priceSeen[id];
      if (prev === undefined || Math.abs(prev - p.price) >= 0.05) seen[id] = p.price;
      const where = inCart.has(id) ? 'de tu carrito' : 'favorito';
      if (prev !== undefined && p.price < prev - 0.05) {
        out.push({ id: `drop-${id}-${p.price}-${day}`, kind: 'precio', emoji: '📉', priority: inCart.has(id) ? 1 : 2, read: false, createdAt: now,
          title: `¡Bajó de precio! Producto ${where}`, body: `${p.title}: ahora ${soles(p.price)} (antes ${soles(prev)}). Ahorras ${soles(prev - p.price)} por unidad.`, href: `/product/${id}`, productId: id });
      } else if (prev !== undefined && p.price > prev + 0.05 && inCart.has(id)) {
        out.push({ id: `up-${id}-${p.price}-${day}`, kind: 'precio', emoji: '⏰', priority: 1, read: false, createdAt: now,
          title: 'Terminó la oferta de tu carrito', body: `${p.title} subió a ${soles(p.price)} (estaba a ${soles(prev)}). Revisa si hay otra oferta parecida.`, href: '/cart', productId: id });
      }
      // La oferta del carrito termina en menos de 3 horas.
      if (inCart.has(id) && p.live?.deal && p.live.endsAt && p.live.endsAt - now < 3 * 3600000) {
        const h = Math.max(1, Math.round((p.live.endsAt - now) / 3600000));
        out.push({ id: `ending-${id}-${day}`, kind: 'precio', emoji: '⏳', priority: 1, read: false, createdAt: now,
          title: `Tu oferta termina en ${h} h`, body: `${p.title} a ${soles(p.price)} solo hasta medianoche. Completa tu compra antes de que suba.`, href: '/cart', productId: id });
      }
    }
    if (Object.keys(seen).length) dispatch({ type: 'priceSeen', prices: seen });
    push(out);
  }, [active, now, allProducts, s.cart, s.favorites, s.priceSeen, dispatch, push]);

  // 3) Más de lo que le gusta (lógica tipo TikTok): una vez al día por categoría.
  const [topCat, topScore] = topInterest(s.interest)[0] ?? [];
  useEffect(() => {
    if (!active || !topCat || (topScore ?? 0) < INTEREST_NOTIFY) return;
    const cat = CATEGORIES.find((c) => c.id === topCat);
    const pick = allProducts.filter((p) => p.category === topCat && !s.recent.slice(0, 3).includes(p.id)).sort((a, b) => b.sold - a.sold)[0];
    if (!cat || !pick) return;
    push([{ id: `interest-${topCat}-${dayKey(now)}`, kind: 'oferta', emoji: '✨', priority: 2, read: false, createdAt: now,
      title: `Más ${cat.name.toLowerCase()} que te pueden gustar`, body: `Por lo que estuviste mirando: ${pick.title} a ${soles(pick.price)}${pick.live?.deal ? ' (en oferta hoy)' : ''}.`, href: `/search?category=${topCat}` }]);
  }, [active, topCat, topScore, now, allProducts, s.recent, push]);

  // 4) Avance de los pedidos según su fecha de entrega.
  useEffect(() => {
    if (!s.hydrated) return;
    for (const o of s.orders) {
      const i = ORDER_FLOW.indexOf(o.status);
      const next = orderSchedule(o).find(([st]) => ORDER_FLOW.indexOf(st) === i + 1);
      if (next && next[1] <= now) { dispatch({ type: 'orderStatus', id: o.id, status: next[0], at: next[1] }); break; }
    }
  }, [s.hydrated, s.orders, now, dispatch]);

  // 5) Avisos push en el celular (programados) y por correo/WhatsApp (los importantes).
  const cartCount = s.cart.length;
  const flashDeal = s.notifications.find((n) => n.kind === 'oferta' && n.productId);
  useEffect(() => {
    if (!active || !prefs.channels.app) return;
    scheduleEngagement({ cartCount, deal: flashDeal && { title: flashDeal.title, body: flashDeal.body, href: flashDeal.href ?? '/' } }).catch(() => {});
  }, [active, cartCount, flashDeal, prefs.channels.app]);

  const pending = s.notifications.filter((n) => !n.sent && !n.read && (n.priority ?? 3) <= 2);
  const sending = useRef(false);
  useEffect(() => {
    if (!s.hydrated || pending.length === 0 || sending.current) return;
    sending.current = true;
    const ids = pending.map((n) => n.id);
    (async () => {
      // Celular: los de prioridad 1 al instante.
      if (prefs.channels.app) {
        for (const n of pending.filter((x) => x.priority === 1).slice(0, 3)) await pushNow(`${n.emoji} ${n.title}`, n.body, n.href).catch(() => {});
      }
      if (user && !user.demo && (prefs.channels.email || prefs.channels.whatsapp)) {
        await queueOutbox(pending, { name: user.name, email: user.email ?? undefined, phone: s.address?.phone, prefs });
      }
      dispatch({ type: 'markSent', ids });
      sending.current = false;
    })();
  }, [s.hydrated, pending, prefs, user, s.address?.phone, dispatch]);

  const unread = s.notifications.filter((n) => !n.read).length;
  useEffect(() => { setAppBadge(unread); }, [unread]);

  useEffect(() => onPushTap((href) => router.push(href as never)), []);

  return null;
}
