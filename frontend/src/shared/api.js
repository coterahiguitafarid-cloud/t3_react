// Cliente central de la API.
// En desarrollo usa el proxy de Vite (/api -> localhost:4000).
// En produccion usa VITE_API_URL (la URL del backend desplegado).
const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

const TOKEN_KEY = 'motora_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

// Peticion generica con manejo de JSON, token y errores.
async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  // Adjunta el token solo si existe y la ruta lo necesita.
  const token = getToken()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  // 204 = sin contenido (DELETE).
  if (response.status === 204) return null

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    // Mensajes de validacion de Zod, si vienen.
    const detail = data?.details?.map((d) => d.message).join(' ')
    throw new Error(detail || data?.error || 'Error de conexion con el servidor.')
  }

  return data
}

// --- Endpoints -------------------------------------------------
export const api = {
  // Catalogo
  getMotos: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v != null),
    ).toString()
    return request(`/motorcycles${qs ? `?${qs}` : ''}`, { auth: false })
  },
  getMoto: (idOrSlug) => request(`/motorcycles/${idOrSlug}`, { auth: false }),
  getBrands: () => request('/brands', { auth: false }),
  getCategories: () => request('/categories', { auth: false }),

  // Autenticacion
  signup: (body) => request('/auth/signup', { method: 'POST', body, auth: false }),
  login: (body) => request('/auth/login', { method: 'POST', body, auth: false }),
  me: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/me', { method: 'PATCH', body }),

  // Favoritos
  getFavorites: () => request('/favorites'),
  addFavorite: (motoId) => request(`/favorites/${motoId}`, { method: 'POST' }),
  removeFavorite: (motoId) => request(`/favorites/${motoId}`, { method: 'DELETE' }),

  // Cotizaciones y contacto
  createQuote: (body) => request('/quotes', { method: 'POST', body }),
  createContactMessage: (body) => request('/contact', { method: 'POST', body, auth: false }),
}
