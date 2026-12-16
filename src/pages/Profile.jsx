import { useState } from 'react'
import { RotateCcw, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useData } from '../hooks/useData'
import { useToast } from '../hooks/useToast'
import { fmtDate } from '../utils/format'
import { PageHeader, Field, Spinner, Modal } from '../components/common/Ui'

export default function Profile() {
  const { user, updateName, isAdmin, isDemo } = useAuth()
  const { resetDemoData } = useData()
  const toast = useToast()
  const [name, setName] = useState(user.name)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    if (name.trim().length < 2) { setErr('Enter your full name'); return }
    setErr(''); setBusy(true)
    try { await updateName(name); toast.success('Profile updated') } catch { toast.error('Could not update your profile') } finally { setBusy(false) }
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your account details." />
      <div className="grid max-w-4xl gap-6 md:grid-cols-[1fr_1.2fr]">
        <section className="card p-6 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-navy-900 font-display text-3xl font-extrabold text-white">{user.name.charAt(0).toUpperCase()}</span>
          <p className="mt-3 text-xl font-bold">{user.name}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 badge bg-brand-50 text-brand-700">{isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}{isAdmin ? 'Municipal administrator' : 'Citizen'}</p>
          {user.createdAt && <p className="mt-3 text-xs text-slate-400">Member since {fmtDate(user.createdAt)}</p>}
        </section>
        <section className="card p-6">
          <h2 className="text-lg font-bold">Account details</h2>
          <form onSubmit={save} className="mt-4 space-y-4" noValidate>
            <Field label="Full name" htmlFor="pname" error={err}><input id="pname" className={`input ${err ? 'input-error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Email" htmlFor="pemail" hint="Email cannot be changed here."><input id="pemail" className="input bg-navy-50" value={user.email} disabled /></Field>
            <Field label="Role" htmlFor="prole" hint="Roles are assigned by the authority, never self-selected."><input id="prole" className="input bg-navy-50" value={user.role} disabled /></Field>
            <button className="btn-primary" disabled={busy || name.trim() === user.name}>{busy ? <Spinner className="h-4 w-4" /> : 'Save changes'}</button>
          </form>
        </section>
        {isDemo && (
          <section className="card border-brand-100 p-6 md:col-span-2">
            <h2 className="text-lg font-bold">Demo data</h2>
            <p className="mt-1 text-sm text-slate-600">CIVIX is running in demo mode. Reports, status changes and duplicate decisions are stored in this browser only. Reset to restore the original sample data.</p>
            <button className="btn-ghost mt-4" onClick={() => setConfirm(true)}><RotateCcw className="h-4 w-4" /> Reset demo data</button>
          </section>
        )}
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?">
        <p className="text-sm text-slate-600">This removes reports you created in demo mode and restores the sample dataset. Demo accounts are kept.</p>
        <div className="mt-5 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn-danger" onClick={async () => { await resetDemoData(); setConfirm(false); toast.success('Demo data reset') }}>Reset</button></div>
      </Modal>
    </>
  )
}
