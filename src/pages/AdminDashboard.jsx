import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Layers, Clock, AlertOctagon, Wrench, CheckCircle2, Percent, Search, Copy, ArrowRight } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useToast } from '../hooks/useToast'
import { CATEGORIES, STATUSES, PRIORITIES, CATEGORY_MAP, PRIORITY_ORDER } from '../config/constants'
import { summarize, byCategory, byPriority, overTime } from '../utils/stats'
import { fmtDate } from '../utils/format'
import { StatCard, PageHeader, PageLoader, EmptyState, DemoNotice } from '../components/common/Ui'
import { PriorityBadge, SampleBadge } from '../components/common/Badges'
import { ReportRow } from '../components/reports/ReportCard'
import { ChartCard, CategoryBar, DonutChart, TrendChart, priorityColor } from '../components/charts/Charts'
import { useAuth } from '../hooks/useAuth'

export default function AdminDashboard() {
  const { reports, suggestions, updateStatus, setPriorityOverride, loading } = useData()
  const { isDemo } = useAuth()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [st, setSt] = useState('')
  const [pri, setPri] = useState('')
  const [sort, setSort] = useState('priority')
  const [busyId, setBusyId] = useState('')

  const s = summarize(reports)
  const table = useMemo(() => {
    const list = reports.filter((r) =>
      (!cat || r.category === cat) && (!st || r.status === st) && (!pri || r.effectivePriority === pri) &&
      (!q || `${r.id} ${r.title} ${r.address || ''} ${r.userName || ''}`.toLowerCase().includes(q.toLowerCase())))
    const sorters = {
      priority: (a, b) => (a.status === 'resolved') - (b.status === 'resolved') || PRIORITY_ORDER[b.effectivePriority] - PRIORITY_ORDER[a.effectivePriority] || b.priorityScore - a.priorityScore,
      newest: (a, b) => b.createdAt - a.createdAt,
      oldest: (a, b) => a.createdAt - b.createdAt,
    }
    return [...list].sort(sorters[sort])
  }, [reports, q, cat, st, pri, sort])
  if (loading) return <PageLoader />

  const act = async (id, fn, ok) => {
    setBusyId(id)
    try { await fn(); toast.success(ok) } catch (e) { toast.error(e.message) } finally { setBusyId('') }
  }

  return (
    <>
      <PageHeader title="Administrator dashboard" subtitle="Review, prioritize and resolve citizen-reported issues." />
      {isDemo && <DemoNotice className="mb-5" />}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Total reports" value={s.total} icon={Layers} tone="navy" />
        <StatCard label="Pending" value={s.pending} icon={Clock} tone="amber" />
        <StatCard label="Critical (open)" value={s.critical} icon={AlertOctagon} tone="red" />
        <StatCard label="In progress" value={s.inProgress} icon={Wrench} tone="blue" />
        <StatCard label="Resolved" value={s.resolved} icon={CheckCircle2} tone="green" />
        <StatCard label="Resolution rate" value={`${s.resolutionRate}%`} icon={Percent} tone="brand" />
      </div>

      {suggestions.length > 0 && (
        <Link to="/admin/duplicates" className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-5 py-3.5 transition hover:bg-brand-100/60">
          <span className="flex items-center gap-3 text-sm font-semibold text-brand-700"><Copy className="h-5 w-5" />{suggestions.length} possible duplicate{suggestions.length === 1 ? '' : 's'} awaiting your review</span>
          <ArrowRight className="h-4 w-4 text-brand-700" />
        </Link>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ChartCard title="Priority distribution" empty={!reports.length}><DonutChart data={byPriority(reports)} colorFor={priorityColor} /></ChartCard>
        <ChartCard title="Category distribution" empty={!reports.length}><CategoryBar data={byCategory(reports)} /></ChartCard>
        <ChartCard title="Issue trends" subtitle="Weekly reported vs resolved" empty={!reports.length}><TrendChart data={overTime(reports)} /></ChartCard>
      </div>

      <section className="card mt-6 p-4 sm:p-5">
        <h2 className="mb-1 px-1 text-lg font-bold">Recent submissions</h2>
        <div className="divide-y divide-navy-100/60">{reports.slice(0, 4).map((r) => <ReportRow key={r.id} report={r} />)}</div>
      </section>

      <section className="card mt-6 p-4 sm:p-5" aria-labelledby="mgmt">
        <h2 id="mgmt" className="text-lg font-bold">Report management</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <div className="relative min-w-[12rem] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search ID, title, address, reporter" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search reports" /></div>
          {[[cat, setCat, 'All categories', CATEGORIES], [st, setSt, 'All statuses', STATUSES], [pri, setPri, 'All priorities', PRIORITIES]].map(([v, set, label, opts]) => (
            <select key={label} className="input !w-auto" value={v} onChange={(e) => set(e.target.value)} aria-label={label}><option value="">{label}</option>{opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
          ))}
          <select className="input !w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="priority">Sort: priority</option><option value="newest">Sort: newest</option><option value="oldest">Sort: oldest</option></select>
        </div>

        {table.length === 0 ? <div className="mt-4"><EmptyState title="No reports match" text="Adjust the search or filters." /></div> : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="bg-navy-50 text-xs font-bold uppercase tracking-wide text-slate-500"><tr>{['Report', 'Category', 'Submitted', 'Score', 'Priority', 'Status', 'Actions'].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-navy-100/60">
                {table.map((r) => (
                  <tr key={r.id} className="align-middle hover:bg-navy-50/40">
                    <td className="max-w-[15rem] px-3 py-3"><p className="truncate font-semibold">{r.title} {r.isDemo && <SampleBadge />}</p><p className="font-mono text-xs text-slate-500">{r.id}{r.reportCount > 1 ? ` · ${r.reportCount} linked` : ''}</p></td>
                    <td className="px-3 py-3 text-slate-600">{CATEGORY_MAP[r.category]?.label}</td>
                    <td className="px-3 py-3 text-slate-600">{fmtDate(r.createdAt)}</td>
                    <td className="px-3 py-3 font-display font-bold">{r.priorityScore}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-1.5">
                        <PriorityBadge priority={r.effectivePriority} overridden={r.isOverridden} />
                        <select className="input !w-auto !py-1 !text-xs" aria-label={`Priority for ${r.id}`} disabled={busyId === r.id} value={r.priorityOverride || ''}
                          onChange={(e) => act(r.id, () => setPriorityOverride(r, e.target.value || null, ''), e.target.value ? 'Priority override saved' : 'Override removed')}>
                          <option value="">Auto ({r.calculatedPriority})</option>{PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <select className="input !w-auto !py-1.5 !text-xs" aria-label={`Status for ${r.id}`} disabled={busyId === r.id} value={r.status}
                        onChange={(e) => act(r.id, () => updateStatus(r, e.target.value, ''), 'Status updated')}>
                        {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-3"><Link to={`/reports/${r.id}`} className="btn-ghost btn-sm">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">Showing {table.length} of {reports.length} reports.</p>
      </section>
    </>
  )
}
