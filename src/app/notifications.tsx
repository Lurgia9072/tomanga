import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Empty, Header } from '../components/ui';
import { pushStatus, pushSupported, requestPush } from '../lib/push';
import { useStore, type AppNotification, type NotifKind } from '../lib/store';
import { C, R } from '../lib/theme';
import { nowMs, timeAgo } from '../lib/utils';

const TABS: { id: 'all' | NotifKind; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'pedido', label: '📦 Pedidos' },
  { id: 'precio', label: '🛒 Carrito y precios' },
  { id: 'oferta', label: '⚡ Ofertas' },
  { id: 'regalo', label: '🎁 Regalos' },
];

const KIND_BG: Record<NotifKind, string> = { regalo: '#FFF1E6', oferta: '#FFF4D6', precio: C.brandSoft, pedido: '#E8F1FF' };

/** Bandeja de notificaciones (como la de Temu): regalos, ofertas, bajadas de precio y pedidos. */
export default function Notifications() {
  const { s, dispatch } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('all');
  const [push, setPush] = useState<'granted' | 'denied' | 'undetermined' | null>(null);
  const [now] = useState(nowMs);

  useEffect(() => { pushStatus().then(setPush).catch(() => setPush('denied')); }, []);

  // Primero lo no leído e importante (pedidos y carrito), luego lo más reciente.
  const list = s.notifications
    .filter((n) => tab === 'all' || n.kind === tab)
    .sort((a, b) => Number(a.read) - Number(b.read) || (a.priority ?? 3) - (b.priority ?? 3) || b.createdAt - a.createdAt);
  const unread = s.notifications.filter((n) => !n.read).length;
  const count = (k: NotifKind) => s.notifications.filter((n) => n.kind === k && !n.read).length;

  const open = (n: AppNotification) => {
    dispatch({ type: 'readNotif', id: n.id });
    if (n.href) router.push(n.href as never);
  };

  return (
    <View style={{ flex: 1 }}>
      <Header
        title="Notificaciones"
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            {unread > 0 && <Pressable onPress={() => dispatch({ type: 'readAllNotifs' })} hitSlop={8}><Text style={st.link}>Leer todo</Text></Pressable>}
            <Pressable onPress={() => router.push('/notification-settings')} hitSlop={8} accessibilityLabel="Ajustes de notificaciones">
              <Ionicons name="settings-outline" size={21} color={C.text} />
            </Pressable>
          </View>
        }
      />
      <View style={st.tabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
          {TABS.map((t) => {
            const c = t.id === 'all' ? unread : count(t.id);
            return <Chip key={t.id} label={c ? `${t.label} · ${c}` : t.label} active={tab === t.id} onPress={() => setTab(t.id)} />;
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, gap: 10, paddingBottom: 40 }}>
        {pushSupported && push && push !== 'granted' && (
          <View style={st.ask}>
            <Text style={{ fontSize: 30 }}>🔔</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '900', color: C.white }}>No te pierdas tus regalos</Text>
              <Text style={{ color: C.brandSoft2, fontSize: 12, marginTop: 2 }}>Te avisamos cuando tus favoritos bajan de precio, de las ofertas relámpago y de tu pedido.</Text>
              <Button
                small
                variant="brand"
                title={push === 'denied' ? 'Actívalas en Ajustes del celular' : 'Activar notificaciones'}
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
                onPress={async () => setPush((await requestPush()) ? 'granted' : 'denied')}
              />
            </View>
          </View>
        )}

        {list.length === 0 ? (
          <Empty icon="notifications-outline" title="Sin notificaciones" text="Aquí verás tus regalos, ofertas y el estado de tus pedidos." />
        ) : (
          list.map((n) => (
            <Pressable key={n.id} onPress={() => open(n)} style={({ pressed }) => [st.item, !n.read && st.unread, pressed && { opacity: 0.85 }]}>
              <View style={[st.icon, { backgroundColor: KIND_BG[n.kind] }]}><Text style={{ fontSize: 22 }}>{n.emoji}</Text></View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {n.priority === 1 && !n.read && <Text style={st.important}>IMPORTANTE</Text>}
                  <Text style={[st.title, !n.read && { fontWeight: '900' }]} numberOfLines={1}>{n.title}</Text>
                  {!n.read && <View style={st.dot} />}
                </View>
                <Text style={st.body} numberOfLines={3}>{n.body}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
                  <Text style={st.time}>{timeAgo(n.createdAt, now)}</Text>
                  {n.gift === 'welcomeCoupon' && (
                    s.couponClaimed ? (
                      <Text style={[st.link, { color: C.sub }]}>✓ Reclamado</Text>
                    ) : (
                      <Button small variant="deal" title="Reclamar S/ 20" onPress={() => { dispatch({ type: 'claimCoupon' }); dispatch({ type: 'readNotif', id: n.id }); }} />
                    )
                  )}
                  {n.href && !n.gift && <Text style={st.link}>Ver ›</Text>}
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  tabs: { backgroundColor: C.white, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  link: { color: C.brandDeep, fontWeight: '800', fontSize: 13 },
  ask: { flexDirection: 'row', gap: 12, backgroundColor: C.brandInk, borderRadius: R.lg, padding: 14 },
  item: { flexDirection: 'row', gap: 12, backgroundColor: C.white, borderRadius: R.lg, padding: 12 },
  unread: { borderLeftWidth: 4, borderLeftColor: C.deal },
  icon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 14, color: C.text, fontWeight: '700' },
  important: { fontSize: 9, fontWeight: '900', color: C.white, backgroundColor: C.price, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 3, overflow: 'hidden' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.deal },
  body: { fontSize: 13, color: C.sub, lineHeight: 18 },
  time: { fontSize: 11, color: C.mute },
});
