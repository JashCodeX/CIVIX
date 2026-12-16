import { RELATED_CATEGORIES } from '../config/constants'
import { haversineMeters, isValidCoord } from './geo'

const STOP = new Set('the a an and or of to in on at is are was were it this that with for near from by be has have had very there my our road street opposite beside side area'.split(' '))
const MAX_DISTANCE_M = 200

function tokens(text = '') {
  return new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)))
}
export function textSimilarity(a, b) {
  const A = tokens(a), B = tokens(b)
  if (!A.size || !B.size) return 0
  let inter = 0
  A.forEach((w) => B.has(w) && inter++)
  return inter / (A.size + B.size - inter) // Jaccard
}
function categorySimilarity(a, b) {
  if (a === b) return 1
  return RELATED_CATEGORIES.some((g) => g.includes(a) && g.includes(b)) ? 0.6 : 0
}

/**
 * Rule-based duplicate suggestions (NOT AI): category + proximity + description overlap.
 * Returns pairs sorted by confidence. Nothing is merged automatically.
 */
export function findDuplicateSuggestions(reports, rejectedKeys = new Set()) {
  const open = reports.filter((r) => r.status !== 'resolved' && isValidCoord(r.latitude, r.longitude))
  const out = []
  for (let i = 0; i < open.length; i++) {
    for (let j = i + 1; j < open.length; j++) {
      const a = open[i], b = open[j]
      if (a.duplicateGroupId && a.duplicateGroupId === b.duplicateGroupId) continue
      const key = pairKey(a.id, b.id)
      if (rejectedKeys.has(key)) continue
      const cat = categorySimilarity(a.category, b.category)
      if (!cat) continue
      const dist = haversineMeters(+a.latitude, +a.longitude, +b.latitude, +b.longitude)
      if (dist > MAX_DISTANCE_M) continue
      const prox = 1 - dist / MAX_DISTANCE_M
      const text = textSimilarity(`${a.title} ${a.description}`, `${b.title} ${b.description}`)
      const confidence = Math.round((0.4 * cat + 0.35 * prox + 0.25 * Math.min(1, text * 2.5)) * 100)
      if (confidence < 50) continue
      out.push({
        key, a, b, confidence, distance: Math.round(dist),
        reasons: [
          cat === 1 ? 'Same category' : 'Related categories',
          `${Math.round(dist)} m apart`,
          text > 0.12 ? `Descriptions overlap (${Math.round(text * 100)}% shared keywords)` : 'Limited description overlap',
        ],
      })
    }
  }
  return out.sort((x, y) => y.confidence - x.confidence)
}

export const pairKey = (x, y) => [x, y].sort().join('__')
