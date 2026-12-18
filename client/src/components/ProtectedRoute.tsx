import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import Loading from './Loading'
import SectionIntroPage from '../pages/SectionIntroPage'
import type { SectionKey } from '../sections'

type Props = {
  children: ReactNode
  adminOnly?: boolean
  section?: SectionKey // AUTH-07: set on a section's route in App.tsx
}

// AUTH-07, ADM-02: only logged-in users (and with adminOnly, only admins) see the children.
// Not logged in: on a section, that section's intro page with Log in / Register;
// anywhere else (profile, admin, …), the login page.
export default function ProtectedRoute({ children, adminOnly = false, section }: Props) {
  const { user, loading } = useAuth()

  if (loading) return <Loading />
  if (!user) return section ? <SectionIntroPage section={section} /> : <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" replace />

  return children
}