import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductImage } from '../components/ProductCard';
import { Empty, Header } from '../components/ui';
import { useStore } from '../lib/store';
import { C, R } from '../lib/theme';
import { shortDate, soles } from '../lib/utils';

const LABEL = { pagado: 'Pagado', preparando: 'Preparando', en_camino: 'En camino', entregado: 'Entregado' } as const;

export default function Orders() {
  const { s, product } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <Header title="Mis pedidos" />
      {s.orders.length === 0 ? (
        <Empty icon="cube-outline" title="Aún no tienes pedidos" text="Cuando compres, aquí verás dónde está tu paquete." action="Ir a comprar" onAction={() => router.replace('/')} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 10 }}>
          {s.orders.map((o) => (
            <Pressable key={o.id} style={st.card} onPress={() => router.push(`/order/${o.id}`)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '800', color: C.text }}>{o.id}</Text>
                <Text style={[st.status, o.status === 'entregado' && { color: C.sub }]}>{LABEL[o.status]}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 6, marginVertical: 10 }}>
                {o.lines.slice(0, 5).map((l, i) => { const p = product(l.productId); return p ? <ProductImage key={i} p={p} size={54} radius={8} /> : null; })}
              </View>
              <Text style={{ color: C.sub, fontSize: 12 }}>{shortDate(new Date(o.createdAt))} · {o.lines.reduce((n, l) => n + l.qty, 0)} productos · <Text style={{ color: C.text, fontWeight: '900' }}>{soles(o.total)}</Text></Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  status: { color: C.brandDeep, fontWeight: '900' },
});
