import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from 'firebase/auth'
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../config/firebase'
import { toMillis } from '../utils/format'

const FRIENDLY = {
  'auth/invalid-credential': 'Incorrect email or password',
  'auth/wrong-password': 'Incorrect email or password',
  'auth/user-not-found': 'Incorrect email or password',
  'auth/email-already-in-use': 'An account with this email already exists',
  'auth/weak-password': 'Password is too weak',
  'auth/too-many-requests': 'Too many attempts. Please wait and try again',
  'auth/network-request-failed': 'Network error. Check your connection',
}
const wrap = (e) => new Error(FRIENDLY[e.code] || 'Something went wrong. Please try again')

async function loadProfile(fbUser) {
  const snap = await getDoc(doc(db, 'users', fbUser.uid))
  const d = snap.exists() ? snap.data() : {}
  // Role comes ONLY from the trusted Firestore user document (admins are assigned in the Firebase console)
  return { uid: fbUser.uid, name: d.name || fbUser.displayName || 'Citizen', email: fbUser.email, role: d.role === 'admin' ? 'admin' : 'citizen', createdAt: toMillis(d.createdAt) }
}

export const firebaseAuth = {
  async init(cb) {
    return onAuthStateChanged(auth, async (u) => {
      if (!u) return cb(null)
      try { cb(await loadProfile(u)) } catch { cb({ uid: u.uid, name: u.displayName || 'Citizen', email: u.email, role: 'citizen' }) }
    })
  },
  async login(email, password) {
    try { const c = await signInWithEmailAndPassword(auth, email.trim(), password); return await loadProfile(c.user) } catch (e) { throw wrap(e) }
  },
  async register(name, email, password) {
    try {
      const c = await createUserWithEmailAndPassword(auth, email.trim(), password)
      await updateProfile(c.user, { displayName: name.trim() })
      // role is hard-coded to citizen; Firestore rules also reject any other value
      await setDoc(doc(db, 'users', c.user.uid), { uid: c.user.uid, name: name.trim(), email: email.trim(), role: 'citizen', createdAt: serverTimestamp() })
      return await loadProfile(c.user)
    } catch (e) { throw wrap(e) }
  },
  async logout() { await signOut(auth) },
  async updateName(uid, name) {
    await updateDoc(doc(db, 'users', uid), { name: name.trim() })
    if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: name.trim() })
  },
}
