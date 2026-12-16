import { Link } from 'react-router-dom'
import { Layers, Percent, Timer, AlertOctagon } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { summarize, byCategory, byPriority, byStatus, overTime, avgResolutionDays } from '../utils/stats'
import { PageHeader, StatCard, PageLoader } from '../components/common/Ui'
import { ChartCard, CategoryBar, DonutChart, TrendChart, priorityColor, statusColor } from '../components/charts/Charts'

export default function Analytics() {
  const { reports, publicIssues, loading } = useData()
  const { isAdmin } = useAuth()
  if (loading) return <PageLoader />
  const items = isAdmin ? reports : publicIssues
  const s = summarize(items)
  const avg = avgResolutionDays(items)
  const anySample = items.some((i) => i.isDemo)

  return (
    <>
      <PageHeader title="Analytics" subtitle={isAdmin ? 'Live statistics across all reports.' : 'Public statistics across all reported issues in the platform.'} />
      {anySample && <div className="mb-5 rounded-xl border border-brand-100 bg-brand-50 px-3.5 py-2.5 text-xs text-brand-700"><strong>Demonstration data:</strong> these charts include labelled sample reports mixed with any reports you create in this browser.</div>}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total issues" value={s.total} icon={Layers} tone="navy" />
        <StatCard label="Resolution rate" value={`${s.resolutionRate}%`} icon={Percent} tone="green" hint={`${s.resolved} resolved`} />
        <StatCard label="Avg. resolution time" value={avg ? `${avg.days} d` : 'N/A'} icon={Timer} tone="brand" hint={avg ? `across ${avg.n} resolved issues` : 'needs 3+ resolved issues'} />
        <StatCard label="Critical & open" value={s.critical} icon={AlertOctagon} tone="red" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Issues by category" empty={!items.length}><CategoryBar data={byCategory(items)} /></ChartCard>
        <ChartCard title="Issues by priority" subtitle="Effective priority (admin decision where set)" empty={!items.length}><DonutChart data={byPriority(items)} colorFor={priorityColor} /></ChartCard>
        <ChartCard title="Issues by status" empty={!items.length}><DonutChart data={byStatus(items)} colorFor={statusColor} /></ChartCard>
        <ChartCard title="Reports over time" subtitle="Weekly, last 8 weeks" empty={!items.length}><TrendChart data={overTime(items)} /></ChartCard>
      </div>
      {!isAdmin && <p className="mt-6 text-sm text-slate-500">Want to help? <Link to="/report" className="font-semibold text-brand-600 hover:underline">Report an issue</Link>.</p>}
    </>
  )
}
