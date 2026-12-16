import { readStore, writeStore, onStoreChange, resetStore } from './demoStore'
import { withPriority } from '../utils/priority'
import { makeReportId } from '../utils/format'
import { fileToCompressedDataUrl } from '../utils/image'
import { PRIORITY_MAP, STATUS_MAP } from '../config/constants'

const PUBLIC_FIELDS = ['id', 'title', 'category', 'severity', 'safetyImpact', 'latitude', 'longitude', 'address', 'status', 'priorityOverride', 'reportCount', 'createdAt', 'updatedAt', 'resolvedAt', 'isDemo']
const toPublic = (r) => Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, r[k] ?? null]))
const uid8 = () => Math.random().toString(36).slice(2, 10)

function assertAdmin(user) {
  if (user?.role !== 'admin') throw new Error('Only administrators can perform this action')
}
function stamp(r, patch) {
  const next = { ...r, ...patch }
  const ev = withPriority(next)
  return { ...next, priorityScore: ev.priorityScore, calculatedPriority: ev.calculatedPriority }
}

export const demoData = {
  mode: 'demo',

  subscribePublicIssues(cb) {
    return onStoreChange((s) => cb(s.reports.map(toPublic)))
  },
  subscribeReports(user, cb) {
    return onStoreChange((s) => cb(user.role === 'admin' ? s.reports : s.reports.filter((r) => r.userId === user.uid)))
  },
  subscribeHistory(reportId, user, cb) {
    return onStoreChange((s) => {
      const r = s.reports.find((x) => x.id === reportId)
      if (!r || (user.role !== 'admin' && r.userId !== user.uid)) return cb([])
      cb(s.history.filter((h) => h.reportId === reportId))
    })
  },
  subscribeGroups(user, cb) {
    if (user?.role !== 'admin') { cb([]); return () => {} }
    return onStoreChange((s) => cb(s.groups))
  },
  subscribeRejections(user, cb) {
    if (user?.role !== 'admin') { cb([]); return () => {} }
    return onStoreChange((s) => cb(s.rejections.map((x) => x.key)))
  },

  async createReport({ data, imageFile, user }) {
    const s = readStore()
    const now = Date.now()
    let imageUrl = null
    if (imageFile) imageUrl = await fileToCompressedDataUrl(imageFile)
    const id = makeReportId()
    const hasCoords = data.latitude !== '' && data.longitude !== ''
    const report = stamp({
      id, userId: user.uid, userName: user.name,
      title: data.title.trim(), description: data.description.trim(), category: data.category,
      severity: data.severity, safetyImpact: data.safetyImpact, additionalInfo: data.additionalInfo.trim(),
      imageUrl, latitude: hasCoords ? +data.latitude : null, longitude: hasCoords ? +data.longitude : null,
      address: data.address.trim(), status: 'pending', priorityOverride: null, reportCount: 1, duplicateGroupId: null,
      createdAt: now, updatedAt: now, resolvedAt: null, isDemo: false,
    }, {})
    s.reports.unshift(report)
    s.history.push({ id: uid8(), reportId: id, ownerId: user.uid, status: 'pending', type: 'status', changedBy: user.uid, changedByName: user.name, timestamp: now, note: 'Report submitted' })
    writeStore(s)
    return report
  },

  async updateStatus(report, status, note, user) {
    assertAdmin(user)
    if (!STATUS_MAP[status]) throw new Error('Unknown status')
    const s = readStore()
    const now = Date.now()
    s.reports = s.reports.map((r) => (r.id === report.id ? stamp(r, { status, updatedAt: now, resolvedAt: status === 'resolved' ? now : null }) : r))
    s.history.push({ id: uid8(), reportId: report.id, ownerId: report.userId, status, type: 'status', changedBy: user.uid, changedByName: user.name, timestamp: now, note: note?.trim() || `Status changed to ${STATUS_MAP[status].label}` })
    writeStore(s)
  },

  async setPriorityOverride(report, priority, calculated, note, user) {
    assertAdmin(user)
    if (priority && !PRIORITY_MAP[priority]) throw new Error('Unknown priority')
    const s = readStore()
    const now = Date.now()
    s.reports = s.reports.map((r) => (r.id === report.id ? stamp(r, { priorityOverride: priority || null, updatedAt: now }) : r))
    s.history.push({ id: uid8(), reportId: report.id, ownerId: report.userId, status: report.status, type: 'priority', changedBy: user.uid, changedByName: user.name, timestamp: now, note: priority ? `Administrator set priority to ${PRIORITY_MAP[priority].label} (calculated: ${PRIORITY_MAP[calculated].label})${note ? ' — ' + note.trim() : ''}` : 'Administrator removed the manual override; calculated priority applies' })
    writeStore(s)
  },

  async confirmDuplicate(a, b, user) {
    assertAdmin(user)
    const s = readStore()
    const now = Date.now()
    const ra = s.reports.find((r) => r.id === a.id), rb = s.reports.find((r) => r.id === b.id)
    const involved = new Set([ra.duplicateGroupId, rb.duplicateGroupId].filter(Boolean))
    const groupId = [...involved][0] || 'GRP-' + uid8().toUpperCase()
    const ids = new Set([a.id, b.id])
    s.groups.filter((g) => involved.has(g.groupId)).forEach((g) => g.reportIds.forEach((i) => ids.add(i)))
    s.groups = s.groups.filter((g) => !involved.has(g.groupId))
    s.groups.push({ groupId, reportIds: [...ids], confirmedBy: user.uid, createdAt: now })
    s.reports = s.reports.map((r) => (ids.has(r.id) ? stamp(r, { duplicateGroupId: groupId, reportCount: ids.size, updatedAt: now }) : r))
    ids.forEach((id) => {
      const r = s.reports.find((x) => x.id === id)
      s.history.push({ id: uid8(), reportId: id, ownerId: r.userId, status: r.status, type: 'duplicate', changedBy: user.uid, changedByName: user.name, timestamp: now, note: `Linked with ${ids.size - 1} other report(s) of the same issue (${groupId})` })
    })
    writeStore(s)
  },

  async rejectDuplicate(key, user) {
    assertAdmin(user)
    const s = readStore()
    if (!s.rejections.some((x) => x.key === key)) s.rejections.push({ key, rejectedBy: user.uid, at: Date.now() })
    writeStore(s)
  },

  async resetDemoData() { resetStore() },
}
