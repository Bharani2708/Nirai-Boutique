const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
export const ADMIN_TOKEN_KEY = 'maison_selene_admin_token'

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || ''
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
  }
}

export async function adminFetch(path, options = {}) {
  const token = getAdminToken()
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && path !== '/api/admin/login') {
      setAdminToken('')
    }
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read selected file.'))
    reader.readAsDataURL(file)
  })
}

export function downloadBase64File(base64Data, fileName, mimeType) {
  const link = document.createElement('a')
  link.href = base64Data
  const ext = mimeType?.includes('pdf')
    ? 'pdf'
    : mimeType?.includes('png')
      ? 'png'
      : mimeType?.includes('webp')
        ? 'webp'
        : 'jpg'
  link.download = fileName?.includes('.') ? fileName : `${fileName || 'transport-bill'}.${ext}`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function subscribeAdminEvents(eventNames, onEvent) {
  const token = getAdminToken()
  if (!token || typeof EventSource === 'undefined') {
    return () => {}
  }

  const url = `${API_BASE}/api/admin/events?token=${encodeURIComponent(token)}`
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

  eventNames.forEach((name) => source.addEventListener(name, handler))

  return () => {
    eventNames.forEach((name) => source.removeEventListener(name, handler))
    source.close()
  }
}
