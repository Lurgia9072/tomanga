# Login con Google (Firebase): configuración

La app ya trae el login con Google. Mientras no exista el archivo `.env`, funciona en **modo demo**
(una cuenta de prueba) para poder ver todo el flujo. Para activar el login real:

## ⚠️ Antes que nada: la clave de la cuenta de servicio

El JSON de tipo `service_account` (con `private_key`) es una **llave de administrador**: da control
total sobre Firebase. **Nunca** va dentro de la app ni en el repositorio, porque cualquiera puede
extraerla del instalador. Si alguna vez la compartiste (por chat, correo o un repositorio), elimínala y
crea otra solo para tu servidor:

Google Cloud Console → IAM y administración → Cuentas de servicio → `firebase-adminsdk-…` →
pestaña **Claves** → borra la clave expuesta.

La app móvil solo necesita la **configuración pública** que se describe abajo.

## 1. Activar Google como método de acceso

Firebase Console → proyecto `tencii-38372` → **Authentication** → **Sign-in method** → **Google** →
Habilitar → guarda. En esa misma pantalla, en "Configuración del SDK web", copia el
**ID de cliente web** (termina en `.apps.googleusercontent.com`).

## 2. Registrar las apps

En **Configuración del proyecto → Tus apps**:

| App | Dato a registrar | Qué descargar / copiar |
|---|---|---|
| Web | cualquier nombre | el objeto `firebaseConfig` (apiKey, appId, …) |
| Android | paquete `pe.tomanga.app` + huella **SHA-1** | `google-services.json` |
| iOS | bundle `pe.tomanga.app` | `GoogleService-Info.plist` (de ahí `CLIENT_ID` y `REVERSED_CLIENT_ID`) |

La SHA-1 de Android se obtiene con `npx eas-cli@latest credentials` (elige Android). Agrega también
la SHA-1 de la firma de Google Play cuando publiques.

## 3. Crear el archivo `.env`

Copia `.env.example` como `.env` (en Windows: `copy .env.example .env`) y completa los valores.
Para empezar en Android y web bastan: `API_KEY`, `MESSAGING_SENDER_ID`, `APP_ID` (de la app web) y
`GOOGLE_WEB_CLIENT_ID`. Los de iOS pueden quedar vacíos. Tras cambiar `.env`, reinicia `npx expo start`. `.env`, `google-services.json` y
`GoogleService-Info.plist` están en `.gitignore`: no se suben al repositorio.

## 4. Compilar un development build

El selector de cuentas de Google usa código nativo, así que **no funciona en Expo Go**:

```bash
npx eas-cli@latest build --profile development --platform android
```

Para las compilaciones en la nube de EAS, carga las mismas variables con `npx eas-cli@latest env:create`
(los archivos `google-services.json` y `GoogleService-Info.plist` se suben como variables de tipo archivo).

En la web (`npx expo start --web`) el login abre la ventana emergente de Google y no necesita build.

## Cómo funciona en el código

- `src/lib/firebase.ts`: configuración pública y detección del modo demo.
- `src/lib/firebaseAuth.native.ts`: selector nativo de Google → `signInWithCredential` de Firebase,
  sesión guardada en el teléfono (no se cierra al reiniciar la app).
- `src/lib/firebaseAuth.ts`: versión web con `signInWithPopup`.
- `src/lib/auth.tsx`: estado de sesión para toda la app (`useAuth()`), modo invitado y modo demo.
- `src/app/login.tsx`: pantalla de registro / inicio de sesión.
- `src/app/_layout.tsx`: al abrir sin sesión, lo primero es el login; se puede "Explorar sin cuenta",
  pero para pagar o abrir una tienda se pide entrar.

## Siguiente paso recomendado

Guardar el perfil del usuario y de la tienda en **Firestore** (`users/{uid}`, `stores/{uid}`) con reglas
que solo permitan a cada usuario editar lo suyo. Hoy esos datos se guardan en el teléfono.
