import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { validateLogin } from '../utils/validation'
import { DEMO_ACCOUNTS } from '../services/seed'
import { Field, PasswordInput, TextInput, Spinner } from './AuthForm'

export default function Login() {
  const { user, login, isDemo } = useAuth()
  const navigate = useNavigate()
  const loc = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : loc.state?.from || '/dashboard'} replace />

  const submit = async (e, creds) => {
    e?.preventDefault()
    const data = creds || form
    const errs = validateLogin(data)
    setErrors(errs); setServerError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const u = await login(data.email, data.password)
      navigate(u.role === 'admin' ? '/admin' : loc.state?.from || '/dashboard', { replace: true })
    } catch (err) { setServerError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1fr] md:py-20">
      <div className="card p-7 sm:p-8">
        <h1 className="text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-600">Log in to track reports or manage issues.</p>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {serverError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">{serverError}</div>}
          <Field label="Email" htmlFor="email" error={errors.email}><TextInput id="email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></Field>
          <Field label="Password" htmlFor="password" error={errors.password}><PasswordInput id="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <><Spinner className="h-4 w-4" /> Signing in…</> : 'Log in'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">New to CIVIX? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Create a citizen account</Link></p>
      </div>

      <div className="space-y-4">
        {isDemo ? (
          <div className="card border-brand-100 bg-brand-50/50 p-6">
            <p className="badge bg-brand-500 text-white">Demo mode</p>
            <h2 className="mt-3 text-xl font-bold">Try CIVIX without Firebase</h2>
            <p className="mt-1 text-sm text-slate-600">Firebase is not configured, so CIVIX runs locally with sample data stored in this browser. Use a demo account:</p>
            <div className="mt-4 space-y-3">
              {[['citizen', User, 'Citizen demo'], ['admin', ShieldCheck, 'Administrator demo']].map(([k, I, label]) => {
                const a = DEMO_ACCOUNTS[k]
                return (
                  <div key={k} className="rounded-xl border border-white bg-white p-4 shadow-card">
                    <div className="flex items-center gap-2 font-display font-bold"><I className="h-4 w-4 text-brand-500" /> {label}</div>
                    <p className="mt-2 font-mono text-xs text-slate-600">{a.email}<br />{a.password}</p>
                    <button className="btn-brand btn-sm mt-3" disabled={busy} onClick={() => { setForm({ email: a.email, password: a.password }); submit(null, { email: a.email, password: a.password }) }}>Sign in as {k}</button>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="card p-6"><h2 className="text-xl font-bold">Secure sign-in</h2><p className="mt-2 text-sm text-slate-600">Accounts are managed by Firebase Authentication. Administrator access is granted by the municipal authority and cannot be requested at sign-up.</p></div>
        )}
      </div>
    </div>
  )
}
