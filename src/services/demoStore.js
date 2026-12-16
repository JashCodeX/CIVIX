import { buildSeed } from './seed'

const KEY = 'civix_demo_data_v1'
const EVT = 'civix:demo-change'

export function readStore() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* fall through to reseed */ }
  const seed = buildSeed()
  localStorage.setItem(KEY, JSON.stringify(seed))
  return seed
}
export function writeStore(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
  window.dispatchEvent(new Event(EVT))
}
export function resetStore() {
  localStorage.removeItem(KEY)
  const s = readStore()
  window.dispatchEvent(new Event(EVT))
  return s
}
export function onStoreChange(cb) {
  const h = () => cb(readStore())
  window.addEventListener(EVT, h)
  window.addEventListener('storage', h)
  cb(readStore())
  return () => { window.removeEventListener(EVT, h); window.removeEventListener('storage', h) }
}
