import type { ConfigContext, ExpoConfig } from 'expo/config';

// Los valores de Firebase y Google se leen de variables de entorno (archivo .env, ver .env.example).
// Nunca pongas aquí la clave privada de la cuenta de servicio: esa solo va en un servidor.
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
    googleServicesFile: process.env.GOOGLE_SERVICES_PLIST,
  },
  android: {
    package: 'pe.tomanga.app',
    adaptiveIcon: {
      backgroundColor: '#B9D175',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON,
    predictiveBackGestureEnabled: false,
  },
  web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    ['expo-splash-screen', { backgroundColor: '#B9D175', image: './assets/splash-icon.png', imageWidth: 180 }],
    // Login nativo con Google (necesita un development build, no funciona en Expo Go).
    ...(iosUrlScheme ? [['@react-native-google-signin/google-signin', { iosUrlScheme }] as [string, object]] : ['@react-native-google-signin/google-signin']),
  ],
  experiments: { typedRoutes: false },
});
