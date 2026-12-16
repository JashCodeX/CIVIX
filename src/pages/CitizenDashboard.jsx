import { Link } from 'react-router-dom'
import { FilePlus2, FileText, Clock, Search, CheckCircle2, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useData } from '../hooks/useData'
import { summarize } from '../utils/stats'
import { StatCard, PageHeader, EmptyState, PageLoader, DemoNotice } from '../components/common/Ui'
import { ReportRow } from '../components/reports/ReportCard'
import { STATUSES } from '../config/constants'

const BAR = { pending: 'bg-slate-400', under_review: 'bg-blue-500', in_progress: 'bg-amber-500', resolved: 'bg-green-500' }

export default function CitizenDashboard() {
  const { user, isDemo } = useAuth()
  const { reports, loading } = useData()
  if (loading) return <PageLoader />
  const s = summarize(reports)
  const recent = reports.slice(0, 5)

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name.split(' ')[0]}`}
        subtitle="Here is where your reports stand."
        actions={<Link to="/report" className="btn-brand"><FilePlus2 className="h-4 w-4" /> Quick report</Link>}
      />
      {isDemo && <DemoNotice className="mb-5" />}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total reports" value={s.total} icon={FileText} tone="navy" to="/my-reports" />
        <StatCard label="Pending" value={s.pending} icon={Clock} tone="amber" />
        <StatCard label="Under review" value={s.underReview + s.inProgress} icon={Search} tone="blue" hint={`${s.inProgress} in progress`} />
        <StatCard label="Resolved" value={s.resolved} icon={CheckCircle2} tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] [&>*]:min-w-0">
        <section className="card p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-lg font-bold">Recent reports</h2>
            <Link to="/my-reports" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {recent.length ? <div className="divide-y divide-navy-100/60">{recent.map((r) => <ReportRow key={r.id} report={r} />)}</div>
            : <EmptyState title="No reports yet" text="Spot a pothole, a dark streetlight or a leak? Report it and track it here." action={<Link to="/report" className="btn-brand">Report an issue</Link>} />}
        </section>

        <section className="card p-5">
          <h2 className="text-lg font-bold">Status overview</h2>
          <div className="mt-4 space-y-4">
            {STATUSES.map((st) => {
              const n = reports.filter((r) => r.status === st.id).length
              return (
                <div key={st.id}>
                  <div className="flex justify-between text-sm font-semibold"><span>{st.label}</span><span className="text-slate-500">{n}</span></div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-navy-50"><div className={`h-full rounded-full ${BAR[st.id]} transition-all`} style={{ width: `${s.total ? (n / s.total) * 100 : 0}%` }} /></div>
                </div>
              )
            })}
          </div>
          <Link to="/map" className="btn-ghost mt-6 w-full">Explore issues near you</Link>
        </section>
      </div>
    </>
  )
}
