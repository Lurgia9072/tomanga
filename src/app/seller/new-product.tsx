import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { ProductCard } from '../../components/ProductCard';
import { Button, Chip, Header } from '../../components/ui';
import { CATEGORIES, type Product, type Tag } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { soles } from '../../lib/utils';

const PHOTOS = ['👕', '👗', '👖', '🧥', '👚', '🩳', '🧶', '👟', '🎒', '🧸'];
const BGS = ['#E8F5E9', '#FCE4EC', '#E3F2FD', '#FFF3E0', '#EDE7F6', '#FFFDE7'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];

/** Publicar un producto en menos de 1 minuto. En producción: cámara + fondo blanco automático. */
export default function NewProduct() {
  const { dispatch } = useStore();
  const [emoji, setEmoji] = useState('👕');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('mujer');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [wholesale, setWholesale] = useState(true);
  const [wMin, setWMin] = useState('6');
  const [wPrice, setWPrice] = useState('');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L']);
  const [colors, setColors] = useState('');
  const [stock, setStock] = useState('50');
  const [express, setExpress] = useState(true);
  const [madeInPeru, setMadeInPeru] = useState(true);

  const p = parseFloat(price) || 0;
  const wp = parseFloat(wPrice) || 0;
  const valid = title.trim().length > 5 && p > 0 && (!wholesale || (wp > 0 && wp < p && parseInt(wMin, 10) > 1));

  const tags: Tag[] = ['nuevo'];
  if (wholesale) tags.push('mayoreo');
  if (express) tags.push('express');
  if (madeInPeru) tags.push('peru');
  // Borrador en vivo: es lo que ve el vendedor en la vista previa y lo que se publica.
  const draft: Product = {
    id: 'draft', title: title.trim() || 'Título de tu producto', category, store: 'mine',
    price: p, oldPrice: Math.max(p, parseFloat(oldPrice) || Math.round(p * 1.6)),
    tiers: wholesale && wp > 0 ? [{ min: 1, price: p }, { min: parseInt(wMin, 10) || 6, price: wp }] : [{ min: 1, price: p }],
    sold: 0, rating: 5, reviews: 0, emoji, bg: BGS[PHOTOS.indexOf(emoji) % BGS.length], tags,
    sizes: sizes.length ? sizes : undefined,
    colors: colors.trim() ? colors.split(',').map((c) => c.trim()).filter(Boolean) : undefined,
    stock: parseInt(stock, 10) || 0,
    description: `${title.trim()}. Publicado por un vendedor de Tomanga.`,
  };

  const publish = () => {
    dispatch({ type: 'sellerProduct', product: { ...draft, id: `mine-${Date.now()}` } });
    router.replace('/catalogo');
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Publicar producto" />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 40 }}>
        <View style={st.card}>
          <Text style={st.h}>Foto principal</Text>
          <Text style={st.help}>Toma la foto en tu stand: la app quita el fondo sola (demo: elige un ícono).</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
            {PHOTOS.map((e) => (
              <Pressable key={e} onPress={() => setEmoji(e)} style={[st.photo, emoji === e && { borderColor: C.brandDeep, backgroundColor: C.brandSoft }]}>
                <Text style={{ fontSize: 30 }}>{e}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={st.card}>
          <F label="Título" value={title} onChange={setTitle} placeholder="Ej. Polo oversize algodón pima" />
          <Text style={st.label}>Categoría</Text>
          <View style={st.wrap}>{CATEGORIES.map((c) => <Chip key={c.id} label={`${c.emoji} ${c.name}`} active={category === c.id} onPress={() => setCategory(c.id)} />)}</View>
        </View>

        <View style={st.card}>
          <Text style={st.h}>Precio</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><F label="Precio por unidad (S/)" value={price} onChange={setPrice} placeholder="29.90" numeric /></View>
            <View style={{ flex: 1 }}><F label="Precio antes (opcional)" value={oldPrice} onChange={setOldPrice} placeholder="49.90" numeric /></View>
          </View>
          <View style={st.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: C.text }}>📦 Precio por mayor</Text>
              <Text style={st.help}>Los productos con mayoreo venden hasta 3 veces más.</Text>
            </View>
            <Switch value={wholesale} onValueChange={setWholesale} trackColor={{ true: C.brandDark, false: C.border }} thumbColor={C.white} />
          </View>
          {wholesale && (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><F label="Desde (unidades)" value={wMin} onChange={setWMin} placeholder="6" numeric /></View>
              <View style={{ flex: 1 }}><F label="Precio c/u (S/)" value={wPrice} onChange={setWPrice} placeholder="24.90" numeric /></View>
            </View>
          )}
          {wholesale && wp >= p && p > 0 && <Text style={{ color: C.price, fontSize: 12, marginTop: 4 }}>El precio por mayor debe ser menor que {soles(p)}</Text>}
        </View>

        <View style={st.card}>
          <Text style={st.label}>Tallas</Text>
          <View style={st.wrap}>
            {SIZES.map((z) => <Chip key={z} label={z} active={sizes.includes(z)} onPress={() => setSizes(sizes.includes(z) ? sizes.filter((x) => x !== z) : [...sizes, z])} />)}
          </View>
          <F label="Colores (separados por coma)" value={colors} onChange={setColors} placeholder="Negro, Blanco, Azul" />
          <F label="Stock" value={stock} onChange={setStock} placeholder="50" numeric />
          <View style={st.switchRow}>
            <Text style={{ flex: 1, fontWeight: '700', color: C.text }}>⚡ Envío express Lima (despacho antes de 2 p. m.)</Text>
            <Switch value={express} onValueChange={setExpress} trackColor={{ true: C.brandDark, false: C.border }} thumbColor={C.white} />
          </View>
          <View style={st.switchRow}>
            <Text style={{ flex: 1, fontWeight: '700', color: C.text }}>🇵🇪 Fabricado en Perú</Text>
            <Switch value={madeInPeru} onValueChange={setMadeInPeru} trackColor={{ true: C.brandDark, false: C.border }} thumbColor={C.white} />
          </View>
        </View>

        <View style={st.card}>
          <Text style={st.h}>👀 Así lo verán tus clientes</Text>
          <View style={{ alignItems: 'center', marginTop: 10 }} pointerEvents="none">
            <ProductCard p={draft} width={190} />
          </View>
        </View>
        <Button title="Publicar ahora" disabled={!valid} onPress={publish} />
      </ScrollView>
    </View>
  );
}

function F({ label, value, onChange, placeholder, numeric }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; numeric?: boolean }) {
  return (
    <View>
      <Text style={st.label}>{label}</Text>
      <TextInput value={value} onChangeText={(v) => onChange(numeric ? v.replace(/[^\d.]/g, '') : v)} placeholder={placeholder} placeholderTextColor={C.mute} keyboardType={numeric ? 'decimal-pad' : 'default'} style={st.input} />
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text },
  help: { fontSize: 12, color: C.sub, lineHeight: 16 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginTop: 10, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: { width: 64, height: 64, borderRadius: R.md, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: R.sm, paddingHorizontal: 12, height: 44, fontSize: 15, color: C.text },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
});
