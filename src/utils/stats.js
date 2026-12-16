import { CATEGORIES, PRIORITIES, STATUSES } from '../config/constants'
import { pct } from './format'

const DAY = 86400000

export function summarize(items) {
  const total = items.length
  const by = (s) => items.filter((i) => i.status === s).length
  const resolved = by('resolved')
  const open = items.filter((i) => i.status !== 'resolved')
  return {
    total, pending: by('pending'), underReview: by('under_review'), inProgress: by('in_progress'), resolved,
    critical: open.filter((i) => i.effectivePriority === 'critical').length,
    resolutionRate: pct(resolved, total),
  }
}
export const byCategory = (items) => CATEGORIES.map((c) => ({ name: c.label, value: items.filter((i) => i.category === c.id).length })).filter((d) => d.value > 0)
export const byPriority = (items) => PRIORITIES.map((p) => ({ id: p.id, name: p.label, color: p.color, value: items.filter((i) => i.effectivePriority === p.id).length }))
export const byStatus = (items) => STATUSES.map((s) => ({ id: s.id, name: s.label, value: items.filter((i) => i.status === s.id).length }))

/** Weekly buckets (8 weeks): reports created vs resolved */
export function overTime(items, weeks = 8) {
  const now = Date.now()
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const end = now - (weeks - 1 - i) * 7 * DAY
    return { start: end - 7 * DAY, end, name: new Date(end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), reported: 0, resolved: 0 }
  })
  items.forEach((it) => {
    const b = buckets.find((x) => it.createdAt > x.start && it.createdAt <= x.end)
    if (b) b.reported++
    if (it.status === 'resolved' && it.resolvedAt) {
      const r = buckets.find((x) => it.resolvedAt > x.start && it.resolvedAt <= x.end)
      if (r) r.resolved++
    }
  })
  return buckets
}

/** Average resolution time in days — only when at least 3 resolved issues have valid timestamps */
export function avgResolutionDays(items) {
  const done = items.filter((i) => i.status === 'resolved' && i.resolvedAt && i.createdAt && i.resolvedAt > i.createdAt)
  if (done.length < 3) return null
  const avg = done.reduce((s, i) => s + (i.resolvedAt - i.createdAt), 0) / done.length / DAY
  return { days: +avg.toFixed(1), n: done.length }
}
