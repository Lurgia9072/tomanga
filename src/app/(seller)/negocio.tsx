import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BuildingMap } from '../../components/BuildingMap';
import { SellerHeader } from '../../components/SellerHeader';
import { Badge, StoreLogo, type IconName } from '../../components/ui';
import { SALE_MODE } from '../../data/business';
import { MARKETS } from '../../data/catalog';
import { useAuth } from '../../lib/auth';
import { MY_STORE_ID, sellerMaker, sellerSale, useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { addDays, shortDate } from '../../lib/utils';

export default function Negocio() {
  const { s, dispatch } = useStore();
  const { user, signOut } = useAuth();
  const sp = s.seller;
  if (!sp) return null;
  const market = MARKETS.find((m) => m.id === sp.market);
  const freeUntil = addDays(90, new Date(sp.createdAt));

  const rows: { icon: IconName; label: string; detail?: string; onPress?: () => void }[] = [
    { icon: 'create-outline', label: 'Editar datos del negocio', onPress: () => router.push('/seller/onboarding') },
    { icon: 'logo-whatsapp', label: 'Contacto', detail: sp.phone ? `${sp.phone.slice(0, 3)} ${sp.phone.slice(3, 6)} ${sp.phone.slice(6)}` : 'Agregar', onPress: () => router.push('/seller/onboarding') },
    ...(sp.email ? [{ icon: 'mail-outline' as IconName, label: 'Correo', detail: sp.email }] : []),
    ...(sp.social ? [{ icon: 'at-outline' as IconName, label: 'Redes', detail: sp.social }] : []),
    { icon: 'wallet-outline', label: 'Cobros', detail: `Yape ${sp.yape.slice(0, 3)}••• •••` },
    { icon: 'document-text-outline', label: sp.ruc.length === 11 ? 'RUC' : 'DNI', detail: `${sp.ruc.slice(0, 4)}••••` },
    { icon: 'pricetags-outline', label: 'Comisión', detail: `0% hasta el ${shortDate(freeUntil)}` },
    { icon: 'school-outline', label: 'Aprende a vender más', detail: 'Guías cortas' },
    { icon: 'logo-whatsapp', label: 'Soporte para vendedores', detail: 'Lun a sáb' },
  ];

  return (
    <View style={{ flex: 1 }}>
      <SellerHeader title="Mi negocio" subtitle={user?.email} />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 30 }}>
        {/* Tarjeta de la tienda, como la ve el cliente */}
        <View style={st.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <StoreLogo uri={sp.logoUri} emoji={sp.logoUri ? undefined : sp.logo} color={sp.color} name={sp.storeName} size={60} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={st.name}>{sp.storeName}</Text>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                <Badge text={SALE_MODE[sellerSale(sp)].badge} color={C.brandSoft2} fg={C.brandDeep} />
                {sellerMaker(sp) && <Badge text="FABRICANTE" flag color="#FFF1E6" fg={C.deal} />}
                <Badge text="VERIFICACIÓN EN PROCESO" color="#FFF4D6" fg="#8A6100" />
              </View>
            </View>
          </View>
          <Pressable style={st.preview} onPress={() => router.push(`/store/${MY_STORE_ID}`)}>
            <Ionicons name="eye-outline" size={18} color={C.brandDeep} />
            <Text style={st.previewText}>Ver mi tienda como la ven los clientes</Text>
            <Ionicons name="chevron-forward" size={16} color={C.brandDeep} />
          </Pressable>
        </View>

        {/* Ubicación del stand */}
        <View style={st.card}>
          <Text style={st.h}>📍 Ubicación de la tienda</Text>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={st.label}>Zona</Text><Text style={st.value}>{[market?.name, sp.area].filter(Boolean).join(' · ') || 'Sin marcar en el mapa'}</Text>
              {!!sp.address && <><Text style={st.label}>Dirección</Text><Text style={st.value}>{sp.address}</Text></>}
              {!!sp.gallery && <><Text style={st.label}>Galería</Text><Text style={st.value}>{sp.gallery}</Text></>}
              {!!sp.gallery && <><Text style={st.label}>Nivel · Stand</Text><Text style={[st.value, { color: C.deal }]}>{sp.level} · {sp.stand}</Text></>}
            </View>
            {!!sp.gallery && <BuildingMap level={sp.level} />}
          </View>
        </View>

        <View style={[st.card, { paddingVertical: 2 }]}>
          {rows.map((r, i) => (
            <Pressable key={r.label} style={[st.row, i < rows.length - 1 && st.rowBorder]} onPress={r.onPress}>
              <Ionicons name={r.icon} size={20} color={C.text} />
              <Text style={st.rowLabel}>{r.label}</Text>
              {!!r.detail && <Text style={st.rowDetail}>{r.detail}</Text>}
              <Ionicons name="chevron-forward" size={16} color={C.mute} />
            </Pressable>
          ))}
        </View>

        <Pressable style={st.switch} onPress={() => dispatch({ type: 'mode', mode: 'buyer' })}>
          <Ionicons name="bag-handle" size={22} color={C.brandInk} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '900', color: C.brandInk, fontSize: 15 }}>Cambiar a modo Comprador</Text>
            <Text style={{ fontSize: 12, color: C.brandDeep }}>Tu tienda sigue abierta y recibiendo pedidos</Text>
          </View>
          <Ionicons name="swap-horizontal" size={20} color={C.brandInk} />
        </Pressable>
        <Pressable style={st.logout} onPress={async () => { await signOut(); dispatch({ type: 'reset' }); router.replace('/login'); }}>
          <Text style={{ color: C.price, fontWeight: '800' }}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  name: { fontSize: 18, fontWeight: '900', color: C.text },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.brandSoft, borderRadius: R.md, padding: 12, marginTop: 12 },
  previewText: { flex: 1, fontWeight: '800', color: C.brandDeep },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 10 },
  label: { fontSize: 11, color: C.sub },
  value: { fontSize: 13.5, fontWeight: '700', color: C.text, marginTop: -4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowLabel: { flex: 1, fontSize: 14, color: C.text },
  rowDetail: { fontSize: 12, color: C.sub },
  switch: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.brand, borderRadius: R.lg, padding: 14 },
  logout: { alignItems: 'center', padding: 12 },
});
