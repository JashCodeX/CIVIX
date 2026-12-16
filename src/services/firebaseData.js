import {
  collection, doc, onSnapshot, query, where, writeBatch, Timestamp, serverTimestamp, setDoc,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../config/firebase'
import { toMillis, makeReportId } from '../utils/format'
import { withPriority } from '../utils/priority'
import { PRIORITY_MAP, STATUS_MAP } from '../config/constants'

const TS_FIELDS = ['createdAt', 'updatedAt', 'resolvedAt', 'timestamp']
const PUBLIC_FIELDS = ['title', 'category', 'severity', 'safetyImpact', 'latitude', 'longitude', 'address', 'status', 'priorityOverride', 'reportCount', 'createdAt', 'updatedAt', 'resolvedAt']

function norm(snap) {
  const d = snap.data({ serverTimestamps: 'estimate' })
  TS_FIELDS.forEach((k) => { if (k in d) d[k] = toMillis(d[k]) })
  return { id: snap.id, ...d }
}
function listen(q, cb, map = norm) {
  return onSnapshot(q, (s) => cb(s.docs.map(map)), (err) => { console.error('Firestore listener error:', err.code); cb([]) })
}
function assertAdmin(user) {
  if (user?.role !== 'admin') throw new Error('Only administrators can perform this action')
}
const pubFrom = (r) => Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, r[k] ?? null]))
const uid8 = () => Math.random().toString(36).slice(2, 10)

