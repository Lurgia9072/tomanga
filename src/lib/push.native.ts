import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

// Mostrar el aviso aunque la app esté abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: true }),
});

export const pushSupported = true;

export async function pushStatus(): Promise<'granted' | 'denied' | 'undetermined'> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

/** Pide permiso (Android 13+ e iOS muestran el aviso del sistema). */
export async function requestPush(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('ofertas', {
      name: 'Ofertas y regalos',
      importance: AndroidImportance.HIGH,
      lightColor: '#B9D175',
    });
    await Notifications.setNotificationChannelAsync('pedidos', {
      name: 'Mis pedidos',
      importance: AndroidImportance.HIGH,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

const at = (hour: number, minute: number, channelId: string) => ({ type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId }) as const;

/**
 * Avisos programados en el propio celular (funcionan sin servidor):
 * regalo diario, ofertas relámpago y recordatorio del carrito.
 * Se vuelven a programar cada vez que cambia el carrito.
 */
export async function scheduleEngagement({ cartCount, deal }: { cartCount: number; deal?: { title: string; body: string; href: string } }) {
  if ((await pushStatus()) !== 'granted') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: { title: '⚡ Empezaron las ofertas relámpago', body: deal ? `${deal.title} · ${deal.body}` : 'Hasta -60% solo por unas horas. ¡Corre!', data: { href: deal?.href ?? '/' } },
    trigger: at(12, 23, 'ofertas'),
  });
  await Notifications.scheduleNotificationAsync({
    content: { title: '🎁 Tu regalo del día te espera', body: 'Entra y recíbelo antes de medianoche.', data: { href: '/notifications' } },
    trigger: at(20, 7, 'ofertas'),
  });
  if (cartCount > 0) {
    await Notifications.scheduleNotificationAsync({
      content: { title: '🛒 Tu carrito te espera', body: `Tienes ${cartCount} ${cartCount === 1 ? 'producto' : 'productos'} y quedan pocas unidades.`, data: { href: '/cart' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3 * 60 * 60, channelId: 'ofertas' },
    });
  }
}

/** Muestra un aviso ahora mismo (p. ej. cambio de estado del pedido). */
export async function pushNow(title: string, body: string, href?: string) {
  if ((await pushStatus()) !== 'granted') return;
  await Notifications.scheduleNotificationAsync({ content: { title, body, data: { href } }, trigger: null });
}

export function setAppBadge(n: number) {
  Notifications.setBadgeCountAsync(n).catch(() => {});
}

/** Al tocar un aviso, abre la pantalla que corresponde. */
export function onPushTap(go: (href: string) => void) {
  const sub = Notifications.addNotificationResponseReceivedListener((r) => {
    const href = r.notification.request.content.data?.href;
    if (typeof href === 'string') go(href);
  });
  return () => sub.remove();
}
