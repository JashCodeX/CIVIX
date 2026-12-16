import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { validateRegister } from '../utils/validation'
import { Field, PasswordInput, TextInput, Spinner } from './AuthForm'
import { DemoNotice } from '../components/common/Ui'

export default function Register() {
  const { user, register, isDemo } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const errs = validateRegister(form)
    setErrors(errs); setServerError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    try { await register(form.name, form.email, form.password); navigate('/dashboard', { replace: true }) }
    catch (err) { setServerError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-20">
      <div className="card p-7 sm:p-8">
        <h1 className="text-3xl font-extrabold">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">Citizen accounts can report and track infrastructure issues.</p>
        {isDemo && <DemoNotice className="mt-4" />}
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {serverError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">{serverError}</div>}
          <Field label="Full name" htmlFor="name" error={errors.name}><TextInput id="name" autoComplete="name" value={form.name} error={errors.name} onChange={set('name')} /></Field>
          <Field label="Email" htmlFor="email" error={errors.email}><TextInput id="email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={set('email')} /></Field>
          <Field label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters, with letters and numbers"><PasswordInput id="password" autoComplete="new-password" value={form.password} error={errors.password} onChange={set('password')} /></Field>
          <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}><PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} error={errors.confirm} onChange={set('confirm')} /></Field>
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <><Spinner className="h-4 w-4" /> Creating account…</> : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">Already registered? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link></p>
      </div>
    </div>
  )
}
