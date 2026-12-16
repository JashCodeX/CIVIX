import { PRIORITY_MAP, STATUS_MAP } from '../../config/constants'

export function PriorityBadge({ priority, overridden }) {
  const p = PRIORITY_MAP[priority] || PRIORITY_MAP.low
  return (
    <span className={`badge ${p.bg} ${p.text} ring-1 ring-inset ${p.ring}`} title={overridden ? 'Set by an administrator' : 'Calculated by the rule-based engine'}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
      {p.label}{overridden ? ' · admin' : ''}
    </span>
  )
}

const STATUS_STYLE = {
  pending: 'bg-slate-100 text-slate-700 ring-slate-200',
  under_review: 'bg-blue-50 text-blue-700 ring-blue-200',
  in_progress: 'bg-amber-50 text-amber-800 ring-amber-200',
  resolved: 'bg-green-50 text-green-700 ring-green-200',
}
export function StatusBadge({ status }) {
  return <span className={`badge ring-1 ring-inset ${STATUS_STYLE[status]}`}>{STATUS_MAP[status]?.label || status}</span>
}

export function SampleBadge() {
  return <span className="badge bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100" title="Demonstration data">Sample</span>
}
