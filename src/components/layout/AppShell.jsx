import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X, FilePlus2 } from 'lucide-react'
import Logo from '../common/Logo'
import { useAuth } from '../../hooks/useAuth'
import { citizenNav, adminNav } from './navItems'

function NavItem({ item, onClick }) {
  const I = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.to === '/admin' || item.to === '/dashboard'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-white/12 text-white shadow-inner' : 'text-navy-100/80 hover:bg-white/8 hover:text-white'}`
      }
    >
      <I className="h-[18px] w-[18px]" /> {item.label}
    </NavLink>
  )
}

function SidebarBody({ onNavigate }) {
  const { user, isAdmin, logout, isDemo } = useAuth()
  const navigate = useNavigate()
  const items = isAdmin ? adminNav : citizenNav
  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="px-5 pb-6 pt-6" onClick={onNavigate}><Logo light /></Link>
      <nav className="flex-1 space-y-1 px-3" aria-label="Main">
        {items.map((i) => <NavItem key={i.to} item={i} onClick={onNavigate} />)}
      </nav>
      <div className="m-3 rounded-2xl bg-white/8 p-3.5">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500 font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="text-xs text-navy-100/70">{isAdmin ? 'Municipal Administrator' : 'Citizen'}</p>
          </div>
        </div>
        {isDemo && <p className="mt-3 rounded-lg bg-brand-500/20 px-2.5 py-1.5 text-[11px] font-medium text-brand-100">Demo mode · local data</p>}
        <button
          onClick={async () => { await logout(); navigate('/') }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </div>
  )
}

export default function AppShell() {
  const [open, setOpen] = useState(false)
  const { isAdmin } = useAuth()
  const items = isAdmin ? adminNav : citizenNav
  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block"><SidebarBody /></aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-navy-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-1.5 hover:bg-navy-50"><Menu className="h-6 w-6" /></button>
        <Link to="/"><Logo size={28} /></Link>
        {isAdmin ? <span className="w-8" /> : <Link to="/report" aria-label="Report an issue" className="rounded-lg bg-brand-500 p-2 text-white"><FilePlus2 className="h-5 w-5" /></Link>}
      </header>

      {open && (
        <div className="fixed inset-0 z-[1200] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} />
          <aside className="animate-slide absolute inset-y-0 left-0 w-72 bg-navy-900">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-lg p-1.5 text-white hover:bg-white/10"><X className="h-5 w-5" /></button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10 lg:pt-8"><Outlet /></main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-100 bg-white/95 backdrop-blur lg:hidden" aria-label="Quick navigation">
        <ul className="mx-auto flex max-w-md justify-around px-2 py-1.5">
          {items.slice(0, 5).map((i) => {
            const I = i.icon
            return (
              <li key={i.to}>
                <NavLink to={i.to} end={i.to === '/admin' || i.to === '/dashboard'} className={({ isActive }) => `flex min-w-[3.5rem] flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[10px] font-semibold ${isActive ? 'text-brand-600' : 'text-slate-500'}`}>
                  <I className="h-5 w-5" />{i.label.replace('Report an Issue', 'Report').replace('Admin Dashboard', 'Admin')}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
