import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FilePlus2, Search } from 'lucide-react'
import { useData } from '../hooks/useData'
import { STATUSES, CATEGORY_MAP } from '../config/constants'
import { fmtDate } from '../utils/format'
import { PageHeader, EmptyState, PageLoader } from '../components/common/Ui'
import { PriorityBadge, StatusBadge, SampleBadge } from '../components/common/Badges'

export default function MyReports() {
  const { reports, loading } = useData()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const counts = useMemo(() => Object.fromEntries([['all', reports.length], ...STATUSES.map((s) => [s.id, reports.filter((r) => r.status === s.id).length])]), [reports])
  const shown = useMemo(() => reports.filter((r) => (filter === 'all' || r.status === filter) && (!q || `${r.id} ${r.title}`.toLowerCase().includes(q.toLowerCase()))), [reports, filter, q])
  if (loading) return <PageLoader />

  return (
    <>
      <PageHeader title="My reports" subtitle="Every issue you have reported, with its current priority and status." actions={<Link to="/report" className="btn-brand"><FilePlus2 className="h-4 w-4" /> New report</Link>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {[{ id: 'all', label: 'All' }, ...STATUSES].map((t) => (
            <button key={t.id} role="tab" aria-selected={filter === t.id} onClick={() => setFilter(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${filter === t.id ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 ring-1 ring-navy-100 hover:bg-navy-50'}`}>
              {t.label} <span className="ml-1 opacity-70">{counts[t.id]}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search by ID or title" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search reports" /></div>
      </div>

      {shown.length === 0 ? (
        <EmptyState title={reports.length ? 'No reports match' : 'You have not reported anything yet'} text={reports.length ? 'Try another filter or search.' : 'Your submitted reports will appear here.'} action={!reports.length && <Link to="/report" className="btn-brand">Report an issue</Link>} />
      ) : (
        <>
          <div className="card hidden overflow-hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-navy-50 text-xs font-bold uppercase tracking-wide text-slate-500"><tr>{['Report ID', 'Issue', 'Category', 'Submitted', 'Priority', 'Status', ''].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-navy-100/60">
                {shown.map((r) => (
                  <tr key={r.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
                    <td className="max-w-[16rem] truncate px-4 py-3 font-semibold">{r.title} {r.isDemo && <SampleBadge />}</td>
                    <td className="px-4 py-3 text-slate-600">{CATEGORY_MAP[r.category]?.label}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(r.createdAt)}</td>
                    <td className="px-4 py-3"><PriorityBadge priority={r.effectivePriority} overridden={r.isOverridden} /></td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-4 py-3 text-right"><Link to={`/reports/${r.id}`} className="btn-ghost btn-sm">View details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">
            {shown.map((r) => (
              <Link key={r.id} to={`/reports/${r.id}`} className="card block p-4">
                <p className="font-mono text-xs text-slate-500">{r.id} · {fmtDate(r.createdAt)}</p>
                <p className="mt-1 font-semibold">{r.title}</p>
                <p className="text-xs text-slate-500">{CATEGORY_MAP[r.category]?.label}</p>
                <div className="mt-3 flex flex-wrap gap-2"><PriorityBadge priority={r.effectivePriority} overridden={r.isOverridden} /><StatusBadge status={r.status} /></div>
                <span className="mt-3 inline-block text-sm font-bold text-brand-600">View details →</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
