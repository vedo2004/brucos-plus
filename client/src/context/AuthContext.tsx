import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken } from '../api'
import type { User } from '../types'

// Holds the logged-in user for the whole app.
// login/register calls are added in the AUTH tasks; this file gives them a home.

// Everything the context offers to components:
type AuthContextValue = {
  user: User | null // null = nobody logged in
  loading: boolean
  saveLogin: (token: string, user: User) => void
  logout: () => void
  setUser: (user: User | null) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // On page refresh: if we have a token, ask the server who we are (GET /api/auth/me).
  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    api
      .get<{ user: User }>('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setToken(null)) // expired or invalid token
      .finally(() => setLoading(false))
  }, [])

  function saveLogin(token: string, userData: User) {
    setToken(token)
    setUser(userData)
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, saveLogin, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}