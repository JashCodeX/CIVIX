import { useEffect, useState } from 'react'
import { useData } from './useData'

export function useHistory(reportId) {
  const { subscribeHistory } = useData()
  const [history, setHistory] = useState([])
  useEffect(() => {
    if (!reportId) return undefined
    return subscribeHistory(reportId, (h) => setHistory([...h].sort((a, b) => a.timestamp - b.timestamp)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportId])
  return history
}
