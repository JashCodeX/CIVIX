import { DEMO_ACCOUNTS } from './seed'

const USERS = 'civix_demo_users_v1'
const SESSION = 'civix_demo_session_v1'
const EVT = 'civix:demo-auth'

async function hash(salt, pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const publicUser = (u) => ({ uid: u.uid, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })

async function loadUsers() {
  let users = null
  try { users = JSON.parse(localStorage.getItem(USERS)) } catch { /* ignore */ }
  if (users?.length) return users
  users = []
  for (const a of Object.values(DEMO_ACCOUNTS)) {
    const salt = Math.random().toString(36).slice(2)
    users.push({ uid: a.uid, name: a.name, email: a.email, role: a.role, salt, hash: await hash(salt, a.password), createdAt: Date.now() })
  }
  localStorage.setItem(USERS, JSON.stringify(users))
  return users
}

export const demoAuth = {
  async init(cb) {
    await loadUsers()
    const emit = async () => {
      const uid = localStorage.getItem(SESSION)
      const u = uid ? (await loadUsers()).find((x) => x.uid === uid) : null
      cb(u ? publicUser(u) : null)
    }
    window.addEventListener(EVT, emit)
    emit()
    return () => window.removeEventListener(EVT, emit)
  },
  async login(email, password) {
    const users = await loadUsers()
    const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
    if (!u || (await hash(u.salt, password)) !== u.hash) throw new Error('Incorrect email or password')
    localStorage.setItem(SESSION, u.uid)
    window.dispatchEvent(new Event(EVT))
    return publicUser(u)
  },
  async register(name, email, password) {
    const users = await loadUsers()
    if (users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) throw new Error('An account with this email already exists')
    const salt = Math.random().toString(36).slice(2)
    // Role is ALWAYS citizen — never taken from the form
    const u = { uid: 'demo-' + crypto.randomUUID().slice(0, 8), name: name.trim(), email: email.trim(), role: 'citizen', salt, hash: await hash(salt, password), createdAt: Date.now() }
    localStorage.setItem(USERS, JSON.stringify([...users, u]))
    localStorage.setItem(SESSION, u.uid)
    window.dispatchEvent(new Event(EVT))
    return publicUser(u)
  },
  async logout() {
    localStorage.removeItem(SESSION)
    window.dispatchEvent(new Event(EVT))
  },
  async updateName(uid, name) {
    const users = await loadUsers()
    localStorage.setItem(USERS, JSON.stringify(users.map((u) => (u.uid === uid ? { ...u, name: name.trim() } : u))))
    window.dispatchEvent(new Event(EVT))
  },
}
