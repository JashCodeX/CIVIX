import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ImagePlus, LocateFixed, Search, X, CheckCircle2, Loader2 } from 'lucide-react'
import { CATEGORIES, SEVERITIES, SAFETY_LEVELS, CATEGORY_MAP, PRIORITY_MAP } from '../config/constants'
import { validateReport, validateImage } from '../utils/validation'
import { evaluatePriority } from '../utils/priority'
import { isValidCoord } from '../utils/geo'
import { useData } from '../hooks/useData'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { PageHeader, Field, Spinner, DemoNotice } from '../components/common/Ui'
import { PriorityBadge } from '../components/common/Badges'
import LocationPicker from '../components/maps/LocationPicker'

const EMPTY = { title: '', category: '', description: '', severity: '', safetyImpact: '', additionalInfo: '', address: '', latitude: '', longitude: '', imageFile: null }

export default function ReportIssue() {
  const { createReport } = useData()
  const { isDemo } = useAuth()
  const toast = useToast()
  const [f, setF] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [geoBusy, setGeoBusy] = useState(false)
  const [searchBusy, setSearchBusy] = useState(false)
  const [done, setDone] = useState(null)
  const safetyTouched = useRef(false)
  const fileRef = useRef(null)

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const onCategory = (e) => {
    const id = e.target.value
    setF((s) => ({ ...s, category: id, safetyImpact: safetyTouched.current ? s.safetyImpact : CATEGORY_MAP[id]?.defaultSafety || s.safetyImpact }))
  }
  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImage(file)
    if (err) { setErrors((x) => ({ ...x, image: err })); e.target.value = ''; return }
    setErrors((x) => ({ ...x, image: undefined }))
    setF((s) => ({ ...s, imageFile: file })); setPreview(URL.createObjectURL(file))
  }
  const removeImage = () => { setF((s) => ({ ...s, imageFile: null })); setPreview(null); if (fileRef.current) fileRef.current.value = '' }
  const pick = (la, ln) => setF((s) => ({ ...s, latitude: String(la), longitude: String(ln) }))

  const useMyLocation = () => {
    if (!navigator.geolocation) { toast.error('Your browser does not support location access'); return }
    setGeoBusy(true)
    navigator.geolocation.getCurrentPosition(
      (p) => { pick(+p.coords.latitude.toFixed(6), +p.coords.longitude.toFixed(6)); setGeoBusy(false); toast.success('Location added') },
      (err) => { setGeoBusy(false); toast.error(err.code === 1 ? 'Location permission was denied. You can pick a point on the map instead.' : 'Could not get your location') },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }
  const findAddress = async () => {
    if (f.address.trim().length < 4) { setErrors((x) => ({ ...x, location: 'Type an address to search' })); return }
    setSearchBusy(true)
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(f.address)}`)
      const data = await res.json()
      if (!data.length) toast.error('No match found. Try a landmark, or click the map.')
      else { pick(+(+data[0].lat).toFixed(6), +(+data[0].lon).toFixed(6)); setErrors((x) => ({ ...x, location: undefined })) }
    } catch { toast.error('Address search is unavailable right now. Click the map instead.') } finally { setSearchBusy(false) }
  }

  const estimate = useMemo(() => (f.severity && f.safetyImpact ? evaluatePriority({ severity: f.severity, safetyImpact: f.safetyImpact, reportCount: 1, status: 'pending', createdAt: Date.now() }) : null), [f.severity, f.safetyImpact])

  const submit = async (e) => {
    e.preventDefault()
    const errs = validateReport(f)
    setErrors(errs)
    if (Object.keys(errs).length) { document.querySelector('[aria-invalid="true"]')?.focus(); return }
    setBusy(true)
    try { setDone(await createReport(f, f.imageFile)) }
    catch (err) { toast.error(err.message || 'Could not submit the report. Please try again.') } finally { setBusy(false) }
  }

  if (done) {
    const p = PRIORITY_MAP[done.calculatedPriority]
    return (
      <div className="mx-auto max-w-xl">
        <div className="card animate-pop p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-50 text-green-600"><CheckCircle2 className="h-9 w-9" /></span>
          <h1 className="mt-4 text-3xl font-extrabold">Report submitted</h1>
          <p className="mt-1 text-slate-600">Thank you. Authorities can now review your report.</p>
          <div className="mt-6 rounded-2xl bg-navy-50 p-5 text-left">
            <p className="text-xs font-semibold text-slate-500">Report ID</p>
            <p className="font-mono text-xl font-bold">{done.id}</p>
            <p className="mt-3 text-xs font-semibold text-slate-500">Initial priority (automated suggestion)</p>
            <p className="mt-1 flex items-center gap-2"><span className="font-display text-2xl font-extrabold" style={{ color: p.color }}>{done.priorityScore}</span><PriorityBadge priority={done.calculatedPriority} /></p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/reports/${done.id}`} className="btn-primary">View report</Link>
            <button className="btn-ghost" onClick={() => { setDone(null); setF(EMPTY); setPreview(null); safetyTouched.current = false }}>Report another</button>
            <Link to="/my-reports" className="btn-ghost">My reports</Link>
          </div>
        </div>
      </div>
    )
  }

  const err = (k) => errors[k]
  const hasCoords = isValidCoord(f.latitude, f.longitude)

  return (
    <>
      <PageHeader title="Report an issue" subtitle="The more precise the location and photo, the faster authorities can act." />
      {isDemo && <DemoNotice className="mb-5" />}
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-bold">What is wrong?</h2>
            <Field label="Issue title" htmlFor="title" error={err('title')}><input id="title" className={`input ${err('title') ? 'input-error' : ''}`} aria-invalid={!!err('title')} maxLength={120} value={f.title} onChange={set('title')} placeholder="e.g. Deep pothole near the bus stop" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category" htmlFor="category" error={err('category')}>
                <select id="category" className={`input ${err('category') ? 'input-error' : ''}`} aria-invalid={!!err('category')} value={f.category} onChange={onCategory}>
                  <option value="">Select a category</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </Field>
              <Field label="Severity" htmlFor="severity" error={err('severity')} hint={SEVERITIES.find((s) => s.id === f.severity)?.help}>
                <select id="severity" className={`input ${err('severity') ? 'input-error' : ''}`} aria-invalid={!!err('severity')} value={f.severity} onChange={set('severity')}>
                  <option value="">Select severity</option>{SEVERITIES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Public safety impact" htmlFor="safety" error={err('safetyImpact')} hint="Could this hurt someone? Be honest — it strongly affects priority.">
              <select id="safety" className={`input ${err('safetyImpact') ? 'input-error' : ''}`} aria-invalid={!!err('safetyImpact')} value={f.safetyImpact} onChange={(e) => { safetyTouched.current = true; set('safetyImpact')(e) }}>
                <option value="">Select safety impact</option>{SAFETY_LEVELS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Description" htmlFor="description" error={err('description')}><textarea id="description" rows={4} maxLength={2000} className={`input ${err('description') ? 'input-error' : ''}`} aria-invalid={!!err('description')} value={f.description} onChange={set('description')} placeholder="What happened, how big is it, since when?" /></Field>
            <Field label="Additional information (optional)" htmlFor="extra"><textarea id="extra" rows={2} maxLength={500} className="input" value={f.additionalInfo} onChange={set('additionalInfo')} placeholder="Landmarks, access notes, anything else" /></Field>
          </section>

          <section className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-bold">Where is it?</h2>
            <Field label="Address or landmark" htmlFor="address" error={err('location')}>
              <div className="flex gap-2">
                <input id="address" className={`input ${err('location') ? 'input-error' : ''}`} aria-invalid={!!err('location')} value={f.address} onChange={set('address')} placeholder="Street, area, landmark" />
                <button type="button" className="btn-ghost shrink-0" onClick={findAddress} disabled={searchBusy}>{searchBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}<span className="hidden sm:inline">Find on map</span></button>
              </div>
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-ghost" onClick={useMyLocation} disabled={geoBusy}>{geoBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />} Use my current location</button>
              <span className="text-xs text-slate-500">Your browser will ask for permission. We never read your location without it.</span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-navy-100">
              <LocationPicker latitude={f.latitude} longitude={f.longitude} onPick={pick} />
            </div>
            <p className="hint">Click the map or drag the pin to set the exact spot.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Latitude" htmlFor="lat" error={err('coords')}><input id="lat" inputMode="decimal" className={`input ${err('coords') ? 'input-error' : ''}`} aria-invalid={!!err('coords')} value={f.latitude} onChange={set('latitude')} placeholder="12.971600" /></Field>
              <Field label="Longitude" htmlFor="lng"><input id="lng" inputMode="decimal" className={`input ${err('coords') ? 'input-error' : ''}`} value={f.longitude} onChange={set('longitude')} placeholder="77.594600" /></Field>
            </div>
            {!hasCoords && <p className="hint">Without coordinates your report is saved with the address only and will not appear as a map pin.</p>}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold">Photograph</h2>
            {preview ? (
              <div className="relative mt-3 overflow-hidden rounded-xl border border-navy-100">
                <img src={preview} alt="Selected issue preview" className="max-h-64 w-full object-cover" />
                <button type="button" onClick={removeImage} aria-label="Remove photo" className="absolute right-2 top-2 rounded-full bg-navy-900/80 p-1.5 text-white hover:bg-navy-900"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <label htmlFor="photo" className={`mt-3 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition hover:border-brand-500 hover:bg-brand-50/40 ${err('image') ? 'border-red-300' : 'border-navy-100'}`}>
                <ImagePlus className="h-8 w-8 text-slate-400" />
                <span className="mt-2 text-sm font-semibold">Upload a photo</span>
                <span className="text-xs text-slate-500">JPG, PNG or WebP · up to 5 MB</span>
              </label>
            )}
            <input ref={fileRef} id="photo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} />
            {err('image') && <p className="err" role="alert">{err('image')}</p>}
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold">Estimated priority</h2>
            {estimate ? (
              <>
                <p className="mt-2 flex items-center gap-3"><span className="font-display text-4xl font-extrabold" style={{ color: PRIORITY_MAP[estimate.calculatedPriority].color }}>{estimate.score}</span><PriorityBadge priority={estimate.calculatedPriority} /></p>
                <p className="mt-2 text-xs text-slate-500">Rule-based estimate from severity and safety. It rises as similar reports arrive and as the report ages. An administrator makes the final decision.</p>
              </>
            ) : <p className="mt-2 text-sm text-slate-500">Choose severity and safety impact to preview the priority.</p>}
          </section>

          <button className="btn-brand w-full py-3 text-base" disabled={busy}>{busy ? <><Spinner className="h-4 w-4" /> Submitting…</> : 'Submit report'}</button>
        </aside>
      </form>
    </>
  )
}
