import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { authService, isDemoMode } from '../services'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsub = () => {}
    let alive = true
    authService.init((u) => { if (alive) { setUser(u); setLoading(false) } }).then((fn) => { unsub = fn })
    return () => { alive = false; unsub() }
  }, [])

  const login = useCallback(async (email, password) => {
    const u = await authService.login(email, password); setUser(u); return u
  }, [])
  const register = useCallback(async (name, email, password) => {
    const u = await authService.register(name, email, password); setUser(u); return u
  }, [])
  const logout = useCallback(async () => { await authService.logout(); setUser(null) }, [])
  const updateName = useCallback(async (name) => {
    await authService.updateName(user.uid, name); setUser((u) => ({ ...u, name: name.trim() }))
  }, [user])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateName, isAdmin: user?.role === 'admin', isDemo: isDemoMode }),
    [user, loading, login, register, logout, updateName],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
