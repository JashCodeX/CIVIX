import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'
import { useData } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { CATEGORIES, PRIORITIES, STATUSES, CATEGORY_MAP, DEMO_AREA_LABEL } from '../config/constants'
import { isValidCoord } from '../utils/geo'
import { PriorityBadge, StatusBadge, SampleBadge } from '../components/common/Badges'
import { PageHeader, PageLoader } from '../components/common/Ui'
import IssuesMap from '../components/maps/IssuesMap'

export default function IssueMap() {
  const { publicIssues, reports, loading } = useData()
  const { user } = useAuth()
  const [cat, setCat] = useState('')
  const [pri, setPri] = useState('')
  const [st, setSt] = useState('')
  const [selected, setSelected] = useState(null)
  const ownedIds = useMemo(() => new Set(reports.map((r) => r.id)), [reports])

  const issues = useMemo(() => publicIssues.filter((i) => (!cat || i.category === cat) && (!pri || i.effectivePriority === pri) && (!st || i.status === st)), [publicIssues, cat, pri, st])
  const noCoords = issues.filter((i) => !isValidCoord(i.latitude, i.longitude)).length
  const anySample = publicIssues.some((i) => i.isDemo)
  if (loading) return <PageLoader />

  const Sel = ({ value, set, label, options }) => (
    <select className="input !w-auto min-w-[9rem]" value={value} onChange={(e) => set(e.target.value)} aria-label={label}>
      <option value="">{label}</option>{options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  )

  return (
    <div className={user ? '' : 'mx-auto max-w-7xl px-4 py-8 sm:px-6'}>
      <PageHeader title="Issue map" subtitle={`${issues.length} issue${issues.length === 1 ? '' : 's'} shown. Pins are coloured by priority; outlined pins are resolved.${anySample ? ' ' + DEMO_AREA_LABEL + '.' : ''}`} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Sel value={cat} set={setCat} label="All categories" options={CATEGORIES} />
        <Sel value={pri} set={setPri} label="All priorities" options={PRIORITIES} />
        <Sel value={st} set={setSt} label="All statuses" options={STATUSES} />
        {(cat || pri || st) && <button className="btn-ghost btn-sm" onClick={() => { setCat(''); setPri(''); setSt('') }}>Clear filters</button>}
        <div className="ml-auto flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600" aria-label="Legend">
          {PRIORITIES.map((p) => <span key={p.id} className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: p.color }} />{p.label}</span>)}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
        <div className="order-2 max-h-[70vh] overflow-auto rounded-2xl bg-white shadow-card ring-1 ring-navy-100/70 lg:order-1 lg:h-[70vh]">
          {issues.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No issues match these filters.</p>}
          <ul className="divide-y divide-navy-100/60">
            {issues.map((i) => {
              const mapped = isValidCoord(i.latitude, i.longitude)
              return (
                <li key={i.id}>
                  <button onClick={() => mapped && setSelected(i.id)} disabled={!mapped}
                    className={`w-full p-3.5 text-left transition ${selected === i.id ? 'bg-brand-50' : 'hover:bg-navy-50/60'} ${mapped ? '' : 'cursor-default opacity-80'}`}>
                    <p className="text-sm font-semibold leading-snug">{i.title} {i.isDemo && <SampleBadge />}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{CATEGORY_MAP[i.category]?.label}{i.address ? ` · ${i.address}` : ''}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5"><PriorityBadge priority={i.effectivePriority} overridden={i.isOverridden} /><StatusBadge status={i.status} />{!mapped && <span className="inline-flex items-center gap-1 text-[11px] text-slate-500"><MapPinOff className="h-3 w-3" /> No map location</span>}</div>
                    {ownedIds.has(i.id) && <Link to={`/reports/${i.id}`} onClick={(e) => e.stopPropagation()} className="mt-2 inline-block text-xs font-bold text-brand-600 hover:underline">Open full report →</Link>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="order-1 h-[55vh] overflow-hidden rounded-2xl shadow-card ring-1 ring-navy-100/70 lg:order-2 lg:h-[70vh]">
          <IssuesMap issues={issues} selectedId={selected} onSelect={setSelected} canOpen={(i) => ownedIds.has(i.id)} />
        </div>
      </div>
      {noCoords > 0 && <p className="mt-3 text-xs text-slate-500">{noCoords} issue(s) have no valid coordinates and are listed but not pinned.</p>}
      {!user && <p className="mt-6 text-sm text-slate-600">Public view shows limited issue details. <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link> to track your own reports.</p>}
    </div>
  )
}
