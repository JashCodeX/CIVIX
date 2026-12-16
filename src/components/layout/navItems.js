import { LayoutDashboard, FilePlus2, ClipboardList, Map, BarChart3, UserCircle, ShieldCheck, Copy } from 'lucide-react'

export const citizenNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/report', label: 'Report an Issue', icon: FilePlus2 },
  { to: '/my-reports', label: 'My Reports', icon: ClipboardList },
  { to: '/map', label: 'Issue Map', icon: Map },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserCircle },
]
export const adminNav = [
  { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
  { to: '/admin/duplicates', label: 'Duplicates', icon: Copy },
  { to: '/map', label: 'Issue Map', icon: Map },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserCircle },
]
