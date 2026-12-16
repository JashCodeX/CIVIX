import { Link } from 'react-router-dom'
import { MapPin, ChevronRight } from 'lucide-react'
import { CATEGORY_MAP } from '../../config/constants'
import { fmtDate } from '../../utils/format'
import { PriorityBadge, StatusBadge, SampleBadge } from '../common/Badges'
import Icon from '../common/Icon'

export function ReportRow({ report, to }) {
  const cat = CATEGORY_MAP[report.category]
  return (
    <Link to={to || `/reports/${report.id}`} className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-navy-50/70">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700"><Icon name={cat?.icon} className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{report.title} {report.isDemo && <SampleBadge />}</p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500"><span className="font-mono">{report.id}</span> · {fmtDate(report.createdAt)}</p>
      </div>
      <div className="hidden flex-col items-end gap-1 sm:flex"><PriorityBadge priority={report.effectivePriority} overridden={report.isOverridden} /><StatusBadge status={report.status} /></div>
      <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-navy-700" />
    </Link>
  )
}

export function LocationLine({ report }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
      <MapPin className="h-4 w-4 shrink-0 text-slate-400" />{report.address || 'Coordinates only'}
    </span>
  )
}
