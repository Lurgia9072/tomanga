import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { LogoMark, Sparkle } from '../components/Logo';
import { Button } from '../components/ui';
import { useAuth, type AppUser } from '../lib/auth';
import { firebaseConfigured, firebaseReady } from '../lib/firebase';
import { useStore } from '../lib/store';
import { C, R, shadow } from '../lib/theme';

const native = Platform.OS !== 'web';

const PERKS = [
  { emoji: '🎁', title: 'S/ 20', text: 'de regalo en tu 1.ª compra' },
  { emoji: '🚚', title: 'Gratis', text: 'envío desde S/ 79' },
  { emoji: '⚡', title: '24 h', text: 'entrega en Lima' },
];

const LIVE = [
  'Rosa de Huancayo compró 12 polos pima',
  'Jorge de SJL recibió su pedido en 5 horas',
  'Milagros de Arequipa ahorró S/ 64 por mayor',
  'Bodega Doña Rosa pidió 24 leggings',
];

/** Logo oficial de Google para el botón "Continuar con Google" (según sus guías de marca). */
function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

/** Mensajes de actividad que rotan (prueba social), con fundido. */
function LiveTicker() {
  const [i, setI] = useState(0);
  const fade = useState(() => new Animated.Value(1))[0];
  useEffect(() => {
    const t = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: native }).start(() => {
        setI((x) => (x + 1) % LIVE.length);
        Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: native }).start();
      });
    }, 2800);
    return () => clearInterval(t);
  }, [fade]);
  return (
    <View style={st.live}>
      <View style={st.liveDot} />
      <Animated.Text style={[st.liveText, { opacity: fade }]} numberOfLines={1}>{LIVE[i]}</Animated.Text>
    </View>
  );
}

