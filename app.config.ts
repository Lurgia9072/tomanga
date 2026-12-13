import type { ConfigContext, ExpoConfig } from 'expo/config';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { existsSync } = require('fs') as { existsSync: (p: string) => boolean };

// Los valores de Firebase y Google se leen de variables de entorno (archivo .env, ver .env.example).
// Nunca pongas aquí la clave privada de la cuenta de servicio: esa solo va en un servidor.
// Solo se usan si el archivo existe de verdad (si no, Expo falla al leer la configuración).
const fileIfExists = (path?: string) => (path && existsSync(path) ? path : undefined);

const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Tomanga',
  slug: 'tomanga',
  version: '1.0.0',
  scheme: 'tomanga',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'pe.tomanga.app',
    googleServicesFile: fileIfExists(process.env.GOOGLE_SERVICES_PLIST),
  },
  android: {
    package: 'pe.tomanga.app',
    adaptiveIcon: {
      backgroundColor: '#B9D175',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    googleServicesFile: fileIfExists(process.env.GOOGLE_SERVICES_JSON),
    predictiveBackGestureEnabled: false,
  },
  web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    // Búsqueda por foto (cámara y galería).
    ['expo-image-picker', {
      photosPermission: 'Tomanga usa tus fotos para buscar productos parecidos.',
      cameraPermission: 'Tomanga usa la cámara para buscar productos con una foto.',
      microphonePermission: false,
    }],
    // Avisos (ofertas, regalos, pedidos). Ícono blanco y color de marca en Android.
    // Ubicación: tiendas cercanas y fecha de entrega.
    ['expo-location', { locationWhenInUsePermission: 'Tomanga usa tu ubicación para mostrarte tiendas cercanas y cuándo llega tu pedido.' }],
    ['expo-notifications', { color: '#B9D175', defaultChannel: 'ofertas' }],
    // Mapa para ubicar tiendas. Android usa Google Maps: crea una API key (Maps SDK for Android) y ponla en GOOGLE_MAPS_ANDROID_KEY.
    ['react-native-maps', { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_KEY ?? '' }],
    ['expo-splash-screen', { backgroundColor: '#B9D175', image: './assets/splash-icon.png', imageWidth: 180 }],
    // Login nativo con Google (necesita un development build, no funciona en Expo Go).
    ...(iosUrlScheme ? [['@react-native-google-signin/google-signin', { iosUrlScheme }] as [string, object]] : ['@react-native-google-signin/google-signin']),
  ],
  experiments: { typedRoutes: false },
});
