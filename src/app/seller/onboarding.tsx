import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LogoMark } from '../../components/Logo';
import { Button, Chip, Header } from '../../components/ui';
import { MARKETS } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';

const LEVELS = ['Sótano 2', 'Sótano 1', 'Piso 1', 'Piso 2', 'Piso 3', 'Piso 4', 'Piso 5', 'Piso 6', 'Piso 7+'];

/** Registro de vendedor en 3 pasos cortos: pensado para hacerse desde el stand, en el celular. */
export default function Onboarding() {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [storeName, setStoreName] = useState('');
  const [market, setMarket] = useState('gamarra');
  const [gallery, setGallery] = useState('');
  const [level, setLevel] = useState('Piso 1');
  const [stand, setStand] = useState('');
  const [ruc, setRuc] = useState('');
  const [yape, setYape] = useState('');

  const ok = [
    storeName.trim().length > 2,
    gallery.trim().length > 2 && stand.trim().length > 0,
    /^(\d{8}|\d{11})$/.test(ruc) && /^9\d{8}$/.test(yape),
  ];

  const finish = () => {
    dispatch({ type: 'seller', seller: { storeName, market, gallery, level, stand, ruc, yape } });
    router.replace('/account');
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Vende en Tomanga" />
      <ScrollView contentContainerStyle={{ padding: 14, gap: 14, paddingBottom: 40 }}>
        {step === 0 && (
          <View style={st.hero}>
            <LogoMark size={56} bg="#fff" />
            <Text style={st.heroTitle}>Lleva tu stand de Gamarra a todo el Perú</Text>
            {['0% de comisión los primeros 3 meses', 'Te pagamos por Yape o a tu cuenta en 48 h', 'Nosotros recogemos los pedidos en tu stand', 'Clientes de Lima y provincias, sin subir 7 pisos'].map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'stretch' }}>
                <Ionicons name="checkmark-circle" size={18} color={C.brandDeep} />
                <Text style={{ color: C.brandInk, flex: 1 }}>{t}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Progreso */}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {['Tienda', 'Ubicación', 'Cobros'].map((l, i) => (
            <View key={l} style={{ flex: 1, gap: 4 }}>
              <View style={[st.prog, i <= step && { backgroundColor: C.brandDeep }]} />
              <Text style={{ fontSize: 11, color: i <= step ? C.brandDeep : C.mute, fontWeight: '700' }}>{i + 1}. {l}</Text>
            </View>
          ))}
        </View>

        <View style={st.card}>
          {step === 0 && (
            <>
              <F label="Nombre de tu tienda" value={storeName} onChange={setStoreName} placeholder="Ej. Confecciones Rosita" />
              <Text style={st.label}>¿En qué mercado estás?</Text>
              <View style={st.wrap}>{MARKETS.map((m) => <Chip key={m.id} label={`${m.emoji} ${m.short}`} active={market === m.id} onPress={() => setMarket(m.id)} />)}</View>
            </>
          )}
          {step === 1 && (
            <>
              <Text style={st.help}>Así los clientes que prefieren ir en persona te encuentran sin perderse.</Text>
              <F label="Galería o edificio" value={gallery} onChange={setGallery} placeholder="Ej. Galería Guizado" />
              <Text style={st.label}>Piso o sótano</Text>
              <View style={st.wrap}>{LEVELS.map((l) => <Chip key={l} label={l} active={level === l} onPress={() => setLevel(l)} />)}</View>
              <F label="Número de stand" value={stand} onChange={setStand} placeholder="Ej. 104" />
            </>
          )}
          {step === 2 && (
            <>
              <F label="RUC (RUS / RER) o DNI" value={ruc} onChange={(v) => setRuc(v.replace(/\D/g, '').slice(0, 11))} placeholder="11 dígitos (o DNI de 8)" numeric />
              <F label="Celular con Yape / Plin para cobrar" value={yape} onChange={(v) => setYape(v.replace(/\D/g, '').slice(0, 9))} placeholder="9XX XXX XXX" numeric />
              <Text style={st.help}>Puedes empezar con DNI y formalizarte luego. Te ayudamos a sacar tu RUC en el Nuevo RUS.</Text>
            </>
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {step > 0 && <Button title="Atrás" variant="outline" style={{ flex: 1 }} onPress={() => setStep(step - 1)} />}
          <Button
            title={step < 2 ? 'Continuar' : 'Abrir mi tienda'}
            style={{ flex: 2 }}
            disabled={!ok[step]}
            onPress={() => (step < 2 ? setStep(step + 1) : finish())}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function F({ label, value, onChange, placeholder, numeric }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; numeric?: boolean }) {
  return (
    <View>
      <Text style={st.label}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.mute} keyboardType={numeric ? 'number-pad' : 'default'} style={st.input} />
    </View>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.brand, borderRadius: R.lg, padding: 18, alignItems: 'center', gap: 8 },
  heroTitle: { fontSize: 20, fontWeight: '900', color: C.brandInk, textAlign: 'center', marginBottom: 4 },
  prog: { height: 5, borderRadius: 3, backgroundColor: C.border },
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: 14, gap: 4 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginTop: 10, marginBottom: 6 },
  help: { fontSize: 12, color: C.sub, lineHeight: 17 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: R.sm, paddingHorizontal: 12, height: 44, fontSize: 15, color: C.text },
});
