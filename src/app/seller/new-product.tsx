import { router } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { ProductCard } from '../../components/ProductCard';
import { Button, Chip, Header } from '../../components/ui';
import { CATEGORIES, type Product, type SaleType, type Tag } from '../../data/catalog';
import { pickProductPhoto } from '../../lib/logo';
import { sellerMaker, sellerSale, useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { soles } from '../../lib/utils';

const MAX_PHOTOS = 3;
const native = Platform.OS !== 'web';
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];
const SALE_OPTIONS: { id: SaleType; icon: string; title: string; text: string }[] = [
  { id: 'menor', icon: '🛍️', title: 'Por menor', text: 'El cliente compra desde 1 unidad.' },
  { id: 'mayor', icon: '📦', title: 'Por mayor', text: 'Solo vendes desde una cantidad mínima.' },
  { id: 'ambos', icon: '🔁', title: 'Menor y mayor', text: 'Precio por unidad y precio más bajo por cantidad.' },
];

/** Publicar un producto en menos de 1 minuto. En producción: cámara + fondo blanco automático. */
export default function NewProduct() {
  const { s: app, dispatch } = useStore();
  const [photos, setPhotos] = useState<string[]>([]);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('mujer');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [sale, setSale] = useState<SaleType>(app.seller ? sellerSale(app.seller) : 'ambos');
  const [wMin, setWMin] = useState('6');
  const [wPrice, setWPrice] = useState('');
  const [vMin, setVMin] = useState('');
  const [vPrice, setVPrice] = useState('');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L']);
  const [colors, setColors] = useState('');
  const [stock, setStock] = useState('50');
  const [express, setExpress] = useState(true);
  const [madeInPeru, setMadeInPeru] = useState(app.seller ? sellerMaker(app.seller) : false);

  const retail = sale === 'mayor' ? 0 : parseFloat(price) || 0;
  const wp = parseFloat(wPrice) || 0;
  const wm = parseInt(wMin, 10) || 0;
  const vp = parseFloat(vPrice) || 0;
  const vm = parseInt(vMin, 10) || 0;
  const hasVolume = sale !== 'menor' && vp > 0 && vm > wm && vp < wp; // escalón extra opcional
  const wholesaleError =
    sale === 'menor' ? ''
      : wm < 2 ? 'La cantidad mínima por mayor debe ser 2 o más.'
        : wp <= 0 ? 'Escribe el precio por mayor.'
          : sale === 'ambos' && retail > 0 && wp >= retail ? `El precio por mayor debe ser menor que ${soles(retail)}.`
            : '';
  const valid = photos.length > 0 && title.trim().length > 5 && (sale === 'mayor' || retail > 0) && !wholesaleError;

  const tiers =
    sale === 'menor' ? [{ min: 1, price: retail }]
      : [
        ...(sale === 'ambos' ? [{ min: 1, price: retail }] : []),
        { min: wm || 6, price: wp },
        ...(hasVolume ? [{ min: vm, price: vp }] : []),
      ];
  const p = tiers[0].price;

  const tags: Tag[] = ['nuevo'];
  if (sale !== 'menor') tags.push('mayoreo');
  if (express) tags.push('express');
  if (madeInPeru) tags.push('peru');
  // Borrador en vivo: es lo que ve el vendedor en la vista previa y lo que se publica.
  const draft: Product = {
    id: 'draft', title: title.trim() || 'Título de tu producto', category, store: 'mine',
    price: p, oldPrice: Math.max(p, parseFloat(oldPrice) || Math.round(p * 1.6)),
    sale, tiers,
    sold: 0, rating: 5, reviews: 0, emoji: CATEGORIES.find((c) => c.id === category)?.emoji ?? '📦', bg: C.white, tags,
    images: photos.length ? photos : undefined,
    sizes: sizes.length ? sizes : undefined,
    colors: colors.trim() ? colors.split(',').map((c) => c.trim()).filter(Boolean) : undefined,
    stock: parseInt(stock, 10) || 0,
    description: `${title.trim()}. Publicado por un vendedor de Tomanga.`,
  };

  const addPhoto = async (source: 'gallery' | 'camera') => {
    if (photos.length >= MAX_PHOTOS) return;
    setPhotoError('');
    setLoadingPhoto(true);
    const r = await pickProductPhoto(source);
    setLoadingPhoto(false);
    if (r.error) setPhotoError(r.error);
    else if (r.uri) setPhotos((cur) => (cur.length < MAX_PHOTOS ? [...cur, r.uri!] : cur));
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
          <Text style={st.h}>Fotos del producto <Text style={{ color: C.mute, fontWeight: '600' }}>({photos.length}/{MAX_PHOTOS})</Text></Text>
          <Text style={st.help}>Sube hasta 3 fotos reales: la primera es la principal. Usa buena luz y fondo claro.</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            {Array.from({ length: MAX_PHOTOS }, (_, k) => {
              const uri = photos[k];
              if (uri) {
                return (
                  <View key={k} style={st.slot}>
                    <Image source={{ uri }} style={st.slotImg} accessibilityLabel={`Foto ${k + 1}`} />
                    {k === 0 && <Text style={st.mainTag}>PRINCIPAL</Text>}
                    <Pressable hitSlop={6} style={st.remove} onPress={() => setPhotos(photos.filter((_, j) => j !== k))} accessibilityLabel={`Quitar foto ${k + 1}`}>
                      <Ionicons name="close" size={14} color={C.white} />
                    </Pressable>
                    {k > 0 && (
                      <Pressable style={st.makeMain} onPress={() => setPhotos([uri, ...photos.filter((_, j) => j !== k)])}>
                        <Text style={st.makeMainText}>Hacer principal</Text>
                      </Pressable>
                    )}
                  </View>
                );
              }
              const next = k === photos.length;
              return (
                <Pressable key={k} disabled={!next || loadingPhoto} onPress={() => addPhoto('gallery')} style={[st.slot, st.slotEmpty, !next && { opacity: 0.45 }]} accessibilityLabel="Agregar foto">
                  {next && loadingPhoto ? <ActivityIndicator color={C.brandDeep} /> : <Ionicons name={k === 0 ? 'camera' : 'add'} size={26} color={C.brandDeep} />}
                  <Text style={st.slotText}>{k === 0 ? 'Foto principal' : 'Agregar'}</Text>
                </Pressable>
              );
            })}
          </View>
          {photos.length < MAX_PHOTOS && (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Pressable style={st.srcBtn} onPress={() => addPhoto('gallery')} disabled={loadingPhoto}>
                <Ionicons name="images-outline" size={16} color={C.brandDeep} />
                <Text style={st.srcText}>Galería</Text>
              </Pressable>
              {native && (
                <Pressable style={st.srcBtn} onPress={() => addPhoto('camera')} disabled={loadingPhoto}>
                  <Ionicons name="camera-outline" size={16} color={C.brandDeep} />
                  <Text style={st.srcText}>Tomar foto</Text>
                </Pressable>
              )}
            </View>
          )}
          {!!photoError && <Text style={[st.help, { color: C.deal, marginTop: 6 }]}>{photoError}</Text>}
        </View>

        <View style={st.card}>
          <F label="Título" value={title} onChange={setTitle} placeholder="Ej. Polo oversize algodón pima" />
          <Text style={st.label}>Categoría</Text>
          <View style={st.wrap}>{CATEGORIES.map((c) => <Chip key={c.id} label={`${c.emoji} ${c.name}`} active={category === c.id} onPress={() => setCategory(c.id)} />)}</View>
        </View>

        <View style={st.card}>
          <Text style={st.h}>¿Cómo vendes este producto?</Text>
          <Text style={st.help}>Tus clientes solo verán los precios que pongas aquí.</Text>
          <View style={{ gap: 8, marginTop: 10 }}>
            {SALE_OPTIONS.map((o) => {
              const on = sale === o.id;
              return (
                <Pressable key={o.id} onPress={() => setSale(o.id)} style={[st.sale, on && st.saleOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                  <Text style={{ fontSize: 22 }}>{o.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '900', color: on ? C.brandInk : C.text }}>{o.title}</Text>
                    <Text style={st.help}>{o.text}</Text>
                  </View>
                  <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.brandDeep : C.mute} />
                </Pressable>
              );
            })}
          </View>

          {sale !== 'mayor' && (
            <>
              <Text style={st.sub}>🛍️ Precio por menor</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><F label="Precio por 1 unidad (S/)" value={price} onChange={setPrice} placeholder="29.90" numeric /></View>
                <View style={{ flex: 1 }}><F label="Precio antes (opcional)" value={oldPrice} onChange={setOldPrice} placeholder="49.90" numeric /></View>
              </View>
            </>
          )}

          {sale !== 'menor' && (
            <>
              <Text style={st.sub}>📦 Precio por mayor</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><F label={sale === 'mayor' ? 'Pedido mínimo (und)' : 'Desde (unidades)'} value={wMin} onChange={setWMin} placeholder="6" numeric /></View>
                <View style={{ flex: 1 }}><F label="Precio c/u (S/)" value={wPrice} onChange={setWPrice} placeholder="24.90" numeric /></View>
              </View>
              {sale === 'mayor' && (
                <F label="Precio antes c/u (opcional)" value={oldPrice} onChange={setOldPrice} placeholder="39.90" numeric />
              )}
              <Text style={[st.label, { color: C.sub }]}>Precio por volumen (opcional): aún más barato desde…</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><F label="Desde (unidades)" value={vMin} onChange={setVMin} placeholder="12" numeric /></View>
                <View style={{ flex: 1 }}><F label="Precio c/u (S/)" value={vPrice} onChange={setVPrice} placeholder="21.90" numeric /></View>
              </View>
              {!!wholesaleError && (wPrice !== '' || sale === 'ambos') && <Text style={st.err}>{wholesaleError}</Text>}
            </>
          )}

          {/* Resumen en palabras: lo que verá el cliente */}
          {(sale === 'mayor' ? wp > 0 : retail > 0) && (
            <View style={st.summary}>
              <Text style={{ fontWeight: '900', color: C.brandInk, marginBottom: 4 }}>Tu cliente verá:</Text>
              {sale !== 'mayor' && <Text style={st.sumLine}>• 1 unidad a {soles(retail)}</Text>}
              {sale !== 'menor' && wp > 0 && <Text style={st.sumLine}>• Desde {wm} unidades a {soles(wp)} c/u{sale === 'mayor' ? ' (pedido mínimo)' : ''}</Text>}
              {hasVolume && <Text style={st.sumLine}>• Desde {vm} unidades a {soles(vp)} c/u</Text>}
              {sale === 'ambos' && <Text style={[st.help, { marginTop: 4 }]}>Los productos con menor y mayor venden hasta 3 veces más.</Text>}
            </View>
          )}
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
            <Text style={{ flex: 1, fontWeight: '700', color: C.text }}>Fabricado en Perú</Text>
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
  slot: { flex: 1, aspectRatio: 1, borderRadius: R.md, overflow: 'hidden', backgroundColor: C.white, borderWidth: 1, borderColor: C.border },
  slotImg: { width: '100%', height: '100%' },
  slotEmpty: { borderStyle: 'dashed', borderWidth: 2, borderColor: C.brand, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: C.brandSoft },
  slotText: { fontSize: 11.5, fontWeight: '800', color: C.brandDeep },
  mainTag: { position: 'absolute', left: 6, bottom: 6, backgroundColor: C.brandDeep, color: C.white, fontSize: 9.5, fontWeight: '900', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  remove: { position: 'absolute', top: 5, right: 5, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  makeMain: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.88)', paddingVertical: 4 },
  makeMainText: { fontSize: 10.5, fontWeight: '800', color: C.brandDeep, textAlign: 'center' },
  srcBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.border, borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 8 },
  srcText: { fontSize: 13, fontWeight: '800', color: C.brandDeep },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: R.sm, paddingHorizontal: 12, height: 44, fontSize: 15, color: C.text },
  sub: { fontWeight: '900', color: C.text, marginTop: 16 },
  sale: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: C.border, borderRadius: R.md, padding: 12 },
  saleOn: { borderColor: C.brandDeep, backgroundColor: C.brandSoft },
  err: { color: C.price, fontSize: 12, marginTop: 6 },
  summary: { backgroundColor: C.brandSoft, borderRadius: R.md, padding: 12, marginTop: 14 },
  sumLine: { color: C.text, fontSize: 13, lineHeight: 20 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
});