export const firebaseData = {
  mode: 'firebase',

  subscribePublicIssues: (cb) => listen(collection(db, 'publicIssues'), cb),
  subscribeReports: (user, cb) =>
    listen(user.role === 'admin' ? collection(db, 'reports') : query(collection(db, 'reports'), where('userId', '==', user.uid)), cb),
  subscribeHistory(reportId, user, cb) {
    const base = [where('reportId', '==', reportId)]
    if (user.role !== 'admin') base.push(where('ownerId', '==', user.uid))
    return listen(query(collection(db, 'statusHistory'), ...base), cb)
  },
  subscribeGroups(user, cb) {
    if (user?.role !== 'admin') { cb([]); return () => {} }
    return listen(collection(db, 'duplicateGroups'), cb, (s) => ({ ...s.data(), groupId: s.id, createdAt: toMillis(s.data().createdAt) }))
  },
  subscribeRejections(user, cb) {
    if (user?.role !== 'admin') { cb([]); return () => {} }
    return listen(collection(db, 'duplicateRejections'), cb, (s) => s.id)
  },

  async createReport({ data, imageFile, user }) {
    const id = makeReportId()
    let imageUrl = null
    if (imageFile) {
      const r = ref(storage, `reports/${user.uid}/${id}`)
      await uploadBytes(r, imageFile, { contentType: imageFile.type })
      imageUrl = await getDownloadURL(r)
    }
    const hasCoords = data.latitude !== '' && data.longitude !== ''
    const now = Date.now()
    const base = {
      userId: user.uid, userName: user.name, reportId: id,
      title: data.title.trim(), description: data.description.trim(), category: data.category,
      severity: data.severity, safetyImpact: data.safetyImpact, additionalInfo: data.additionalInfo.trim(),
      imageUrl, latitude: hasCoords ? +data.latitude : null, longitude: hasCoords ? +data.longitude : null,
      address: data.address.trim(), status: 'pending', priorityOverride: null, reportCount: 1, duplicateGroupId: null,
    }
    const ev = withPriority({ ...base, createdAt: now, updatedAt: now })
    const report = { ...base, priorityScore: ev.priorityScore, calculatedPriority: ev.calculatedPriority }
    const batch = writeBatch(db)
    batch.set(doc(db, 'reports', id), { ...report, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), resolvedAt: null })
    batch.set(doc(db, 'publicIssues', id), { ...pubFrom({ ...base, createdAt: null, updatedAt: null, resolvedAt: null }), createdAt: serverTimestamp(), updatedAt: serverTimestamp(), resolvedAt: null, priorityScore: ev.priorityScore, calculatedPriority: ev.calculatedPriority })
    batch.set(doc(collection(db, 'statusHistory')), { reportId: id, ownerId: user.uid, status: 'pending', type: 'status', changedBy: user.uid, changedByName: user.name, timestamp: serverTimestamp(), note: 'Report submitted' })
    await batch.commit()
    return { id, ...report, createdAt: now, updatedAt: now, resolvedAt: null }
  },

  async updateStatus(report, status, note, user) {
    assertAdmin(user)
    if (!STATUS_MAP[status]) throw new Error('Unknown status')
    const next = { ...report, status, updatedAt: Date.now(), resolvedAt: status === 'resolved' ? Date.now() : null }
    const ev = withPriority(next)
    const patch = { status, updatedAt: serverTimestamp(), resolvedAt: status === 'resolved' ? serverTimestamp() : null }
    const batch = writeBatch(db)
    batch.update(doc(db, 'reports', report.id), { ...patch, priorityScore: ev.priorityScore, calculatedPriority: ev.calculatedPriority })
    batch.update(doc(db, 'publicIssues', report.id), patch)
    batch.set(doc(collection(db, 'statusHistory')), { reportId: report.id, ownerId: report.userId, status, type: 'status', changedBy: user.uid, changedByName: user.name, timestamp: serverTimestamp(), note: note?.trim() || `Status changed to ${STATUS_MAP[status].label}` })
    await batch.commit()
  },

  async setPriorityOverride(report, priority, calculated, note, user) {
    assertAdmin(user)
    if (priority && !PRIORITY_MAP[priority]) throw new Error('Unknown priority')
    const batch = writeBatch(db)
    batch.update(doc(db, 'reports', report.id), { priorityOverride: priority || null, updatedAt: serverTimestamp() })
    batch.update(doc(db, 'publicIssues', report.id), { priorityOverride: priority || null, updatedAt: serverTimestamp() })
    batch.set(doc(collection(db, 'statusHistory')), { reportId: report.id, ownerId: report.userId, status: report.status, type: 'priority', changedBy: user.uid, changedByName: user.name, timestamp: serverTimestamp(), note: priority ? `Administrator set priority to ${PRIORITY_MAP[priority].label} (calculated: ${PRIORITY_MAP[calculated].label})${note ? ' — ' + note.trim() : ''}` : 'Administrator removed the manual override; calculated priority applies' })
    await batch.commit()
  },

  async confirmDuplicate(a, b, user, allReports = [], groups = []) {
    assertAdmin(user)
    const involved = new Set([a.duplicateGroupId, b.duplicateGroupId].filter(Boolean))
    const groupId = [...involved][0] || 'GRP-' + uid8().toUpperCase()
    const ids = new Set([a.id, b.id])
    groups.filter((g) => involved.has(g.groupId)).forEach((g) => g.reportIds.forEach((i) => ids.add(i)))
    const batch = writeBatch(db)
    involved.forEach((gid) => { if (gid !== groupId) batch.delete(doc(db, 'duplicateGroups', gid)) })
    batch.set(doc(db, 'duplicateGroups', groupId), { reportIds: [...ids], confirmedBy: user.uid, createdAt: Timestamp.now() })
    ids.forEach((id) => {
      const r = allReports.find((x) => x.id === id)
      if (!r) return
      const ev = withPriority({ ...r, reportCount: ids.size })
      batch.update(doc(db, 'reports', id), { duplicateGroupId: groupId, reportCount: ids.size, priorityScore: ev.priorityScore, calculatedPriority: ev.calculatedPriority, updatedAt: serverTimestamp() })
      batch.update(doc(db, 'publicIssues', id), { reportCount: ids.size, priorityScore: ev.priorityScore, calculatedPriority: ev.calculatedPriority, updatedAt: serverTimestamp() })
      batch.set(doc(collection(db, 'statusHistory')), { reportId: id, ownerId: r.userId, status: r.status, type: 'duplicate', changedBy: user.uid, changedByName: user.name, timestamp: serverTimestamp(), note: `Linked with ${ids.size - 1} other report(s) of the same issue (${groupId})` })
    })
    await batch.commit()
  },

  async rejectDuplicate(key, user) {
    assertAdmin(user)
    await setDoc(doc(db, 'duplicateRejections', key), { rejectedBy: user.uid, at: serverTimestamp() })
  },

  async resetDemoData() { /* not applicable in Firebase mode */ },
}
