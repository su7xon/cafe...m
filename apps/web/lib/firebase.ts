import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported, logEvent, type Analytics } from "firebase/analytics";

// Web Firebase config is not a secret (it ships to every browser), but it can
// be overridden per deployment with NEXT_PUBLIC_FIREBASE_* env vars. The
// defaults below are the cafe-c4627 project config.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyCIFA5gRd6DT3UK6iGvTwcdjhGd4CU6F6U",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "cafe-c4627.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "cafe-c4627",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "cafe-c4627.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "27851824189",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:27851824189:web:6ac22995bbbbb4fba11e54",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? "G-SRYXVVLTWS",
};

let appPromise: Promise<FirebaseApp> | undefined;
let analyticsPromise: Promise<Analytics | null> | undefined;

/** Singleton Firebase app. Safe to call on the server (no window APIs touched). */
export function getFirebaseApp(): Promise<FirebaseApp> {
  appPromise ??= Promise.resolve().then(() => initializeApp(firebaseConfig));
  return appPromise;
}

/**
 * Analytics only exists in a real browser with cookies/storage available, so
 * this always resolves (to null when unsupported) and never throws into the
 * app shell. Call it from a client component's effect, never during render.
 */
export function initAnalytics(): Promise<Analytics | null> {
  analyticsPromise ??= (async () => {
    try {
      if (typeof window === "undefined") return null;
      if (!(await isSupported())) return null;
      return getAnalytics(await getFirebaseApp());
    } catch {
      return null;
    }
  })();
  return analyticsPromise;
}

/** Fire-and-forget analytics event; silently no-ops when Analytics is unavailable. */
export async function logAnalyticsEvent(name: string, params?: Record<string, unknown>): Promise<void> {
  const analytics = await initAnalytics();
  if (analytics) logEvent(analytics, name, params);
}