/** Pantalla de bienvenida para cuentas nuevas: el cupón "cae" con confeti. */
function Welcome({ user, onStart }: { user: AppUser; onStart: () => void }) {
  const pop = useState(() => new Animated.Value(0))[0];
  const confetti = useState(() => [...Array(14)].map(() => new Animated.Value(0)))[0];
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 60, useNativeDriver: native }).start();
    Animated.stagger(40, confetti.map((v) => Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: native }))).start();
  }, [pop, confetti]);
  const COLORS = [C.deal, C.brand, C.gold, C.blue, '#FF8FB1'];
  return (
    <View style={[StyleSheet.absoluteFill, st.welcome]}>
      {confetti.map((v, i) => {
        const x = ((i * 53) % 300) - 150;
        return (
          <Animated.View key={i} style={[st.confetti, {
            backgroundColor: COLORS[i % COLORS.length],
            opacity: v.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
              { translateY: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, -220 - (i % 4) * 30, 260] }) },
              { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 540}deg`] }) },
            ],
          }]} />
        );
      })}
      <Animated.View style={[st.welcomeCard, { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
        <Text style={{ fontSize: 46 }}>🎉</Text>
        <Text style={st.welcomeTitle}>¡Hola{user.name ? `, ${user.name.split(' ')[0]}` : ''}!</Text>
        <Text style={st.welcomeSub}>Te damos la bienvenida a Tomanga. Tu cuenta está lista y este regalo ya es tuyo:</Text>
        <View style={st.ticket}>
          <View style={st.ticketLeft}><Text style={st.ticketAmt}>S/ 20</Text></View>
          <View style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontWeight: '900', color: C.text }}>Cupón de bienvenida</Text>
            <Text style={{ fontSize: 12, color: C.sub }}>En compras desde S/ 49 · se aplica solo</Text>
          </View>
        </View>
        <Button title="Empezar a comprar" variant="deal" style={{ alignSelf: 'stretch', marginTop: 6 }} onPress={onStart} />
      </Animated.View>
    </View>
  );
}

export default function Login() {
  const insets = useSafeAreaInsets();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { signInWithGoogle, continueAsGuest, guest } = useAuth();
  const { s, dispatch } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [welcome, setWelcome] = useState<AppUser | null>(null);

  // Entrada escalonada de los bloques y flotado suave del logo.
  const enter = useState(() => [0, 1, 2, 3].map(() => new Animated.Value(0)))[0];
  const float = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.stagger(110, enter.map((v) => Animated.timing(v, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: native }))).start();
    Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ])).start();
  }, [enter, float]);
  const rise = (i: number) => ({
    opacity: enter[i],
    transform: [{ translateY: enter[i].interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
  });

  const go = () => router.replace((next as '/') ?? '/');

  const google = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await signInWithGoogle();
      if (!res) return; // canceló el selector de cuentas
      if (!s.address) dispatch({ type: 'address', address: { name: res.user.name, phone: '', department: 'Lima', district: '', line: '' } });
      if (res.isNew) {
        dispatch({ type: 'claimCoupon' });
        setWelcome(res.user);
      } else go();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos conectar con Google. Inténtalo otra vez.');
    } finally {
      setLoading(false);
    }
  };

  const skip = () => {
    continueAsGuest();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <LinearGradient colors={[C.brand, '#D3E6A0']} style={[st.top, { paddingTop: insets.top + 18 }]}>
          {guest && (
            <Pressable onPress={() => router.back()} style={[st.close, { top: insets.top + 10 }]} hitSlop={10} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={22} color={C.brandInk} />
            </Pressable>
          )}
          <Animated.View style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }}>
            <View style={st.markWrap}><LogoMark size={78} bg="#fff" sparkle={false} /></View>
            <View style={{ position: 'absolute', right: -16, top: -14 }}><Sparkle size={24} /></View>
          </Animated.View>
          <Animated.View style={[{ alignItems: 'center' }, rise(0)]}>
            <Text style={st.title}>Regístrate o inicia sesión</Text>
            <Text style={st.sub}>Una sola cuenta para comprar y para vender</Text>
          </Animated.View>
          <Animated.View style={[st.perks, rise(1)]}>
            {PERKS.map((p) => (
              <View key={p.title} style={st.perk}>
                <Text style={{ fontSize: 22 }}>{p.emoji}</Text>
                <Text style={st.perkTitle}>{p.title}</Text>
                <Text style={st.perkText}>{p.text}</Text>
              </View>
            ))}
          </Animated.View>
        </LinearGradient>

        <View style={[st.body, { paddingBottom: insets.bottom + 18 }]}>
          <Animated.View style={rise(2)}>
            <LiveTicker />
            <Pressable
              onPress={google}
              disabled={loading}
              accessibilityRole="button"
              style={({ pressed }) => [st.google, pressed && { backgroundColor: '#F7F7F7' }, loading && { opacity: 0.7 }]}
            >
              {loading ? <ActivityIndicator color={C.text} /> : <GoogleG size={22} />}
              <Text style={st.googleText}>{loading ? 'Conectando con Google…' : 'Continuar con Google'}</Text>
            </Pressable>
            {!!error && <Text style={st.error}>{error}</Text>}
            <Text style={st.hint}>
              <Ionicons name="lock-closed" size={11} /> Solo usamos tu nombre, correo y foto. Nunca publicamos nada en tu cuenta.
            </Text>
            {!firebaseReady && (
              <View style={st.demo}>
                <Ionicons name="flask-outline" size={14} color={C.blue} />
                <Text style={{ flex: 1, fontSize: 11.5, color: C.blue }}>{firebaseConfigured ? 'Modo demo: en Expo Go se usa una cuenta de prueba. El login real con Google funciona en el APK y en la versión web.' : 'Modo demo: Firebase aún no está configurado (falta el archivo .env), se usará una cuenta de prueba.'}</Text>
              </View>
            )}
          </Animated.View>

          <Animated.View style={[{ gap: 14, marginTop: 18 }, rise(3)]}>
            <View style={st.orRow}><View style={st.line} /><Text style={st.or}>o</Text><View style={st.line} /></View>
            <Pressable onPress={skip} style={st.guest} hitSlop={6}>
              <Text style={st.guestText}>Explorar sin cuenta</Text>
              <Ionicons name="arrow-forward" size={15} color={C.brandDeep} />
            </Pressable>
            <View style={st.trust}>
              {[['shield-checkmark', 'Datos protegidos'], ['card', 'Pago seguro'], ['swap-horizontal', 'Cambios en 7 días']].map(([i, t]) => (
                <View key={t} style={st.trustItem}>
                  <Ionicons name={i as 'card'} size={18} color={C.brandDark} />
                  <Text style={st.trustText}>{t}</Text>
                </View>
              ))}
            </View>
            <Text style={st.legal}>
              Al continuar aceptas los <Text style={st.link}>Términos de uso</Text> y la <Text style={st.link}>Política de privacidad</Text> de Tomanga.
            </Text>
          </Animated.View>
        </View>
      </ScrollView>
      {welcome && <Welcome user={welcome} onStart={go} />}
    </View>
  );
}

const st = StyleSheet.create({
  top: { alignItems: 'center', paddingHorizontal: 20, paddingBottom: 26, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, gap: 14 },
  close: { position: 'absolute', right: 14, width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  markWrap: { borderRadius: 22, ...shadow, shadowOpacity: 0.18 },
  title: { fontSize: 25, fontWeight: '900', color: C.brandInk, textAlign: 'center', marginTop: 4 },
  sub: { fontSize: 14, color: C.brandDeep, marginTop: 2 },
  perks: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  perk: { flex: 1, backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: R.md, paddingVertical: 10, alignItems: 'center' },
  perkTitle: { fontWeight: '900', color: C.price, fontSize: 16, marginTop: 2 },
  perkText: { fontSize: 11, color: C.brandInk, textAlign: 'center', paddingHorizontal: 4 },
  body: { flex: 1, paddingHorizontal: 22, paddingTop: 20 },
  live: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.brandSoft, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 7, marginBottom: 16 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2BB24C' },
  liveText: { fontSize: 12, color: C.brandInk, fontWeight: '600' },
  google: { height: 54, borderRadius: R.pill, borderWidth: 1.5, borderColor: '#DADCE0', backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, ...shadow, shadowOpacity: 0.06 },
  googleText: { fontSize: 16, fontWeight: '800', color: '#1F1F1F' },
  error: { color: C.price, fontSize: 12.5, marginTop: 8, textAlign: 'center' },
  hint: { fontSize: 11.5, color: C.sub, textAlign: 'center', marginTop: 10, lineHeight: 16 },
  demo: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: '#EAF2FF', borderRadius: R.sm, padding: 8, marginTop: 10 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: C.border },
  or: { color: C.mute, fontSize: 12 },
  guest: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44 },
  guestText: { fontSize: 15, fontWeight: '800', color: C.brandDeep },
  trust: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 6 },
  trustItem: { alignItems: 'center', gap: 4 },
  trustText: { fontSize: 11, color: C.sub },
  legal: { fontSize: 11, color: C.mute, textAlign: 'center', lineHeight: 16 },
  link: { color: C.brandDeep, fontWeight: '700' },
  welcome: { backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 26 },
  confetti: { position: 'absolute', top: '45%', left: '50%', width: 9, height: 14, borderRadius: 2 },
  welcomeCard: { backgroundColor: C.white, borderRadius: R.xl, padding: 22, alignItems: 'center', gap: 8, width: '100%', maxWidth: 360 },
  welcomeTitle: { fontSize: 22, fontWeight: '900', color: C.text },
  welcomeSub: { fontSize: 13, color: C.sub, textAlign: 'center' },
  ticket: { flexDirection: 'row', alignSelf: 'stretch', borderRadius: R.md, overflow: 'hidden', borderWidth: 1, borderColor: '#FFD2BF', borderStyle: 'dashed', backgroundColor: '#FFF4EE', marginVertical: 6 },
  ticketLeft: { backgroundColor: C.deal, justifyContent: 'center', paddingHorizontal: 14 },
  ticketAmt: { color: C.white, fontWeight: '900', fontSize: 20 },
});
