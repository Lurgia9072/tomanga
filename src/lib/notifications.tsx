import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import type { Product } from '../data/catalog';
import { FREE_SHIPPING_FROM } from '../data/peru';
import { useAuth } from './auth';
import { onPushTap, pushNow, scheduleEngagement, setAppBadge } from './push';
import { useStore, type AppNotification } from './store';
import { discount, nowMs, soles } from './utils';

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
  const mk = (n: Omit<AppNotification, 'createdAt' | 'read'>, minutesAgo: number): AppNotification => ({ ...n, createdAt: now - minutesAgo * 60000, read: false });

  if (!couponClaimed) {
    out.push(mk({ id: 'gift-welcome', kind: 'regalo', emoji: '🎁', title: 'Tienes un regalo: cupón de S/ 20', body: 'Para tu primera compra desde S/ 49. Reclámalo antes de que venza.', gift: 'welcomeCoupon' }, 0));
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
    out.push(mk({ id: `${day}-cart`, kind: 'oferta', emoji: '🛒', title: 'Tu carrito te espera', body: `Tienes ${cartCount} ${cartCount === 1 ? 'producto' : 'productos'}. Los precios de oferta pueden terminar hoy.`, href: '/cart' }, 120));
  }

  if (first) {
    out.push(mk({ id: 'tip-wholesale', kind: 'oferta', emoji: '📦', title: 'Compra por mayor y paga menos', body: 'Desde 6 unidades el precio baja solo. Ideal para revender en tu ciudad.', href: '/search?mayor=1' }, 240));
  }
  return out;
}

/** Genera las notificaciones del día, programa los avisos push y abre lo que el cliente toca. */
export function NotificationsManager() {
  const { s, dispatch, allProducts } = useStore();
  const { user, guest } = useAuth();
  const active = s.hydrated && (!!user || guest) && s.mode === 'buyer';

  useEffect(() => {
    if (!active) return;
    const now = nowMs();
    if (s.notifDay === dayKey(now)) return;
    dispatch({
      type: 'notify', day: dayKey(now),
      items: dailyNotifications({ now, products: allProducts, favorites: s.favorites, recent: s.recent, cartCount: s.cart.length, couponClaimed: s.couponClaimed, first: !s.notifDay }),
    });
  }, [active, s.notifDay, s.favorites, s.recent, s.cart.length, s.couponClaimed, allProducts, dispatch]);

  // Avisos en el celular: se reprograman al cambiar el carrito.
  const cartCount = s.cart.length;
  const flashDeal = s.notifications.find((n) => n.kind === 'oferta' && n.productId);
  useEffect(() => {
    if (!active) return;
    scheduleEngagement({ cartCount, deal: flashDeal && { title: flashDeal.title, body: flashDeal.body, href: flashDeal.href ?? '/' } }).catch(() => {});
  }, [active, cartCount, flashDeal]);

  // Cambios de pedido: también como aviso push.
  const lastOrderNotif = useRef<string | null>(null);
  const newestOrder = s.notifications.find((n) => n.kind === 'pedido');
  useEffect(() => {
    if (!s.hydrated || !newestOrder) return;
    if (lastOrderNotif.current && lastOrderNotif.current !== newestOrder.id && !newestOrder.read) {
      pushNow(`${newestOrder.emoji} ${newestOrder.title}`, newestOrder.body, newestOrder.href).catch(() => {});
    }
    lastOrderNotif.current = newestOrder.id;
  }, [s.hydrated, newestOrder]);

  const unread = s.notifications.filter((n) => !n.read).length;
  useEffect(() => { setAppBadge(unread); }, [unread]);

  useEffect(() => onPushTap((href) => router.push(href as never)), []);

  return null;
}
