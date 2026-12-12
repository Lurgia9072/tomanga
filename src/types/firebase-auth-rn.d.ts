// La función existe en el build React Native de @firebase/auth, pero sus tipos públicos no la declaran.
import type { Persistence } from 'firebase/auth';

declare module '@firebase/auth' {
  export function getReactNativePersistence(storage: {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
