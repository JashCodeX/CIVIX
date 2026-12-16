import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { dataService } from '../services'
import { withPriority } from '../utils/priority'
import { findDuplicateSuggestions } from '../utils/duplicates'

export const DataContext = createContext(null)

export function DataProvider({ children }) {
  const { user } = useContext(AuthContext)
  const [publicRaw, setPublicRaw] = useState([])
  const [reportsRaw, setReportsRaw] = useState([])
  const [groups, setGroups] = useState([])
  const [rejections, setRejections] = useState([])
  const [ready, setReady] = useState({ pub: false, rep: false })

  useEffect(() => dataService.subscribePublicIssues((d) => { setPublicRaw(d); setReady((r) => ({ ...r, pub: true })) }), [])

  useEffect(() => {
    if (!user) { setReportsRaw([]); setGroups([]); setRejections([]); setReady((r) => ({ ...r, rep: true })); return undefined }
    setReady((r) => ({ ...r, rep: false }))
    const u1 = dataService.subscribeReports(user, (d) => { setReportsRaw(d); setReady((r) => ({ ...r, rep: true })) })
    const u2 = dataService.subscribeGroups(user, setGroups)
    const u3 = dataService.subscribeRejections(user, setRejections)
    return () => { u1(); u2(); u3() }
  }, [user])

  const reports = useMemo(() => reportsRaw.map((r) => withPriority(r)).sort((a, b) => b.createdAt - a.createdAt), [reportsRaw])
  const publicIssues = useMemo(() => publicRaw.map((r) => withPriority(r)).sort((a, b) => b.createdAt - a.createdAt), [publicRaw])
  const suggestions = useMemo(
    () => (user?.role === 'admin' ? findDuplicateSuggestions(reports, new Set(rejections)) : []),
    [reports, rejections, user],
  )

  const createReport = useCallback((data, imageFile) => dataService.createReport({ data, imageFile, user }), [user])
  const updateStatus = useCallback((report, status, note) => dataService.updateStatus(report, status, note, user), [user])
  const setPriorityOverride = useCallback(
    (report, priority, note) => dataService.setPriorityOverride(report, priority, report.calculatedPriority, note, user), [user])
  const confirmDuplicate = useCallback((a, b) => dataService.confirmDuplicate(a, b, user, reports, groups), [user, reports, groups])
  const rejectDuplicate = useCallback((key) => dataService.rejectDuplicate(key, user), [user])

  const value = useMemo(() => ({
    reports, publicIssues, groups, suggestions, loading: !(ready.pub && ready.rep),
    createReport, updateStatus, setPriorityOverride, confirmDuplicate, rejectDuplicate,
    resetDemoData: dataService.resetDemoData,
    subscribeHistory: (id, cb) => dataService.subscribeHistory(id, user, cb),
  }), [reports, publicIssues, groups, suggestions, ready, createReport, updateStatus, setPriorityOverride, confirmDuplicate, rejectDuplicate, user])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
