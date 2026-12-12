import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Header } from '../../components/ui';
import { C, R } from '../../lib/theme';
import { soles } from '../../lib/utils';

type St = 'nuevo' | 'listo' | 'recogido';
const INITIAL: { id: string; buyer: string; city: string; items: string; total: number; method: string; status: St }[] = [
  { id: 'TM48213', buyer: 'Milagros R.', city: 'Arequipa (Shalom)', items: '12 × Polo pima blanco M', total: 166.8, method: 'Agencia', status: 'nuevo' },
  { id: 'TM48219', buyer: 'Jorge Q.', city: 'SJL, Lima', items: '2 × Polera negra L', total: 89.8, method: 'Express hoy', status: 'nuevo' },
  { id: 'TM48224', buyer: 'Bodega Doña Rosa', city: 'Huancayo (Olva)', items: '24 × Leggings negro S/M', total: 396, method: 'Agencia', status: 'nuevo' },
  { id: 'TM48230', buyer: 'Carla P.', city: 'Miraflores, Lima', items: '1 × Vestido floral M', total: 39.9, method: 'Estándar', status: 'nuevo' },
  { id: 'TM48102', buyer: 'Luis A.', city: 'Callao', items: '3 × Jean mom 28', total: 149.7, method: 'Estándar', status: 'recogido' },
];

/** Flujo del vendedor: confirma → empaqueta → el motorizado de Tomanga recoge en el stand. */
export default function SellerOrders() {
  const [orders, setOrders] = useState(INITIAL);
  const [tab, setTab] = useState<St>('nuevo');
  const list = orders.filter((o) => o.status === tab);
  const set = (id: string, status: St) => setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));

  return (
    <View style={{ flex: 1 }}>
      <Header title="Pedidos" />
      <View style={{ flexDirection: 'row', gap: 8, padding: 12 }}>
        <Chip label={`Por preparar (${orders.filter((o) => o.status === 'nuevo').length})`} active={tab === 'nuevo'} onPress={() => setTab('nuevo')} />
        <Chip label={`Listos (${orders.filter((o) => o.status === 'listo').length})`} active={tab === 'listo'} onPress={() => setTab('listo')} />
        <Chip label="Enviados" active={tab === 'recogido'} onPress={() => setTab('recogido')} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, gap: 10, paddingBottom: 30 }}>
        {list.length === 0 && <Text style={{ textAlign: 'center', color: C.sub, marginTop: 30 }}>No hay pedidos aquí 🎉</Text>}
        {list.map((o) => (
          <View key={o.id} style={st.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '900', color: C.text }}>{o.id}</Text>
              <Text style={[st.method, o.method === 'Express hoy' && { backgroundColor: '#FFF1E6', color: C.deal }]}>{o.method}</Text>
            </View>
            <Text style={{ color: C.text, marginTop: 6 }}>{o.items}</Text>
            <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }}><Ionicons name="person-outline" size={12} /> {o.buyer} · {o.city}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
              <Text style={{ fontWeight: '900', fontSize: 16, color: C.text }}>{soles(o.total)}</Text>
              {o.status === 'nuevo' && <Button small title="Marcar empaquetado" icon="cube" onPress={() => set(o.id, 'listo')} />}
              {o.status === 'listo' && <Text style={{ color: C.brandDeep, fontWeight: '800', fontSize: 12 }}>🛵 Motorizado llega 1–3 p. m.</Text>}
              {o.status === 'recogido' && <Text style={{ color: C.sub, fontSize: 12 }}>Entregado al courier</Text>}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  method: { fontSize: 11, fontWeight: '800', color: C.brandDeep, backgroundColor: C.brandSoft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
});
