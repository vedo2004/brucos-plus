import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { api } from '../api'
import type { ReceivedRequest } from '../types'
import { useAuth } from './AuthContext'

// INS-13: how many requests on my posts still wait for my answer. The navbar shows the number,
// and Requests received asks for a fresh one after an answer, so both need the same value.
type PendingRequestsContextValue = {
  pendingCount: number
  refreshPendingCount: () => void
}

const PendingRequestsContext = createContext<PendingRequestsContextValue | null>(null)

type PendingRequestsProviderProps = {
  children: ReactNode
}

export function PendingRequestsProvider({ children }: PendingRequestsProviderProps) {
  const { user } = useAuth()
  const userId = user?.id
  const { pathname } = useLocation()
  // The number, and whose it is: after another person logs in, the old number must not show
  const [loaded, setLoaded] = useState<{ userId: number; count: number } | null>(null)

  // Loads the list and counts only PENDING: since INS-12 it also has CANCELLED ones.
  // useCallback keeps it the same function until another user logs in, so the effect below
  // doesn't run again after every render.
  const refreshPendingCount = useCallback(() => {
    if (userId === undefined) return
    api
      .get<ReceivedRequest[]>('/appointments/received')
      .then((requests) => {
        const count = requests.filter((request) => request.status === 'PENDING').length
        setLoaded({ userId, count })
      })
      .catch(() => {}) // the number is only a hint: if loading fails, the page works without it
  }, [userId])

  // "Loaded with the page": after login or Refresh, and every time another page opens
  useEffect(() => {
    refreshPendingCount()
  }, [refreshPendingCount, pathname])

  const pendingCount = loaded !== null && loaded.userId === userId ? loaded.count : 0

  return (
    <PendingRequestsContext.Provider value={{ pendingCount, refreshPendingCount }}>
      {children}
    </PendingRequestsContext.Provider>
  )
}

export function usePendingRequests(): PendingRequestsContextValue {
  const context = useContext(PendingRequestsContext)
  if (!context) {
    throw new Error('usePendingRequests must be used inside <PendingRequestsProvider>')
  }
  return context
}
