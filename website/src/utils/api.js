const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
export const TOKEN_STORAGE_KEY = 'maison_selene_token'

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || ''
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken()
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`)
    err.status = response.status
    throw err
  }

  return data
}

export function subscribeCustomerOrderEvents(onEvent) {
  const token = getAuthToken()
  if (!token || typeof EventSource === 'undefined') {
    return () => {}
  }

  const url = `${API_BASE}/api/orders/events?token=${encodeURIComponent(token)}`
  const source = new EventSource(url)

  const handler = (event) => {
    let payload = {}
    try {
      payload = JSON.parse(event.data || '{}')
    } catch {
      // Ignore non-JSON payload
    }
    onEvent(event.type, payload)
  }

  source.addEventListener('order:created', handler)
  source.addEventListener('order:updated', handler)

  return () => {
    source.removeEventListener('order:created', handler)
    source.removeEventListener('order:updated', handler)
    source.close()
  }
}

export function subscribeStoreEvents(onEvent) {
  if (typeof EventSource === 'undefined') {
    return () => {}
  }

  const source = new EventSource(`${API_BASE}/api/events`)

  const handler = (event) => {
    let payload = {}
    try {
      payload = JSON.parse(event.data || '{}')
    } catch {
      // Ignore non-JSON payload
    }
    onEvent(event.type, payload)
  }

  source.addEventListener('catalog:updated', handler)
  source.addEventListener('media:updated', handler)
  source.addEventListener('settings:updated', handler)

  return () => {
    source.removeEventListener('catalog:updated', handler)
    source.removeEventListener('media:updated', handler)
    source.removeEventListener('settings:updated', handler)
    source.close()
  }
}
