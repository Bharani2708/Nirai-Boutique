import { useCallback, useEffect, useState } from 'react'
import { apiFetch, getAuthToken, setAuthToken } from '../utils/api'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()))

  const refreshUser = useCallback(async () => {
    const token = getAuthToken()
    if (!token) {
      setUser(null)
      setAuthLoading(false)
      return null
    }
    try {
      const data = await apiFetch('/api/auth/me')
      setUser(data.user)
      return data.user
    } catch {
      setAuthToken('')
      setUser(null)
      return null
    } finally {
      setAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const token = getAuthToken()
    if (!token) return

    apiFetch('/api/auth/me')
      .then((data) => {
        if (active) setUser(data.user)
      })
      .catch(() => {
        if (active) {
          setAuthToken('')
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = async ({ identifier, password }) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    })
    setAuthToken(data.token)
    setUser(data.user)
    return data
  }

  const register = async ({ name, email, mobile, password }) => {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, mobile, password }),
    })
    setAuthToken(data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    setAuthToken('')
    setUser(null)
  }

  const updateProfile = async ({ name, email, mobile }) => {
    const data = await apiFetch('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email, mobile }),
    })
    setUser(data.user)
    return data.user
  }

  const addAddress = async (address) => {
    const data = await apiFetch('/api/auth/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    })
    setUser(data.user)
    return data.addresses
  }

  const updateAddress = async (addressId, address) => {
    const data = await apiFetch(`/api/auth/addresses/${addressId}`, {
      method: 'PUT',
      body: JSON.stringify(address),
    })
    setUser(data.user)
    return data.addresses
  }

  const deleteAddress = async (addressId) => {
    const data = await apiFetch(`/api/auth/addresses/${addressId}`, {
      method: 'DELETE',
    })
    setUser(data.user)
    return data.addresses
  }

  const setDefaultAddress = async (addressId) => {
    const data = await apiFetch(`/api/auth/addresses/${addressId}/default`, {
      method: 'PATCH',
    })
    setUser(data.user)
    return data.addresses
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
