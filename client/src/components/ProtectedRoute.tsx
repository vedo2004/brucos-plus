import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loading from './Loading'
import type { ReactNode } from 'react'

// AUTH-07: logged-out users are sent to /login.
// adminOnly: also requires role ADMIN (ADM-02). The server checks this too — this is only UX.
type ProtectedRouteProps = {
  children: ReactNode // anything React can draw
  adminOnly?: boolean
}

export default function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return children
}
