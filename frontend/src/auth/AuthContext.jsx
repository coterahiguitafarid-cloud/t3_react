import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken } from '../shared/api.js'

const SESSION_KEY = 'motora_session'

const AuthContext = createContext(null)

// Lee la sesion guardada para no pedir login en cada recarga.
function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? readSession() : null))
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  // Si hay token, refresca el usuario desde la API.
  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    api
      .me()
      .then((fresh) => setUser(fresh))
      .catch(() => {
        // Token caducado/invalido: limpiamos la sesion.
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  // Persiste la sesion en localStorage (sin datos sensibles).
  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    else localStorage.removeItem(SESSION_KEY)
  }, [user])

  const signup = useCallback(async ({ name, email, password }) => {
    const { user: newUser, token } = await api.signup({ name, email, password })
    setToken(token)
    setUser(newUser)
    return newUser
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const { user: found, token } = await api.login({ email, password })
    setToken(token)
    setUser(found)
    return found
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (patch) => {
    const updated = await api.updateProfile(patch)
    setUser(updated)
    return updated
  }, [])

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, login, signup, logout, updateProfile }),
    [user, loading, login, signup, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
