import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Gauge, Wrench, ShieldCheck, Eye, Clock3, Users, Building2, CheckCircle2 } from 'lucide-react'
import { CATEGORIES, PRIORITY_MAP } from '../config/constants'
import { evaluatePriority } from '../utils/priority'
import { useData } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { pct } from '../utils/format'
import Icon from '../components/common/Icon'

// Real output of the priority engine for an illustrative report
const EXAMPLE = { severity: 'high', safetyImpact: 'risk', reportCount: 3, status: 'pending', createdAt: Date.now() - 9 * 86400000 }

function PriorityTicket() {
  const ev = evaluatePriority(EXAMPLE)
  const p = PRIORITY_MAP[ev.calculatedPriority]
  return (
    <div className="card relative mx-auto w-full max-w-md p-5 shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate-500">CVX-SAMPLE · illustrative</p>
          <p className="mt-1 font-display text-lg font-bold leading-snug">Deep pothole at Sample Junction</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" /> Sample Road A · 3 linked reports</p>
        </div>
        <div className="text-right">
          <p className="font-display text-4xl font-extrabold leading-none" style={{ color: p.color }}>{ev.score}</p>
          <p className={`mt-1 badge ${p.bg} ${p.text}`}>{p.label}</p>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {ev.components.map((c) => (
          <div key={c.key}>
            <div className="flex justify-between text-xs font-semibold"><span>{c.label}</span><span className="text-slate-500">{c.value} × {Math.round(c.weight * 100)}%</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-navy-50"><div className="h-full rounded-full bg-brand-500" style={{ width: `${c.value}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-lg bg-navy-50 px-3 py-2 text-xs text-slate-600">Every score is explainable: four inputs, fixed weights, no black box.</p>
    </div>
  )
}

export default function Landing() {
  const { publicIssues } = useData()
  const { user, isAdmin } = useAuth()
  const total = publicIssues.length
  const resolved = publicIssues.filter((i) => i.status === 'resolved').length
  const critical = publicIssues.filter((i) => i.effectivePriority === 'critical' && i.status !== 'resolved').length
  const anySample = publicIssues.some((i) => i.isDemo)
  const reportTo = user ? (isAdmin ? '/admin' : '/report') : '/register'

  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 -z-0 bg-[linear-gradient(to_right,#E3EAF4_1px,transparent_1px),linear-gradient(to_bottom,#E3EAF4_1px,transparent_1px)] bg-[size:44px_44px] opacity-50 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700"><span className="h-2 w-2 rounded-full bg-brand-500" /> Urban infrastructure, made accountable</p>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">Report.<br />Prioritize.<br /><span className="text-brand-500">Resolve.</span></h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600">CIVIX connects citizens and municipal authorities on one platform. Report a pothole or a dead streetlight in a minute — authorities see what is most urgent, and you can follow every step until it is fixed.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={reportTo} className="btn-brand px-6 py-3 text-base">Report an Issue <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/map" className="btn-ghost px-6 py-3 text-base">Explore Issues</Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[[total, 'Reports on the map'], [`${pct(resolved, total)}%`, 'Resolved'], [critical, 'Critical, open']].map(([v, l]) => (
                <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-3xl font-extrabold">{v}</dd><p className="text-xs font-medium text-slate-500">{l}</p></div>
              ))}
            </dl>
            {anySample && <p className="mt-3 text-xs text-slate-500">Figures include labelled demonstration data.</p>}
          </div>
          <PriorityTicket />
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <h2 className="max-w-xl text-3xl font-extrabold sm:text-4xl">From a photo on your phone to a closed work order</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            [MapPin, 'Report an issue', 'Describe the problem, add a photo and pin the location on the map. Your location is only used if you allow it.'],
            [Gauge, 'CIVIX prioritizes it', 'A transparent score weighs severity, public safety, how many people reported it and how long it has waited.'],
            [Wrench, 'Authorities resolve it', 'Administrators review, merge duplicates, assign work and update the status you can follow in real time.'],
          ].map(([I, t, d], i) => (
            <li key={t} className="card p-6">
              <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-900 text-white"><I className="h-5 w-5" /></span><span className="font-display text-sm font-bold text-slate-400">Step {i + 1}</span></div>
              <h3 className="mt-4 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-sm text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="categories" className="scroll-mt-20 bg-navy-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-extrabold sm:text-4xl">What you can report</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link key={c.id} to={reportTo} className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-brand-400 hover:bg-white/10">
                <Icon name={c.icon} className="h-7 w-7 text-brand-400" />
                <p className="mt-4 font-display font-bold">{c.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-7">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Users className="h-5 w-5" /></span>
            <h3 className="mt-4 text-2xl font-bold">For citizens</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {[[Eye, 'See the priority given to your report, and exactly why'], [Clock3, 'Follow Submitted → Under Review → In Progress → Resolved'], [MapPin, 'Check what is already reported near you before filing']].map(([I, t]) => (
                <li key={t} className="flex gap-3"><I className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />{t}</li>))}
            </ul>
          </div>
          <div className="card p-7">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-50 text-navy-700"><Building2 className="h-5 w-5" /></span>
            <h3 className="mt-4 text-2xl font-bold">For authorities</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {[[ShieldCheck, 'Review the most urgent issues first, with manual override when judgement is needed'], [CheckCircle2, 'Confirm or reject duplicate suggestions — nothing is merged automatically'], [Gauge, 'Track resolution rate and trends from live analytics']].map(([I, t]) => (
                <li key={t} className="flex gap-3"><I className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />{t}</li>))}
            </ul>
          </div>
        </div>
        <div className="mt-12 rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 p-8 text-center text-white sm:p-12">
          <h2 className="text-3xl font-extrabold sm:text-4xl">See something broken? Say something.</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={reportTo} className="btn-brand px-6 py-3 text-base">Report an Issue</Link>
            {!user && <Link to="/login" className="btn border border-white/25 px-6 py-3 text-base text-white hover:bg-white/10">Log in</Link>}
          </div>
        </div>
      </section>
    </>
  )
}
