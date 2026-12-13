import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BuildingMap, LEVELS } from '../../components/BuildingMap';
import { MapPicker } from '../../components/MapPicker';
import { LogoMark } from '../../components/Logo';
import { Button, Chip, Empty, Header, StoreLogo } from '../../components/ui';
import { SALE_MODES } from '../../data/business';
import { CATEGORIES, MARKETS, type MarketId, type SaleType } from '../../data/catalog';
import { DEPT_POINTS, MARKET_POINTS, distanceKm, placeFromPoint, searchPlaces, type Point } from '../../data/places';
import { useAuth } from '../../lib/auth';
import { customerPoint } from '../../lib/delivery';
import { pickLogo } from '../../lib/logo';
import { sellerMaker, sellerSale, useStore } from '../../lib/store';
import { C, R, shadow } from '../../lib/theme';

const native = Platform.OS !== 'web';
const STEPS = ['Cómo vendes', 'Tienda', 'Ubicación', 'Cobros'];

/**
 * Registro del negocio en 4 pasos cortos, pensado para hacerse desde el stand con el celular.
 * Cada paso muestra una vista previa en vivo de cómo verá el cliente la tienda.
 */
export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { s, dispatch } = useStore();
  const editing = !!s.seller;
  const sp = s.seller;

  const [step, setStep] = useState(editing ? 1 : -1); // -1 = portada
  const [sale, setSale] = useState<SaleType>(sp ? sellerSale(sp) : 'ambos');
  const [maker, setMaker] = useState(sp ? sellerMaker(sp) : false);
  const [storeName, setStoreName] = useState(sp?.storeName ?? '');
  const [logoUri, setLogoUri] = useState(sp?.logoUri);
  const [logoError, setLogoError] = useState('');
  const [phone, setPhone] = useState(sp?.phone ?? sp?.yape ?? '');
  const [email, setEmail] = useState(sp?.email ?? user?.email ?? '');
  const [social, setSocial] = useState(sp?.social ?? '');
  const [legalName, setLegalName] = useState(sp?.legalName ?? '');
  const [categories, setCategories] = useState<string[]>(sp?.categories ?? []);
  const startPoint = sp?.point ?? (sp?.market ? MARKET_POINTS[sp.market as MarketId] : undefined) ?? (s.location ? customerPoint(s.location) : undefined) ?? DEPT_POINTS.Lima;
  const [point, setPoint] = useState<Point>(startPoint);
  const [pinned, setPinned] = useState(!!(sp?.point || sp?.market));
  const [address, setAddress] = useState(sp?.address ?? '');
  const [inGallery, setInGallery] = useState(sp ? !!sp.gallery : false);
  const [placeQ, setPlaceQ] = useState('');
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');
  const [gallery, setGallery] = useState(sp?.gallery ?? '');
  const [level, setLevel] = useState(sp?.level ?? 'Piso 1');
  const [stand, setStand] = useState(sp?.stand ?? '');
  const [reference, setReference] = useState(sp?.reference ?? '');
  const [ruc, setRuc] = useState(sp?.ruc ?? '');
  const [yape, setYape] = useState(sp?.yape ?? '');
  const [terms, setTerms] = useState(editing);
  const [done, setDone] = useState(false);

  const progress = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(progress, { toValue: Math.max(0, step + 1) / STEPS.length, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [step, progress]);

  if (!user) {
    return (
      <View style={{ flex: 1 }}>
        <Header title="Vende en Tomanga" />
        <Empty icon="person-circle-outline" title="Primero crea tu cuenta" text="Para abrir tu tienda necesitas entrar con tu cuenta de Google. Toma 5 segundos." action="Continuar con Google" onAction={() => router.push('/login?next=/seller/onboarding')} />
      </View>
    );
  }

  const ok = [
    true,
    storeName.trim().length > 2 && categories.length > 0 && /^9\d{8}$/.test(phone) && (!email || /^\S+@\S+\.\S+$/.test(email)),
    pinned && address.trim().length > 3 && (!inGallery || (gallery.trim().length > 2 && stand.trim().length > 0)),
    /^(\d{8}|\d{11})$/.test(ruc) && /^9\d{8}$/.test(yape) && terms,
  ];

  const place = placeFromPoint(point);
  const areaLabel = place.district ?? place.department;
  const nearMarket = MARKETS.find((m) => distanceKm(MARKET_POINTS[m.id], point) < 0.6);
  const placeHits = placeQ.trim().length < 2 ? [] : searchPlaces(placeQ);

  const pin = (p: Point) => { setPoint(p); setPinned(true); };

  const useGps = async () => {
    setLocError('');
    setLocating(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) { setLocError('Activa el permiso de ubicación, o busca tu distrito.'); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      pin(p);
      // En el celular, completamos la dirección con el nombre de la calle.
      if (native && !address.trim()) {
        const [g] = await Location.reverseGeocodeAsync({ latitude: p.lat, longitude: p.lng }).catch(() => []);
        const line = [g?.street, g?.streetNumber].filter(Boolean).join(' ');
        if (line) setAddress(line);
      }
    } catch {
      setLocError('No pudimos obtener tu ubicación. Mueve el mapa o busca tu distrito.');
    } finally {
      setLocating(false);
    }
  };

  const chooseLogo = async (source: 'gallery' | 'camera') => {
    setLogoError('');
    const r = await pickLogo(source);
    if (r.error) setLogoError(r.error);
    else if (r.uri) setLogoUri(r.uri);
  };

  const save = () => {
    dispatch({
      type: 'seller',
      seller: { sale, maker, storeName: storeName.trim(), logoUri, phone, email: email || undefined, social: social.trim() || undefined, legalName: legalName.trim() || undefined, categories, market: nearMarket?.id ?? '', point, address: address.trim(), area: areaLabel, department: place.department, gallery: inGallery ? gallery.trim() : '', level, stand: inGallery ? stand.trim() : '', reference: reference.trim(), ruc, yape, createdAt: sp?.createdAt ?? Date.now() },
    });
    if (editing) router.back();
    else setDone(true);
  };

  const enterSellerMode = (then?: '/seller/new-product') => {
    dispatch({ type: 'mode', mode: 'seller' });
    router.replace('/panel');
    if (then) setTimeout(() => router.push(then), 1300);
  };

  if (done) return <Success name={storeName} logoUri={logoUri} onPanel={() => enterSellerMode()} onProduct={() => enterSellerMode('/seller/new-product')} />;

  // Portada: lo que gana el comerciante, antes de pedirle datos.
  if (step === -1) {
    return (
      <View style={{ flex: 1, backgroundColor: C.brandInk }}>
        <Header title="" transparent light />
        <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 0, gap: 16, paddingBottom: insets.bottom + 24 }}>
          <LogoMark size={64} />
          <Text style={st.coverKicker}>MODO EMPRENDEDOR</Text>
          <Text style={st.coverTitle}>Lleva tu tienda a todo el Perú</Text>
          <Text style={st.coverSub}>Hola {user.name.split(' ')[0]}, abre tu tienda gratis en 3 minutos. Para tiendas de Gamarra, Mesa Redonda, Capón, El Hueco, Polvos Azules, galerías de provincia o tu propio taller. Usarás la misma cuenta para comprar y vender.</Text>
          {[
            ['🎁', '0% de comisión', 'los primeros 3 meses'],
            ['💸', 'Cobra por Yape en 48 h', 'después de cada entrega'],
            ['🛵', 'Recogemos en tu tienda', 'tú solo empaquetas'],
            ['🗺️', 'Clientes de Lima y provincias', 'te encuentran por cercanía'],
          ].map(([e, a, b]) => (
            <View key={a} style={st.benefit}>
              <Text style={{ fontSize: 26 }}>{e}</Text>
              <View><Text style={st.benefitTitle}>{a}</Text><Text style={st.benefitText}>{b}</Text></View>
            </View>
          ))}
          <Button title="Abrir mi tienda gratis" variant="brand" style={{ marginTop: 8 }} onPress={() => setStep(0)} />
          <Text style={{ color: '#9DB08A', fontSize: 12, textAlign: 'center' }}>Necesitarás: nombre de tu tienda, dirección de tu tienda o stand, DNI o RUC y tu número de Yape.</Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Header title={editing ? 'Editar mi negocio' : 'Abre tu tienda'} />
      {/* Progreso */}
      <View style={st.progressWrap}>
        <View style={st.track}><Animated.View style={[st.fill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} /></View>
        <View style={{ flexDirection: 'row' }}>
          {STEPS.map((l, i) => (
            <Text key={l} style={[st.stepLabel, i <= step && { color: C.brandDeep }]}>{i < step ? '✓ ' : `${i + 1}. `}{l}</Text>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, gap: 14, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <>
            <Text style={st.q}>¿Cómo vendes?</Text>
            <Text style={st.qSub}>No importa si eres importador, taller o emprendedor: solo dinos cómo le vendes a tu cliente. Luego puedes cambiarlo en cada producto.</Text>
            {SALE_MODES.map((m) => {
              const on = m.id === sale;
              return (
                <Pressable key={m.id} style={[st.typeCard, on && st.typeOn]} onPress={() => setSale(m.id)} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                  <Text style={{ fontSize: 30 }}>{m.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={st.typeName}>{m.name}</Text>
                      {m.recommended && <Text style={st.reco}>MÁS ELEGIDO</Text>}
                    </View>
                    <Text style={st.typeText}>{m.text}</Text>
                    {on && <Text style={st.example}>{m.example}</Text>}
                  </View>
                  <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.brandDeep : C.mute} />
                </Pressable>
              );
            })}
            <Pressable style={st.makerRow} onPress={() => setMaker(!maker)} accessibilityRole="checkbox" accessibilityState={{ checked: maker }}>
              <Ionicons name={maker ? 'checkbox' : 'square-outline'} size={22} color={maker ? C.brandDeep : C.mute} />
              <View style={{ flex: 1 }}>
                <Text style={st.typeName}>Fabrico mis productos en Perú</Text>
                <Text style={st.typeText}>Opcional. Tu tienda mostrará el sello “Hecho en Perú”.</Text>
              </View>
            </Pressable>
          </>
        )}

        {step === 1 && (
          <>
            <Text style={st.q}>¿Cómo se llama tu tienda?</Text>
            {/* Vista previa en vivo */}
            <View style={[st.preview, shadow]}>
              <StoreLogo uri={logoUri} name={storeName || 'Tu tienda'} size={52} />
              <View style={{ flex: 1 }}>
                <Text style={st.pName} numberOfLines={1}>{storeName.trim() || 'Nombre de tu tienda'}</Text>
                <Text style={st.pMeta} numberOfLines={1}>⭐ Nueva · {categories.map((c) => CATEGORIES.find((x) => x.id === c)?.name).join(', ') || 'Tus categorías'}</Text>
              </View>
              <Text style={st.pFollow}>+ Seguir</Text>
            </View>
            <View style={st.card}>
              <F label="Nombre de la tienda" value={storeName} onChange={setStoreName} placeholder="Ej. Confecciones Kiara" />
              <Text style={st.label}>Logo de tu tienda</Text>
              <View style={st.logoRow}>
                <Pressable onPress={() => chooseLogo('gallery')} accessibilityLabel="Subir logo">
                  <StoreLogo uri={logoUri} name={storeName || 'Tu tienda'} size={72} />
                  <View style={st.logoCam}><Ionicons name="camera" size={14} color={C.white} /></View>
                </Pressable>
                <View style={{ flex: 1, gap: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    <Pressable style={st.logoBtn} onPress={() => chooseLogo('gallery')}>
                      <Ionicons name="image-outline" size={16} color={C.brandDeep} />
                      <Text style={st.logoBtnText}>{logoUri ? 'Cambiar' : 'Subir logo'}</Text>
                    </Pressable>
                    {native && (
                      <Pressable style={st.logoBtn} onPress={() => chooseLogo('camera')}>
                        <Ionicons name="camera-outline" size={16} color={C.brandDeep} />
                        <Text style={st.logoBtnText}>Tomar foto</Text>
                      </Pressable>
                    )}
                    {!!logoUri && (
                      <Pressable style={st.logoBtn} onPress={() => setLogoUri(undefined)} accessibilityLabel="Quitar logo">
                        <Ionicons name="trash-outline" size={16} color={C.sub} />
                      </Pressable>
                    )}
                  </View>
                  <Text style={st.hint}>{logoError || 'Opcional. Imagen cuadrada (JPG o PNG). Si no tienes logo, usamos las iniciales de tu tienda.'}</Text>
                </View>
              </View>
              <Text style={st.label}>Categoría de tu negocio (elige 1 o más)</Text>
              <View style={st.wrap}>
                {CATEGORIES.map((c) => {
                  const on = categories.includes(c.id);
                  return <Chip key={c.id} label={`${c.emoji} ${c.name}`} active={on} onPress={() => setCategories(on ? categories.filter((x) => x !== c.id) : [...categories, c.id])} />;
                })}
              </View>
            </View>
            <Text style={[st.q, { fontSize: 18, marginTop: 4 }]}>Datos de contacto del negocio</Text>
            <View style={st.card}>
              <F label="WhatsApp o celular del negocio" value={phone} onChange={(v) => setPhone(v.replace(/\D/g, '').slice(0, 9))} placeholder="9XX XXX XXX" numeric />
              <F label="Correo del negocio (opcional)" value={email} onChange={(v) => setEmail(v.trim())} placeholder="ventas@mitienda.pe" email />
              <F label="Instagram, Facebook, TikTok o web (opcional)" value={social} onChange={setSocial} placeholder="@mitienda" raw />
              <Text style={st.hint}>Te avisamos aquí de cada venta y el motorizado te llama al recoger. No se muestra a los clientes.</Text>
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <Text style={st.q}>¿Dónde está tu tienda?</Text>
            <Text style={st.help}>Marca tu tienda en el mapa: puede estar en un emporio, una galería, un mercado de provincia, tu casa o tu taller. Así calculamos la entrega y el motorizado sabe dónde recoger.</Text>
            <View style={st.card}>
              <Pressable style={st.gpsBtn} onPress={useGps} disabled={locating}>
                {locating ? <ActivityIndicator color={C.white} /> : <Ionicons name="locate" size={18} color={C.white} />}
                <Text style={st.gpsText}>{locating ? 'Buscando tu ubicación…' : 'Usar mi ubicación actual'}</Text>
              </Pressable>
              {!!locError && <Text style={[st.hint, { color: C.deal }]}>{locError}</Text>}

              <View style={st.searchBox}>
                <Ionicons name="search" size={16} color={C.mute} />
                <TextInput value={placeQ} onChangeText={setPlaceQ} placeholder="O busca tu distrito o ciudad" placeholderTextColor={C.mute} style={st.searchInput} />
              </View>
              {placeHits.length > 0 && (
                <View style={st.hits}>
                  {placeHits.map((h) => (
                    <Pressable key={h.label} style={st.hit} onPress={() => { setPlaceQ(''); pin(h.point); }}>
                      <Ionicons name="location-outline" size={16} color={C.brandDeep} />
                      <Text style={{ flex: 1, color: C.text }}>{h.label}</Text>
                      <Text style={{ color: C.mute, fontSize: 12 }}>{h.sub}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <MapPicker value={point} onChange={pin} hint={pinned ? undefined : 'Mueve el mapa hasta tu tienda'} />
              <View style={st.placeRow}>
                <Ionicons name={pinned ? 'checkmark-circle' : 'information-circle-outline'} size={18} color={pinned ? C.brandDeep : C.mute} />
                <Text style={{ flex: 1, fontSize: 13, color: C.text }}>
                  {pinned ? <>Tu tienda está en <Text style={{ fontWeight: '900' }}>{nearMarket ? `${nearMarket.short} · ` : ''}{areaLabel}</Text></> : 'Aún no marcas tu tienda en el mapa.'}
                </Text>
              </View>
              <Text style={st.label}>¿Atajo? Toca tu emporio</Text>
              <View style={st.wrap}>{MARKETS.map((m) => <Chip key={m.id} label={`${m.emoji} ${m.short}`} active={nearMarket?.id === m.id} onPress={() => pin(MARKET_POINTS[m.id])} />)}</View>

              <F label="Dirección (calle y número)" value={address} onChange={setAddress} placeholder="Ej. Av. Perú 1234 o Jr. Gamarra 1050" />
              <F label="Referencia (opcional)" value={reference} onChange={setReference} placeholder="Ej. frente al parque, puerta verde" />
            </View>

            <Pressable style={st.makerRow} onPress={() => setInGallery(!inGallery)} accessibilityRole="checkbox" accessibilityState={{ checked: inGallery }}>
              <Ionicons name={inGallery ? 'checkbox' : 'square-outline'} size={22} color={inGallery ? C.brandDeep : C.mute} />
              <View style={{ flex: 1 }}>
                <Text style={st.typeName}>Mi tienda está dentro de una galería o centro comercial</Text>
                <Text style={st.typeText}>Agrega el piso y el stand para que te encuentren sin perderse.</Text>
              </View>
            </Pressable>
            {inGallery && (
              <View style={st.card}>
                <F label="Galería, centro comercial o edificio" value={gallery} onChange={setGallery} placeholder="Ej. Galería Guizado" />
                <View style={{ flexDirection: 'row', gap: 14, marginTop: 4 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.label}>Piso o sótano</Text>
                    <View style={st.wrap}>{[...LEVELS].reverse().map((l) => <Chip key={l} label={l} active={level === l} onPress={() => setLevel(l)} />)}</View>
                  </View>
                  <View style={{ paddingTop: 34 }}><BuildingMap level={level} width={100} /></View>
                </View>
                <F label="Número de stand o tienda" value={stand} onChange={setStand} placeholder="Ej. 104 o B-27" />
              </View>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <Text style={st.q}>¿Cómo te pagamos?</Text>
            <View style={st.card}>
              <F label="Razón social o nombre del titular (opcional)" value={legalName} onChange={setLegalName} placeholder="Ej. Inversiones Kiara S.A.C." />
              <F label="RUC (RUS / RER) o DNI" value={ruc} onChange={(v) => setRuc(v.replace(/\D/g, '').slice(0, 11))} placeholder="11 dígitos, o DNI de 8" numeric />
              <F label="Celular con Yape o Plin" value={yape} onChange={(v) => setYape(v.replace(/\D/g, '').slice(0, 9))} placeholder="9XX XXX XXX" numeric />
              <View style={st.note}>
                <Ionicons name="information-circle" size={18} color={C.brandDeep} />
                <Text style={{ flex: 1, fontSize: 12, color: C.brandInk, lineHeight: 17 }}>
                  Puedes empezar con DNI y formalizarte después: te ayudamos a sacar tu RUC en el Nuevo RUS. Recibes tu dinero 48 h después de cada entrega.
                </Text>
              </View>
              <Pressable style={st.terms} onPress={() => setTerms(!terms)}>
                <Ionicons name={terms ? 'checkbox' : 'square-outline'} size={22} color={terms ? C.brandDeep : C.mute} />
                <Text style={{ flex: 1, fontSize: 12.5, color: C.text }}>Acepto las condiciones para vendedores: productos originales, fotos reales y despacho a tiempo.</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      <View style={[st.bottom, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button title="Atrás" variant="outline" style={{ flex: 1 }} onPress={() => (step === 0 || (editing && step === 1) ? router.back() : setStep(step - 1))} />
        <Button
          title={step < 3 ? 'Continuar' : editing ? 'Guardar cambios' : 'Abrir mi tienda'}
          style={{ flex: 2 }}
          disabled={!ok[step]}
          onPress={() => (step < 3 ? setStep(step + 1) : save())}
        />
      </View>
    </View>
  );
}

/** Pantalla final: tienda abierta, con animación de celebración. */
function Success({ name, logoUri, onPanel, onProduct }: { name: string; logoUri?: string; onPanel: () => void; onProduct: () => void }) {
  const pop = useState(() => new Animated.Value(0))[0];
  const ring = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 60, useNativeDriver: native }).start();
    Animated.loop(Animated.timing(ring, { toValue: 1, duration: 1500, easing: Easing.out(Easing.cubic), useNativeDriver: native })).start();
  }, [pop, ring]);
  return (
    <View style={st.success}>
      <View style={{ alignItems: 'center', justifyContent: 'center', width: 140, height: 140 }}>
        <Animated.View style={[st.successRing, { opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.8] }) }] }]} />
        <Animated.View style={[st.successLogo, { transform: [{ scale: pop }] }]}><StoreLogo uri={logoUri} name={name} size={104} /></Animated.View>
      </View>
      <Text style={st.successKicker}>¡TIENDA ABIERTA! 🎉</Text>
      <Text style={st.successTitle}>{name}</Text>
      <Text style={st.successText}>Ya eres parte de Tomanga. Publica tu primer producto: las tiendas que publican hoy venden en su primera semana.</Text>
      <Button title="Publicar mi primer producto" variant="brand" icon="camera" style={{ alignSelf: 'stretch' }} onPress={onProduct} />
      <Pressable onPress={onPanel} style={{ padding: 12 }}><Text style={{ color: C.brand, fontWeight: '800' }}>Ir a mi panel</Text></Pressable>
    </View>
  );
}

function F({ label, value, onChange, placeholder, numeric, email, raw }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; numeric?: boolean; email?: boolean; raw?: boolean }) {
  return (
    <View>
      <Text style={st.label}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.mute} keyboardType={numeric ? 'number-pad' : email ? 'email-address' : 'default'} autoCapitalize={email || raw ? 'none' : 'sentences'} style={st.input} />
    </View>
  );
}

const st = StyleSheet.create({
  coverKicker: { color: C.brand, fontWeight: '900', letterSpacing: 1, fontSize: 12, marginTop: 6 },
  coverTitle: { color: C.white, fontSize: 30, fontWeight: '900', lineHeight: 34 },
  coverSub: { color: '#C9D6B5', fontSize: 15, lineHeight: 21 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: R.md, padding: 12 },
  benefitTitle: { color: C.white, fontWeight: '900', fontSize: 15 },
  benefitText: { color: '#C9D6B5', fontSize: 12.5 },
  progressWrap: { backgroundColor: C.white, paddingHorizontal: 14, paddingBottom: 10, gap: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.border, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.brandDark },
  stepLabel: { flex: 1, fontSize: 11, fontWeight: '700', color: C.mute },
  q: { fontSize: 21, fontWeight: '900', color: C.text },
  help: { fontSize: 13, color: C.sub, lineHeight: 18, marginTop: -6 },
  typeCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.white, borderRadius: R.lg, padding: 14, borderWidth: 2, borderColor: 'transparent' },
  typeOn: { borderColor: C.brandDeep, backgroundColor: C.brandSoft },
  typeName: { fontWeight: '900', fontSize: 15.5, color: C.text },
  typeText: { fontSize: 12.5, color: C.sub, marginTop: 2, lineHeight: 17 },
  qSub: { fontSize: 13.5, color: C.sub, marginTop: -6, lineHeight: 19 },
  reco: { fontSize: 10, fontWeight: '900', color: C.brandDeep, backgroundColor: C.brandSoft2, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  example: { fontSize: 12, fontWeight: '800', color: C.brandDeep, marginTop: 6 },
  makerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.border },
  card: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderRadius: R.lg, padding: 12 },
  pName: { fontWeight: '900', fontSize: 16, color: C.text },
  pMeta: { fontSize: 12, color: C.sub, marginTop: 2 },
  pFollow: { fontWeight: '800', color: C.brandDeep, fontSize: 12, borderWidth: 1.5, borderColor: C.brandDeep, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 5 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginTop: 12, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logoCam: { position: 'absolute', right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: C.brandDeep, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.white },
  logoBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: C.border, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 8 },
  logoBtnText: { fontSize: 13, fontWeight: '800', color: C.brandDeep },
  hint: { fontSize: 12, color: C.sub, lineHeight: 17 },
  gpsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.brandDeep, borderRadius: R.pill, paddingVertical: 12, marginBottom: 10 },
  gpsText: { color: C.white, fontWeight: '900', fontSize: 14.5 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: C.border, borderRadius: R.md, paddingHorizontal: 12, marginBottom: 10 },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14.5, color: C.text },
  hits: { borderWidth: 1, borderColor: C.border, borderRadius: R.md, marginTop: -4, marginBottom: 10, overflow: 'hidden' },
  hit: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: R.sm, paddingHorizontal: 12, height: 46, fontSize: 15, color: C.text },
  note: { flexDirection: 'row', gap: 8, backgroundColor: C.brandSoft, borderRadius: R.md, padding: 10, marginTop: 14 },
  terms: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 14 },
  bottom: { flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingTop: 10, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border },
  success: { flex: 1, backgroundColor: C.brandInk, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  successRing: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: C.brand },
  successLogo: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: C.brand },
  successKicker: { color: C.brand, fontWeight: '900', letterSpacing: 1, marginTop: 8 },
  successTitle: { color: C.white, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  successText: { color: '#C9D6B5', textAlign: 'center', lineHeight: 20, marginBottom: 10 },
});
