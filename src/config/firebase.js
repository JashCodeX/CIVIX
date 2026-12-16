import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const hasKeys = !!(cfg.apiKey && cfg.projectId && cfg.appId && cfg.authDomain)
const forceDemo = String(import.meta.env.VITE_FORCE_DEMO).toLowerCase() === 'true'

export const isFirebaseConfigured = hasKeys
export const isDemoMode = !hasKeys || forceDemo

let app = null, auth = null, db = null, storage = null
if (!isDemoMode) {
  app = initializeApp(cfg)
  auth = getAuth(app)
  db = getFirestore(app)
  storage = getStorage(app)
}
export { app, auth, db, storage }
