import { Loader2, Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Spinner({ className = 'h-5 w-5' }) { return <Loader2 className={`animate-spin ${className}`} /> }

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-3 text-slate-500"><Spinner /> {label}</div>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-100 bg-white px-6 py-12 text-center">
      <Inbox className="h-9 w-9 text-slate-300" />
      <p className="mt-3 font-display text-lg font-bold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, tone = 'navy', hint, to }) {
  const tones = {
    navy: 'bg-navy-50 text-navy-700', brand: 'bg-brand-50 text-brand-600', red: 'bg-red-50 text-red-600',
    amber: 'bg-amber-50 text-amber-600', green: 'bg-green-50 text-green-600', blue: 'bg-blue-50 text-blue-600',
  }
  const body = (
    <div className="card flex items-center gap-4 p-4 transition hover:shadow-lift sm:p-5">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="font-display text-2xl font-extrabold leading-none sm:text-3xl">{value}</p>
        <p className="mt-1 text-sm font-medium leading-tight text-slate-600">{label}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
    </div>
  )
  return to ? <Link to={to} className="block rounded-2xl">{body}</Link> : body
}

export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      {label && <label htmlFor={htmlFor} className="label">{label}</label>}
      {children}
      {error ? <p className="err" role="alert">{error}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[1500] grid place-items-center bg-navy-950/50 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={`animate-pop max-h-[90vh] w-full overflow-auto rounded-2xl bg-white p-6 shadow-lift ${wide ? 'max-w-2xl' : 'max-w-md'}`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-xl font-extrabold">{title}</h3>
          <button onClick={onClose} className="rounded-lg px-2 text-2xl leading-none text-slate-400 hover:text-navy-900" aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function DemoNotice({ className = '' }) {
  return (
    <div className={`rounded-xl border border-brand-100 bg-brand-50 px-3.5 py-2.5 text-xs text-brand-700 ${className}`}>
      <strong>Demo mode:</strong> data is stored only in this browser. Sample reports are labelled “Sample”.
    </div>
  )
}
