import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';
import { LogoMark, Sparkle } from './Logo';

const native = Platform.OS !== 'web';
const WORD = 'tomanga'.split('');
const MARK = 116;

/**
 * Intro animada al abrir la app. Continúa el splash nativo (mismo fondo #B9D175):
 * ondas → la bolsa cae con rebote → destello → el nombre aparece letra por letra → salida suave.
 * Termina cuando la animación acabó y `ready` es true (sesión cargada).
 */
export function AnimatedSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const ring1 = useState(() => new Animated.Value(0))[0];
  const ring2 = useState(() => new Animated.Value(0))[0];
  const mark = useState(() => new Animated.Value(0))[0];
  const spark = useState(() => new Animated.Value(0))[0];
  const twinkle = useState(() => new Animated.Value(0))[0];
  const letters = useState(() => WORD.map(() => new Animated.Value(0)))[0];
  const tagline = useState(() => new Animated.Value(0))[0];
  const dots = useState(() => new Animated.Value(0))[0];
  const exit = useState(() => new Animated.Value(0))[0];
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    const ring = (v: Animated.Value, delay: number) =>
      Animated.loop(Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 1600, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native }),
      ]));
    ring(ring1, 0).start();
    ring(ring2, 650).start();
    Animated.loop(Animated.timing(dots, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: native })).start();

    Animated.sequence([
      Animated.spring(mark, { toValue: 1, friction: 5, tension: 70, useNativeDriver: native }),
      Animated.parallel([
        Animated.timing(spark, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(3)), useNativeDriver: native }),
        Animated.stagger(55, letters.map((l) => Animated.timing(l, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: native }))),
      ]),
      Animated.timing(tagline, { toValue: 1, duration: 380, useNativeDriver: native }),
      Animated.delay(250),
    ]).start(() => setIntroDone(true));

    Animated.loop(Animated.sequence([
      Animated.delay(900),
      Animated.timing(twinkle, { toValue: 1, duration: 500, useNativeDriver: native }),
      Animated.timing(twinkle, { toValue: 0, duration: 500, useNativeDriver: native }),
    ])).start();
  }, [dots, letters, mark, ring1, ring2, spark, tagline, twinkle]);

  useEffect(() => {
    if (!introDone || !ready) return;
    Animated.timing(exit, { toValue: 1, duration: 380, easing: Easing.in(Easing.cubic), useNativeDriver: native }).start(onDone);
  }, [introDone, ready, exit, onDone]);

  const ringStyle = (v: Animated.Value) => ({
    opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.45, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.6] }) }],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, st.root, {
        opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [{ scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
      }]}
    >
      <View style={st.center}>
        <Animated.View style={[st.ring, ringStyle(ring1)]} />
        <Animated.View style={[st.ring, ringStyle(ring2)]} />
        <Animated.View style={{
          opacity: mark.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
          transform: [
            { translateY: mark.interpolate({ inputRange: [0, 1], outputRange: [-70, 0] }) },
            { scale: mark.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
            { rotate: mark.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '0deg'] }) },
          ],
        }}>
          <View style={st.markShadow}><LogoMark size={MARK} bg="#fff" sparkle={false} /></View>
          <Animated.View style={[st.spark, {
            opacity: spark,
            transform: [
              { scale: Animated.add(spark, twinkle.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] })) },
              { rotate: spark.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) },
            ],
          }]}>
            <Sparkle size={30} />
          </Animated.View>
        </Animated.View>
      </View>

      <View style={st.word}>
        {WORD.map((ch, i) => (
          <Animated.Text key={i} style={[st.letter, {
            opacity: letters[i],
            transform: [{ translateY: letters[i].interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
          }]}>{ch}</Animated.Text>
        ))}
      </View>
      <Animated.Text style={[st.tagline, { opacity: tagline }]}>Lo mejor de los emporios del Perú, en tu casa</Animated.Text>

      <View style={st.footer}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <Animated.View key={i} style={[st.dot, {
              opacity: dots.interpolate({ inputRange: [0, (i + 0.5) / 3, 1], outputRange: [0.3, 1, 0.3] }),
            }]} />
          ))}
        </View>
        <Text style={st.footerText}>Hecho en Perú</Text>
      </View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  root: { backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  center: { width: MARK, height: MARK, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: MARK, height: MARK, borderRadius: MARK / 2, borderWidth: 3, borderColor: '#fff' },
  markShadow: { borderRadius: 30, shadowColor: C.brandInk, shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 10 },
  spark: { position: 'absolute', right: -20, top: -20 },
  word: { flexDirection: 'row', marginTop: 26 },
  letter: { fontSize: 44, fontWeight: '900', color: C.brandInk, letterSpacing: -1 },
  tagline: { marginTop: 6, fontSize: 15, color: C.brandDeep, fontWeight: '600' },
  footer: { position: 'absolute', bottom: 48, alignItems: 'center', gap: 10 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.brandDeep },
  footerText: { fontSize: 12, color: C.brandDeep, fontWeight: '700' },
});
