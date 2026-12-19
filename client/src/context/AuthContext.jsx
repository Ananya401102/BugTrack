import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import api from '../api/axios'

const TOKEN_KEY = 'bugtrack_token'
const AuthContext = createContext(null)

const getStoredToken = () =>
  typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY)

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'An unexpected error occurred'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))
  const [error, setError] = useState(null)
  const authOperation = useRef(0)

  useEffect(() => {
    const interceptorId = api.interceptors.request.use((config) => {
      const storedToken = getStoredToken()
      if (storedToken) {
        config.headers.Authorization = `Bearer ${storedToken}`
      }
      return config
    })

    return () => api.interceptors.request.eject(interceptorId)
  }, [])

  useEffect(() => {
    const storedToken = getStoredToken()
    if (!storedToken) return undefined

    const operationId = ++authOperation.current
    let active = true

    api
      .get('/auth/me')
      .then(({ data }) => {
        if (!active || operationId !== authOperation.current) return
        if (!data?.user) {
          throw new Error('The server returned an invalid user session')
        }

        setToken(storedToken)
        setUser(data.user)
        setError(null)
      })
      .catch((requestError) => {
        if (!active || operationId !== authOperation.current) return

        if (requestError.response?.status === 401) {
          window.localStorage.removeItem(TOKEN_KEY)
          setToken(null)
        }

        setUser(null)
        setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active && operationId === authOperation.current) {
          setLoading(false)
        }
      })

    return () => {
      active = false
      if (operationId === authOperation.current) {
        authOperation.current += 1
      }
    }
  }, [])

  const authenticate = useCallback(async (endpoint, credentials) => {
    const operationId = ++authOperation.current
    setLoading(true)
    setError(null)

    try {
      const { data } = await api.post(endpoint, credentials)
      if (operationId !== authOperation.current) return null

      if (!data?.token || !data?.user) {
        throw new Error('The server returned an invalid authentication response')
      }

      window.localStorage.setItem(TOKEN_KEY, data.token)
      setToken(data.token)
      setUser(data.user)
      return data.user
    } catch (requestError) {
      if (operationId === authOperation.current) {
        setError(getErrorMessage(requestError))
      }
      throw requestError
    } finally {
      if (operationId === authOperation.current) {
        setLoading(false)
      }
    }
  }, [])

  const register = useCallback(
    (credentials) => authenticate('/auth/register', credentials),
    [authenticate],
  )

  const login = useCallback(
    (credentials) => authenticate('/auth/login', credentials),
    [authenticate],
  )

  const logout = useCallback(() => {
    authOperation.current += 1
    window.localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    setError(null)
    setLoading(false)
  }, [])

  const value = useMemo(
    () => ({ user, token, loading, error, register, login, logout }),
    [user, token, loading, error, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// The provider and its matching hook intentionally share this module.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
