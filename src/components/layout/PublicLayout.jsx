import { Link, Outlet, NavLink, useNavigate } from 'react-router-dom'
import Logo from '../common/Logo'
import { useAuth } from '../../hooks/useAuth'

export function PublicHeader() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/"><Logo /></Link>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex" aria-label="Site">
          <a href="/#how" className="hover:text-navy-900">How it works</a>
          <a href="/#categories" className="hover:text-navy-900">Categories</a>
          <NavLink to="/map" className="hover:text-navy-900">Issue map</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <button className="btn-primary btn-sm" onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}>Open dashboard</button>
          ) : (
            <>
              <Link to="/login" className="btn-ghost btn-sm">Log in</Link>
              <Link to="/register" className="btn-primary btn-sm hidden sm:inline-flex">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-100/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm">Report. Prioritize. Resolve. A transparent bridge between citizens and municipal authorities.</p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-display font-bold text-white">Platform</p>
          <ul className="space-y-2"><li><Link to="/report" className="hover:text-white">Report an issue</Link></li><li><Link to="/map" className="hover:text-white">Issue map</Link></li><li><Link to="/analytics" className="hover:text-white">Analytics</Link></li><li><Link to="/login" className="hover:text-white">Log in</Link></li></ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-display font-bold text-white">About this prototype</p>
          <p>Problem statement SE-04 · Intelligent Urban Infrastructure Failure Reporting &amp; Prioritization. Priorities are computed by a transparent rule-based engine — not AI or machine learning.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} CIVIX · Hackathon prototype</div>
    </footer>
  )
}

export default function PublicLayout() {
  return (<div className="flex min-h-screen flex-col"><PublicHeader /><div className="flex-1"><Outlet /></div><Footer /></div>)
}
