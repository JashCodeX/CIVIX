import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout'
import AppShell from './components/layout/AppShell'
import ProtectedRoute from './components/layout/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import CitizenDashboard from './pages/CitizenDashboard'
import ReportIssue from './pages/ReportIssue'
import MyReports from './pages/MyReports'
import IssueDetails from './pages/IssueDetails'
import IssueMap from './pages/IssueMap'
import Analytics from './pages/Analytics'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import AdminDuplicates from './pages/AdminDuplicates'
import NotFound from './pages/NotFound'

function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) { setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50) } else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}


export default function App() {
  const { user } = useAuth()
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {!user && <Route path="/map" element={<IssueMap />} />}
          {!user && <Route path="/analytics" element={<Navigate to="/login" replace state={{ from: '/analytics' }} />} />}
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/reports/:id" element={<IssueDetails />} />
          </Route>
        </Route>

        {user && (
          <Route element={<AppShell />}>
            <Route path="/map" element={<IssueMap />} />
          </Route>
        )}

        <Route element={<ProtectedRoute role="citizen" />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<CitizenDashboard />} />
            <Route path="/report" element={<ReportIssue />} />
            <Route path="/my-reports" element={<MyReports />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route element={<AppShell />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/duplicates" element={<AdminDuplicates />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
