import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductGrid } from '../components/ProductCard';
import { Chip, Empty } from '../components/ui';
import { CATEGORIES, MARKETS, SEARCH_TRENDS, type MarketId } from '../data/catalog';
import { useStore } from '../lib/store';
import { C, R } from '../lib/theme';
import { kmTo, storeOrigin } from '../lib/delivery';
import { rankForYou } from '../lib/foryou';
import { saleType } from '../lib/utils';
import { analyzePhoto, matchProducts, type PhotoMatch } from '../lib/vision';

type Sort = 'relevance' | 'near' | 'sold' | 'priceAsc' | 'priceDesc';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'relevance', label: 'Para ti' },
  { id: 'near', label: '📍 Más cerca' },
  { id: 'sold', label: 'Más vendidos' },
  { id: 'priceAsc', label: 'Precio ↑' },
  { id: 'priceDesc', label: 'Precio ↓' },
];

// Normaliza tildes para que "utiles" encuentre "útiles".
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Search() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; category?: string; foto?: string; mayor?: string }>();
  const { s, allProducts, product, storeOf } = useStore();
  const [q, setQ] = useState(params.q ?? '');
  const [category, setCategory] = useState<string | undefined>(params.category);
  const [market, setMarket] = useState<MarketId | undefined>();
  const [sort, setSort] = useState<Sort>('relevance');
  const [wholesale, setWholesale] = useState(params.mayor === '1');
  const [express, setExpress] = useState(false);
  const [peru, setPeru] = useState(false);
  // Búsqueda por foto
  const [photoSheet, setPhotoSheet] = useState(params.foto === '1');
  const [photo, setPhoto] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [photoMatch, setPhotoMatch] = useState<PhotoMatch | null>(null);
  const [photoError, setPhotoError] = useState('');

  const pickPhoto = async (source: 'camera' | 'gallery') => {
    setPhotoError('');
    try {
      if (source === 'camera' && Platform.OS !== 'web') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { setPhotoError('Activa el permiso de cámara en los ajustes del celular.'); return; }
      }
      const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.5, allowsEditing: true, base64: true };
      const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
      const asset = res.canceled ? null : res.assets?.[0];
      if (!asset) return;
      setPhoto(asset.uri);
      setPhotoSheet(false);
      setQ('');
      setPhotoMatch(null);
      setScanning(true);
      const base64 = asset.base64 ?? (asset.uri.startsWith('data:') ? asset.uri.split(',')[1] : '');
      // Google Vision (en el servidor) + un mínimo de animación para que se entienda qué pasa.
      const [labels] = await Promise.all([base64 ? analyzePhoto(base64) : Promise.resolve(null), new Promise((r) => setTimeout(r, 1200))]);
      setPhotoMatch(labels ? matchProducts(labels, allProducts) : null);
      setScanning(false);
    } catch {
      setPhotoError('No pudimos abrir la cámara. Prueba eligiendo una foto de tu galería.');
    }
  };

  const searching = q.trim().length > 0 || !!category || !!market || wholesale || express || peru || !!photo;

  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const list = allProducts.filter((p) => {
      const st = storeOf(p.store);
      const hay = norm(`${p.title} ${p.category} ${CATEGORIES.find((c) => c.id === p.category)?.name ?? ''} ${st?.name ?? ''}`);
      return (
        words.every((w) => hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1)))) &&
        (!category || p.category === category) &&
        (!market || st?.market === market) &&
        (!wholesale || saleType(p) !== 'menor') &&
        (!express || p.tags.includes('express')) &&
        (!peru || p.tags.includes('peru'))
      );
    });
    // "Para ti": primero lo que coincide con lo que le interesa (tiempo mirando cada categoría).
    const sorted = sort === 'relevance' && !photo ? rankForYou(list, s.interest) : [...list];
    if (sort === 'near') sorted.sort((a, b) => (kmTo(storeOrigin(storeOf(a.store)), s.location) ?? 0) - (kmTo(storeOrigin(storeOf(b.store)), s.location) ?? 0));
    if (photo && sort === 'relevance') {
      // Orden por parecido según Google Vision; sin reconocimiento, por más vendidos.
      const rank = new Map(photoMatch?.ranked.map((p, i) => [p.id, i]));
      sorted.sort((a, b) => (photoMatch ? (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999) : b.sold - a.sold));
    }
    if (sort === 'sold') sorted.sort((a, b) => b.sold - a.sold);
    if (sort === 'priceAsc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [q, category, market, sort, wholesale, express, peru, photo, photoMatch, allProducts, storeOf, s.interest, s.location]);

  return (
    <View style={{ flex: 1 }}>
      <View style={[st.head, { paddingTop: insets.top + 8 }]}>
        <Pressable hitSlop={10} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Ionicons name="chevron-back" size={24} color={C.brandInk} />
        </Pressable>
        <View style={st.input}>
          <Ionicons name="search" size={18} color={C.sub} />
          <TextInput
            value={q}
            onChangeText={(v) => { setQ(v); if (v) setPhoto(null); }}
            autoFocus={!params.category && params.foto !== '1'}
            placeholder="¿Qué buscas hoy?"
            placeholderTextColor={C.mute}
            style={st.inputText}
            returnKeyType="search"
          />
          {q.length > 0 && <Pressable onPress={() => setQ('')} hitSlop={8}><Ionicons name="close-circle" size={18} color={C.mute} /></Pressable>}
          <Pressable onPress={() => setPhotoSheet(true)} style={st.cam} hitSlop={6} accessibilityLabel="Buscar con una foto">
            <Ionicons name="camera-outline" size={18} color={C.white} />
          </Pressable>
        </View>
      </View>

      {!searching ? (
        <ScrollView contentContainerStyle={{ padding: 14, gap: 8 }}>
          <Pressable style={st.photoCard} onPress={() => setPhotoSheet(true)}>
            <View style={st.photoIcon}><Ionicons name="camera" size={22} color={C.white} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '900', color: C.brandInk }}>Busca con una foto</Text>
              <Text style={{ fontSize: 12, color: C.sub }}>¿Viste algo en Instagram, TikTok o en la calle? Súbelo y te mostramos dónde lo venden.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={C.brandDeep} />
          </Pressable>
          <Text style={st.h}>🔥 Lo que más buscan</Text>
          <View style={st.wrap}>
            {SEARCH_TRENDS.map((t, i) => (
              <Pressable key={t} style={st.trend} onPress={() => setQ(t)}>
                {i < 3 && <Text style={{ color: C.deal, fontWeight: '900' }}>{i + 1}</Text>}
                <Text style={{ color: C.text }}>{t}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={st.h}>Buscar por mercado</Text>
          <View style={st.wrap}>
            {MARKETS.map((m) => <Chip key={m.id} label={`${m.emoji} ${m.short}`} onPress={() => setMarket(m.id)} />)}
          </View>
          {s.recent.length > 0 && (
            <>
              <Text style={st.h}>Vistos recientemente</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {s.recent.map((id) => product(id)).filter(Boolean).map((p) => (
                  <Pressable key={p!.id} onPress={() => router.push(`/product/${p!.id}`)} style={[st.recent, { backgroundColor: p!.bg }]}>
                    <Text style={{ fontSize: 36 }}>{p!.emoji}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}
        </ScrollView>
      ) : (
        <>
          <View style={st.filters}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
              {SORTS.map((x) => <Chip key={x.id} label={x.label} active={sort === x.id} onPress={() => setSort(x.id)} />)}
              <Chip label="Por mayor" icon="cube-outline" active={wholesale} onPress={() => setWholesale(!wholesale)} />
              <Chip label="Llega hoy" icon="flash-outline" active={express} onPress={() => setExpress(!express)} />
              <Chip label="Hecho en Perú" active={peru} onPress={() => setPeru(!peru)} />
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12, paddingTop: 8 }}>
              <Chip label="Todas" active={!category} onPress={() => setCategory(undefined)} />
              {CATEGORIES.filter((c) => allProducts.some((p) => p.category === c.id)).map((c) => <Chip key={c.id} label={`${c.emoji} ${c.name}`} active={category === c.id} onPress={() => setCategory(category === c.id ? undefined : c.id)} />)}
            </ScrollView>
            {market && (
              <View style={{ paddingHorizontal: 12, paddingTop: 8, flexDirection: 'row' }}>
                <Chip label={`📍 ${MARKETS.find((m) => m.id === market)?.short}  ✕`} active onPress={() => setMarket(undefined)} />
              </View>
            )}
          </View>
          <ScrollView contentContainerStyle={{ paddingVertical: 12, paddingBottom: 40 }}>
            {photo && (
              <PhotoHeader
                uri={photo}
                scanning={scanning}
                match={photoMatch}
                onCategory={(c) => setCategory(c)}
                onChange={() => setPhotoSheet(true)}
                onClear={() => { setPhoto(null); setPhotoMatch(null); }}
              />
            )}
            {!(photo && scanning) && <Text style={{ paddingHorizontal: 14, marginBottom: 10, color: C.sub, fontSize: 12 }}>{photo ? (photoMatch?.detected.length ? `${results.length} productos, los más parecidos primero` : `${results.length} productos · elige una categoría para afinar`) : `${results.length} resultados`}</Text>}
            {photo && scanning ? null : results.length ? (
              <ProductGrid products={results} />
            ) : (
              <Empty icon="search-outline" title="No encontramos eso" text="Prueba con otra palabra o quita algún filtro. Cada semana se suman nuevas tiendas de todo el Perú." />
            )}
          </ScrollView>
        </>
      )}

      {/* Elegir cómo subir la foto */}
      <Modal visible={photoSheet} transparent animationType="slide" onRequestClose={() => setPhotoSheet(false)}>
        <Pressable style={st.sheetBg} onPress={() => setPhotoSheet(false)} />
        <View style={[st.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <Text style={[st.h, { flex: 1, marginTop: 0 }]}>Buscar con una foto</Text>
            <Pressable onPress={() => setPhotoSheet(false)} hitSlop={10}><Ionicons name="close" size={24} color={C.sub} /></Pressable>
          </View>
          <Text style={{ color: C.sub, fontSize: 13, lineHeight: 18 }}>Toma una foto a una prenda o producto, o usa una captura de pantalla. Te mostramos productos parecidos de Gamarra, Mesa Redonda y más.</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <Pressable style={st.srcBtn} onPress={() => pickPhoto('camera')}>
              <Ionicons name="camera" size={28} color={C.brandDeep} />
              <Text style={st.srcText}>Tomar foto</Text>
            </Pressable>
            <Pressable style={st.srcBtn} onPress={() => pickPhoto('gallery')}>
              <Ionicons name="images" size={28} color={C.brandDeep} />
              <Text style={st.srcText}>Elegir de galería</Text>
            </Pressable>
          </View>
          {!!photoError && <Text style={{ color: C.price, fontSize: 12, marginTop: 10 }}>{photoError}</Text>}
          <View style={st.tips}>
            {['Un solo producto por foto', 'Buena luz, sin filtros', 'Funciona con capturas de pantalla'].map((t) => (
              <Text key={t} style={{ fontSize: 12, color: C.sub }}><Ionicons name="checkmark-circle" size={12} color={C.brandDark} /> {t}</Text>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

/** Foto buscada + animación de escaneo mientras se buscan parecidos. */
function PhotoHeader({ uri, scanning, match, onCategory, onChange, onClear }: {
  uri: string; scanning: boolean; match: PhotoMatch | null; onCategory: (c: string) => void; onChange: () => void; onClear: () => void;
}) {
  const line = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!scanning) return;
    const loop = Animated.loop(Animated.timing(line, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }));
    line.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [scanning, line]);
  const size = scanning ? 180 : 64;

  return (
    <View style={[st.photoHead, scanning && { flexDirection: 'column', paddingVertical: 24 }]}>
      <View style={{ width: size, height: size, borderRadius: 12, overflow: 'hidden', backgroundColor: C.border }}>
        <Image source={{ uri }} style={{ width: size, height: size }} />
        {scanning && (
          <Animated.View style={[st.scanLine, { transform: [{ translateY: line.interpolate({ inputRange: [0, 1], outputRange: [0, size - 4] }) }] }]} />
        )}
      </View>
      {scanning ? (
        <Text style={{ marginTop: 14, fontWeight: '800', color: C.brandInk }}>Buscando productos parecidos…</Text>
      ) : (
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '900', color: C.text }}>{match?.detected.length ? 'Encontramos en tu foto:' : 'Resultados por foto'}</Text>
          {match?.detected.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {match.detected.map((d) => <Text key={d} style={st.detected}>{d}</Text>)}
              {match.category && (
                <Pressable onPress={() => onCategory(match.category!)} hitSlop={6}>
                  <Text style={[st.detected, { backgroundColor: C.brandDeep, color: C.white }]}>Ver solo {CATEGORIES.find((c) => c.id === match.category)?.name} ›</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <Text style={{ fontSize: 12, color: C.sub, marginTop: 2 }}>{match ? 'No reconocimos el producto. Prueba con otra foto o elige una categoría.' : 'Te mostramos lo más vendido. Elige una categoría para afinar.'}</Text>
          )}
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 6 }}>
            <Pressable onPress={onChange} hitSlop={6}><Text style={st.link}>Cambiar foto</Text></Pressable>
            <Pressable onPress={onClear} hitSlop={6}><Text style={[st.link, { color: C.sub }]}>Quitar</Text></Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  cam: { backgroundColor: C.brandDeep, width: 40, height: 30, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', marginRight: -6 },
  photoCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.brandSoft, borderRadius: R.lg, padding: 12, marginBottom: 6 },
  photoIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.brandDeep, alignItems: 'center', justifyContent: 'center' },
  photoHead: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, marginHorizontal: 12, marginBottom: 12, borderRadius: R.lg, padding: 12 },
  scanLine: { position: 'absolute', left: 0, right: 0, top: 0, height: 4, backgroundColor: C.brand, shadowColor: C.brand, shadowOpacity: 0.9, shadowRadius: 8 },
  link: { color: C.brandDeep, fontWeight: '800', fontSize: 13 },
  detected: { fontSize: 12, fontWeight: '800', color: C.brandDeep, backgroundColor: C.brandSoft2, paddingHorizontal: 8, paddingVertical: 3, borderRadius: R.pill, overflow: 'hidden' },
  sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 16, width: '100%', maxWidth: 520, alignSelf: 'center' },
  srcBtn: { flex: 1, alignItems: 'center', gap: 8, borderWidth: 1.5, borderColor: C.brandDark, backgroundColor: C.brandSoft, borderRadius: R.lg, paddingVertical: 18 },
  srcText: { fontWeight: '800', color: C.brandInk },
  tips: { gap: 4, marginTop: 14 },
  head: { backgroundColor: C.brand, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingBottom: 10 },
  input: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.white, borderRadius: R.pill, height: 42, paddingHorizontal: 14, borderWidth: 2, borderColor: C.brandDeep },
  inputText: { flex: 1, fontSize: 15, color: C.text, outlineStyle: 'none' } as object,
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginTop: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trend: { flexDirection: 'row', gap: 6, backgroundColor: C.white, borderRadius: R.pill, paddingHorizontal: 13, paddingVertical: 8 },
  recent: { width: 74, height: 74, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  filters: { backgroundColor: C.white, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
});
