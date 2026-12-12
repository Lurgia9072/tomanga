import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Chip, Header } from '../components/ui';
import { MARKETS } from '../data/catalog';
import { DEPARTMENTS } from '../data/peru';
import { LIMA_DISTRICTS, placeFromPoint, type Point } from '../data/places';
import { estimateDelivery, isLimaDept, kmToMarket, type CustomerLocation } from '../lib/delivery';
import { useStore } from '../lib/store';
import { C, R } from '../lib/theme';

/** Ubicación del cliente: GPS o a mano. Con eso calculamos tiendas cercanas y cuándo llega. */
export default function LocationScreen() {
  const { s, dispatch, now } = useStore();
  const [department, setDepartment] = useState(s.location?.department || s.address?.department || 'Lima');
  const [district, setDistrict] = useState<string | undefined>(s.location?.district || s.address?.district || undefined);
  const [point, setPoint] = useState<Point | undefined>(s.location?.point);
  const [source, setSource] = useState<CustomerLocation['source']>(s.location?.source ?? 'manual');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lima = isLimaDept(department);
  const districts = LIMA_DISTRICTS.filter((d) => d.dept === department);
  const draft: CustomerLocation = { department, district: lima ? district : undefined, point, source };
  const ready = !lima || !!district || !!point;
  const nearest = [...MARKETS].map((m) => ({ m, km: kmToMarket(m.id, draft) ?? 0, eta: estimateDelivery([m.id], draft, now) })).sort((a, b) => a.km - b.km);

  const useGps = async () => {
    setError('');
    setBusy(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) { setError('Activa el permiso de ubicación, o elige tu distrito abajo.'); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const pt = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      const place = placeFromPoint(pt);
      setPoint(pt);
      setSource('gps');
      setDepartment(place.department);
      setDistrict(place.district);
    } catch {
      setError('No pudimos leer tu ubicación. Elige tu distrito abajo.');
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    dispatch({ type: 'location', location: draft });
    if (router.canGoBack()) router.back(); else router.replace('/');
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="¿Dónde recibes tus pedidos?" />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 120 }}>
        <Pressable style={st.gps} onPress={useGps} disabled={busy}>
          <View style={st.gpsIcon}>{busy ? <ActivityIndicator color={C.white} /> : <Ionicons name="navigate" size={22} color={C.white} />}</View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '900', color: C.brandInk, fontSize: 15 }}>Usar mi ubicación actual</Text>
            <Text style={{ color: C.sub, fontSize: 12 }}>Te mostramos las tiendas más cercanas y cuándo te llega.</Text>
          </View>
        </Pressable>
        {!!error && <Text style={{ color: C.price, fontSize: 12.5 }}>{error}</Text>}
        {source === 'gps' && point && (
          <Text style={st.found}><Ionicons name="checkmark-circle" size={14} color={C.brandDeep} /> Te ubicamos en {district ? `${district}, ` : ''}{department}</Text>
        )}

        <View style={st.block}>
          <Text style={st.h}>O elige a mano</Text>
          <Text style={st.label}>Departamento</Text>
          <View style={st.wrap}>
            {DEPARTMENTS.map((d) => (
              <Chip key={d.name} label={d.name} active={department === d.name} onPress={() => { setDepartment(d.name); setDistrict(undefined); setPoint(undefined); setSource('manual'); }} />
            ))}
          </View>
          {lima && (
            <>
              <Text style={st.label}>Distrito</Text>
              <View style={st.wrap}>
                {districts.map((d) => (
                  <Chip key={d.name} label={d.name} active={district === d.name} onPress={() => { setDistrict(d.name); setPoint(undefined); setSource('manual'); }} />
                ))}
              </View>
            </>
          )}
        </View>

        {ready && (
          <View style={st.block}>
            <Text style={st.h}>🏪 Mercados más cercanos a ti</Text>
            {nearest.map(({ m, km, eta }) => (
              <View key={m.id} style={st.row}>
                <Text style={{ fontSize: 22 }}>{m.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.text }}>{m.short}</Text>
                  <Text style={{ fontSize: 12, color: C.sub }}>{km < 10 ? km.toFixed(1) : Math.round(km)} km · {m.district}</Text>
                </View>
                <Text style={[st.eta, eta.fast && { color: C.brandDeep, backgroundColor: C.brandSoft2 }]}>{eta.title.replace('Llega ', '')}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <View style={st.bottom}>
        <Button title={ready ? 'Guardar ubicación' : 'Elige tu distrito'} disabled={!ready} onPress={save} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  gps: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.brandSoft, borderRadius: R.lg, padding: 14, borderWidth: 1.5, borderColor: C.brandDark },
  gpsIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.brandDeep, alignItems: 'center', justifyContent: 'center' },
  found: { color: C.brandDeep, fontWeight: '800', fontSize: 13 },
  block: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '700', color: C.sub, marginTop: 10, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderTopWidth: 1, borderTopColor: C.border },
  eta: { fontSize: 12, fontWeight: '800', color: C.sub, backgroundColor: C.bg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: R.pill, overflow: 'hidden' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border },
});
