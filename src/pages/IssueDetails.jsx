import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Calendar, Link2, Flag, RefreshCw } from 'lucide-react'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { useData } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { useHistory } from '../hooks/useHistory'
import { useToast } from '../hooks/useToast'
import { CATEGORY_MAP, STATUSES, PRIORITIES, SEVERITY_MAP, SAFETY_MAP } from '../config/constants'
import { fmtDate, fmtDateTime } from '../utils/format'
import { isValidCoord } from '../utils/geo'
import { PriorityBadge, StatusBadge, SampleBadge } from '../components/common/Badges'
import ProgressTracker from '../components/common/ProgressTracker'
import PriorityPanel from '../components/reports/PriorityPanel'
import { PageLoader, EmptyState, Spinner } from '../components/common/Ui'
import { pinIcon } from '../components/maps/pin'
import { PRIORITY_MAP } from '../config/constants'

function AdminControls({ report }) {
  const { updateStatus, setPriorityOverride } = useData()
  const toast = useToast()
  const [status, setStatus] = useState(report.status)
  const [note, setNote] = useState('')
  const [prio, setPrio] = useState(report.priorityOverride || '')
  const [pNote, setPNote] = useState('')
  const [busy, setBusy] = useState('')

  const saveStatus = async () => {
    setBusy('s')
    try { await updateStatus(report, status, note); setNote(''); toast.success('Status updated') } catch (e) { toast.error(e.message) } finally { setBusy('') }
  }
  const savePrio = async (value) => {
    setBusy('p')
    try { await setPriorityOverride(report, value, pNote); setPNote(''); setPrio(value || ''); toast.success(value ? 'Priority override saved' : 'Override removed') } catch (e) { toast.error(e.message) } finally { setBusy('') }
  }
  return (
    <section className="card border-navy-900/15 p-5 ring-1 ring-navy-900/5">
      <h2 className="flex items-center gap-2 text-lg font-bold"><Flag className="h-4 w-4 text-brand-500" /> Administrator actions</h2>
      <div className="mt-4 space-y-2">
        <label className="label" htmlFor="st">Update status</label>
        <select id="st" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
        <input className="input" placeholder="Note for the citizen (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} aria-label="Status note" />
        <button className="btn-primary w-full" disabled={busy === 's' || status === report.status} onClick={saveStatus}>{busy === 's' ? <Spinner className="h-4 w-4" /> : 'Save status'}</button>
      </div>
      <hr className="my-5 border-navy-100" />
      <div className="space-y-2">
        <label className="label" htmlFor="pr">Override priority</label>
        <p className="hint !mt-0">Automated suggestion: <strong>{PRIORITY_MAP[report.calculatedPriority].label}</strong>. Your decision is stored separately.</p>
        <select id="pr" className="input" value={prio} onChange={(e) => setPrio(e.target.value)}>
          <option value="">Use calculated priority</option>{PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <input className="input" placeholder="Reason (optional)" value={pNote} onChange={(e) => setPNote(e.target.value)} maxLength={200} aria-label="Override reason" />
        <div className="flex gap-2">
          <button className="btn-brand flex-1" disabled={busy === 'p' || prio === (report.priorityOverride || '')} onClick={() => savePrio(prio || null)}>{busy === 'p' ? <Spinner className="h-4 w-4" /> : 'Save priority'}</button>
          {report.priorityOverride && <button className="btn-ghost" disabled={busy === 'p'} onClick={() => savePrio(null)} title="Remove override"><RefreshCw className="h-4 w-4" /></button>}
        </div>
      </div>
    </section>
  )
}

export default function IssueDetails() {
  const { id } = useParams()
  const { reports, loading } = useData()
  const { isAdmin } = useAuth()
  const history = useHistory(id)
  if (loading) return <PageLoader />
  const r = reports.find((x) => x.id === id)
  if (!r) return <EmptyState title="Report not found" text="It may not exist, or you may not have access to it." action={<Link to={isAdmin ? '/admin' : '/my-reports'} className="btn-primary">Go back</Link>} />

  const cat = CATEGORY_MAP[r.category]
  const hasCoords = isValidCoord(r.latitude, r.longitude)
  return (
    <>
      <Link to={isAdmin ? '/admin' : '/my-reports'} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"><ArrowLeft className="h-4 w-4" /> Back</Link>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs text-slate-500">{r.id}</span>{r.isDemo && <SampleBadge />}</div>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{r.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2"><PriorityBadge priority={r.effectivePriority} overridden={r.isOverridden} /><StatusBadge status={r.status} /><span className="badge bg-navy-50 text-navy-700">{cat?.label}</span></div>
            <div className="mt-6 rounded-2xl bg-navy-50/60 p-4 sm:p-5"><ProgressTracker status={r.status} /></div>
            <p className="mt-6 whitespace-pre-wrap text-slate-700">{r.description}</p>
            {r.additionalInfo && <p className="mt-3 text-sm text-slate-500"><strong className="text-navy-800">Additional info:</strong> {r.additionalInfo}</p>}
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2"><Calendar className="mt-0.5 h-4 w-4 text-slate-400" /><div><dt className="text-xs font-semibold text-slate-500">Submitted</dt><dd>{fmtDate(r.createdAt)}</dd></div></div>
              <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-slate-400" /><div><dt className="text-xs font-semibold text-slate-500">Location</dt><dd>{r.address || 'Not provided'}{hasCoords && <span className="block font-mono text-xs text-slate-500">{(+r.latitude).toFixed(5)}, {(+r.longitude).toFixed(5)}</span>}</dd></div></div>
              <div><dt className="text-xs font-semibold text-slate-500">Reported severity</dt><dd>{SEVERITY_MAP[r.severity]?.label}</dd></div>
              <div><dt className="text-xs font-semibold text-slate-500">Safety impact</dt><dd>{SAFETY_MAP[r.safetyImpact]?.label}</dd></div>
              {isAdmin && <div><dt className="text-xs font-semibold text-slate-500">Reported by</dt><dd>{r.userName || r.userId}</dd></div>}
              {r.reportCount > 1 && <div className="flex items-start gap-2"><Link2 className="mt-0.5 h-4 w-4 text-slate-400" /><div><dt className="text-xs font-semibold text-slate-500">Linked reports</dt><dd>{r.reportCount} reports of this issue ({r.duplicateGroupId})</dd></div></div>}
            </dl>
          </section>

          {r.imageUrl && (
            <section className="card overflow-hidden"><img src={r.imageUrl} alt={`Photograph for ${r.title}`} className="max-h-[28rem] w-full object-cover" /></section>
          )}

          {hasCoords && (
            <section className="card overflow-hidden p-2">
              <MapContainer center={[+r.latitude, +r.longitude]} zoom={16} style={{ height: 240 }} scrollWheelZoom={false}>
                <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[+r.latitude, +r.longitude]} icon={pinIcon(PRIORITY_MAP[r.effectivePriority].color, { active: true })} />
              </MapContainer>
            </section>
          )}

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold">Status history</h2>
            <ol className="mt-4 space-y-5 border-l-2 border-navy-100 pl-5">
              {history.length === 0 && <li className="text-sm text-slate-500">No history yet.</li>}
              {[...history].reverse().map((h) => (
                <li key={h.id} className="relative">
                  <span className={`absolute -left-[1.72rem] top-1 h-3 w-3 rounded-full border-2 border-white ${h.type === 'priority' ? 'bg-orange-500' : h.type === 'duplicate' ? 'bg-blue-500' : 'bg-brand-500'}`} />
                  <p className="text-sm font-semibold">{h.type === 'priority' ? 'Priority decision' : h.type === 'duplicate' ? 'Duplicate review' : `Status: ${STATUSES.find((s) => s.id === h.status)?.label}`}</p>
                  <p className="text-sm text-slate-600">{h.note}</p>
                  <p className="text-xs text-slate-400">{fmtDateTime(h.timestamp)} · {h.changedByName || 'System'}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          {isAdmin && <AdminControls key={r.id + r.status + (r.priorityOverride || '')} report={r} />}
          <PriorityPanel report={r} />
        </div>
      </div>
    </>
  )
}
