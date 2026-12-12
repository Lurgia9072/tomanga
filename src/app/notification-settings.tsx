import { router } from 'expo-router';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Header } from '../components/ui';
import { useAuth } from '../lib/auth';
import { firebaseReady } from '../lib/firebase';
import { useStore, type NotifKind, type NotifPrefs } from '../lib/store';
import { C, R } from '../lib/theme';

const CHANNELS: { id: keyof NotifPrefs['channels']; icon: string; title: string; text: string }[] = [
  { id: 'app', icon: '🔔', title: 'En Tomanga', text: 'Bandeja y avisos en tu celular' },
  { id: 'email', icon: '✉️', title: 'Correo', text: 'Pedidos, precios del carrito y regalos' },
  { id: 'whatsapp', icon: '💬', title: 'WhatsApp', text: 'Solo lo importante: tu pedido y tu carrito' },
];

const KINDS: { id: NotifKind; icon: string; title: string; text: string }[] = [
  { id: 'pedido', icon: '📦', title: 'Mis pedidos', text: 'Confirmado, en preparación, en camino, entregado' },
  { id: 'precio', icon: '🛒', title: 'Carrito y precios', text: 'Bajó de precio, terminó la oferta, quedan pocas horas' },
  { id: 'oferta', icon: '⚡', title: 'Ofertas y recomendaciones', text: 'Relámpago, rebajas y lo que te gusta' },
  { id: 'regalo', icon: '🎁', title: 'Regalos y cupones', text: 'Cupones, envío gratis y regalos diarios' },
];

/** Cómo y qué quiere recibir el cliente (como en Temu: Ajustes → Notificaciones). */
export default function NotificationSettings() {
  const { s, dispatch } = useStore();
  const { user } = useAuth();
  const prefs = s.notifPrefs;
  const set = (next: NotifPrefs) => dispatch({ type: 'notifPrefs', prefs: next });
  const phone = s.address?.phone;

  return (
    <View style={{ flex: 1 }}>
      <Header title="Ajustes de notificaciones" />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 40 }}>
        <View style={st.block}>
          <Text style={st.h}>¿Por dónde te avisamos?</Text>
          {CHANNELS.map((c) => (
            <View key={c.id} style={st.row}>
              <Text style={{ fontSize: 22 }}>{c.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={st.title}>{c.title}</Text>
                <Text style={st.text}>
                  {c.id === 'email' && user?.email ? `${c.text} · ${user.email}` : c.id === 'whatsapp' ? (phone ? `${c.text} · +51 ${phone}` : 'Agrega tu celular al hacer tu primera compra') : c.text}
                </Text>
              </View>
              <Switch
                value={prefs.channels[c.id]}
                onValueChange={(v) => set({ ...prefs, channels: { ...prefs.channels, [c.id]: v } })}
                trackColor={{ true: C.brandDark, false: C.border }}
                thumbColor={C.white}
              />
            </View>
          ))}
          {!firebaseReady && <Text style={st.note}>Modo demo: el correo y WhatsApp se activan al conectar Firebase.</Text>}
        </View>

        <View style={st.block}>
          <Text style={st.h}>¿Qué quieres recibir?</Text>
          {KINDS.map((k) => (
            <View key={k.id} style={st.row}>
              <Text style={{ fontSize: 22 }}>{k.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={st.title}>{k.title}</Text>
                <Text style={st.text}>{k.text}</Text>
              </View>
              <Switch
                value={prefs.kinds[k.id]}
                disabled={k.id === 'pedido'}
                onValueChange={(v) => set({ ...prefs, kinds: { ...prefs.kinds, [k.id]: v } })}
                trackColor={{ true: C.brandDark, false: C.border }}
                thumbColor={C.white}
              />
            </View>
          ))}
          <Text style={st.note}>Los avisos de tus pedidos siempre están activos.</Text>
        </View>

        <Button title="Listo" onPress={() => (router.canGoBack() ? router.back() : router.replace('/notifications'))} />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  block: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.border },
  title: { fontWeight: '800', color: C.text },
  text: { fontSize: 12, color: C.sub, marginTop: 1 },
  note: { fontSize: 11.5, color: C.sub, marginTop: 8 },
});
