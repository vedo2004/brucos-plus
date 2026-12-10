import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken } from '../api'
import type { User } from '../types'

// Everything the context offers to components
type AuthContextValue = {
  user: User | null
  loading: boolean
  saveLogin: (token: string, user: User) => void
  updateUser: (user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => getToken() !== null)

  // When the app starts: if a token is saved, ask the backend who it belongs to.
  useEffect(() => {
    if (!getToken()) return

    api
      .get<{ user: User }>('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  function saveLogin(token: string, newUser: User) {
    setToken(token)
    setUser(newUser)
  }

  // AUTH-08: after the profile is saved, show the new data everywhere (e.g. the navbar name)
  function updateUser(newUser: User) {
    setUser(newUser)
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, saveLogin, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}