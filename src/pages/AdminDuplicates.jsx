import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X, Info, Link2 } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useToast } from '../hooks/useToast'
import { CATEGORY_MAP } from '../config/constants'
import { fmtDate } from '../utils/format'
import { PageHeader, PageLoader, EmptyState, Spinner } from '../components/common/Ui'
import { PriorityBadge, StatusBadge } from '../components/common/Badges'

function Mini({ r }) {
  return (
    <Link to={`/reports/${r.id}`} className="block rounded-xl border border-navy-100 p-3.5 transition hover:border-brand-500">
      <p className="font-mono text-xs text-slate-500">{r.id} · {fmtDate(r.createdAt)}</p>
      <p className="mt-1 font-semibold leading-snug">{r.title}</p>
      <p className="mt-1 line-clamp-2 text-xs text-slate-600">{r.description}</p>
      <p className="mt-1 text-xs text-slate-500">{CATEGORY_MAP[r.category]?.label} · {r.address}</p>
      <div className="mt-2 flex gap-1.5"><PriorityBadge priority={r.effectivePriority} overridden={r.isOverridden} /><StatusBadge status={r.status} /></div>
    </Link>
  )
}

export default function AdminDuplicates() {
  const { suggestions, groups, reports, confirmDuplicate, rejectDuplicate, loading } = useData()
  const toast = useToast()
  const [busy, setBusy] = useState('')
  if (loading) return <PageLoader />

  const act = async (key, fn, msg) => {
    setBusy(key)
    try { await fn(); toast.success(msg) } catch (e) { toast.error(e.message) } finally { setBusy('') }
  }
  const byId = Object.fromEntries(reports.map((r) => [r.id, r]))

  return (
    <>
      <PageHeader title="Duplicate review" subtitle="Possible duplicate reports, suggested for your decision. Nothing is merged or deleted automatically." />
      <div className="mb-6 flex gap-3 rounded-2xl border border-navy-100 bg-white p-4 text-sm text-slate-600 shadow-card">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
        <p>Suggestions use <strong>simple rules, not AI</strong>: same or related category, within 200 m, and overlapping description keywords. Confirming links the reports into one issue group, which raises the issue’s report-frequency score.</p>
      </div>

      <h2 className="mb-3 text-lg font-bold">Awaiting review ({suggestions.length})</h2>
      {suggestions.length === 0 ? <EmptyState title="No duplicate suggestions" text="New reports are checked against open issues nearby as they arrive." /> : (
        <div className="space-y-4">
          {suggestions.map((s) => (
            <article key={s.key} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold">Match confidence <span className="ml-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-brand-700">{s.confidence}%</span></p>
                <ul className="flex flex-wrap gap-1.5 text-xs">{s.reasons.map((r) => <li key={r} className="rounded-full bg-navy-50 px-2.5 py-1 font-medium text-slate-600">{r}</li>)}</ul>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2"><Mini r={s.a} /><Mini r={s.b} /></div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-brand btn-sm" disabled={busy === s.key} onClick={() => act(s.key, () => confirmDuplicate(s.a, s.b), 'Reports linked as one issue')}>{busy === s.key ? <Spinner className="h-3.5 w-3.5" /> : <Check className="h-4 w-4" />} Confirm duplicate</button>
                <button className="btn-ghost btn-sm" disabled={busy === s.key} onClick={() => act(s.key, () => rejectDuplicate(s.key), 'Marked as not a duplicate')}><X className="h-4 w-4" /> Not a duplicate</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <h2 className="mb-3 mt-10 text-lg font-bold">Confirmed issue groups ({groups.length})</h2>
      {groups.length === 0 ? <p className="text-sm text-slate-500">No groups confirmed yet.</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <article key={g.groupId} className="card p-4">
              <p className="flex items-center gap-2 font-mono text-xs font-bold text-slate-500"><Link2 className="h-3.5 w-3.5" /> {g.groupId} · {g.reportIds.length} reports</p>
              <ul className="mt-2 space-y-1.5 text-sm">{g.reportIds.map((id) => byId[id] && <li key={id}><Link to={`/reports/${id}`} className="font-semibold text-brand-600 hover:underline">{byId[id].title}</Link> <span className="text-xs text-slate-400">{id}</span></li>)}</ul>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
