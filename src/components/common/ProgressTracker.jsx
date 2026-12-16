import { Check } from 'lucide-react'
import { STATUSES } from '../../config/constants'

export default function ProgressTracker({ status }) {
  const current = STATUSES.findIndex((s) => s.id === status)
  return (
    <ol className="flex items-start" aria-label="Report progress">
      {STATUSES.map((s, i) => {
        const done = i < current, active = i === current
        return (
          <li key={s.id} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span className={`absolute right-1/2 top-4 h-0.5 w-full ${i <= current ? 'bg-brand-500' : 'bg-navy-100'}`} aria-hidden="true" />}
            <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold transition ${done || (active && status === 'resolved') ? 'border-brand-500 bg-brand-500 text-white' : active ? 'border-brand-500 bg-white text-brand-600 ring-4 ring-brand-100' : 'border-navy-100 bg-white text-slate-400'}`}>
              {done || (active && status === 'resolved') ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`mt-2 text-xs font-semibold sm:text-sm ${active ? 'text-navy-900' : done ? 'text-slate-600' : 'text-slate-400'}`}>{s.stepLabel}</span>
          </li>
        )
      })}
    </ol>
  )
}
