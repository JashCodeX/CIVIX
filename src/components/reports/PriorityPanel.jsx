import { PRIORITY_MAP } from '../../config/constants'
import { PriorityBadge } from '../common/Badges'

export default function PriorityPanel({ report }) {
  const ev = report.priorityEval
  const calc = PRIORITY_MAP[report.calculatedPriority]
  return (
    <section className="card p-5">
      <h2 className="text-lg font-bold">Priority</h2>
      <div className="mt-3 flex items-center gap-4">
        <p className="font-display text-5xl font-extrabold leading-none" style={{ color: PRIORITY_MAP[report.effectivePriority].color }}>{report.priorityScore}</p>
        <div><PriorityBadge priority={report.effectivePriority} overridden={report.isOverridden} /><p className="mt-1 text-xs text-slate-500">out of 100</p></div>
      </div>

      <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div className="rounded-lg bg-navy-50 p-2.5"><p className="font-semibold text-slate-500">Automated suggestion</p><p className="mt-0.5 font-bold" style={{ color: calc.color }}>{calc.label}</p></div>
        <div className="rounded-lg bg-navy-50 p-2.5"><p className="font-semibold text-slate-500">Administrator decision</p><p className="mt-0.5 font-bold">{report.priorityOverride ? PRIORITY_MAP[report.priorityOverride].label : 'None — suggestion applies'}</p></div>
      </div>

      <div className="mt-5 space-y-3">
        {ev.components.map((c) => (
          <div key={c.key}>
            <div className="flex justify-between text-xs"><span className="font-semibold">{c.label}</span><span className="text-slate-500">{c.value} × {Math.round(c.weight * 100)}% = {c.contribution}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-navy-50"><div className="h-full rounded-full bg-brand-500" style={{ width: `${c.value}%` }} /></div>
            <p className="mt-0.5 text-[11px] text-slate-500">{c.detail}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">{ev.explanation}</p>
      <p className="mt-2 text-[11px] text-slate-400">Rule-based scoring (Severity 35% · Safety 35% · Frequency 20% · Age 10%). 75+ Critical · 50+ High · 25+ Medium. Not AI.</p>
    </section>
  )
}
