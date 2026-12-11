import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({ baseURL: API_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && !config.url.includes('auth/login')) config.headers.Authorization = `Token ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('auth/login')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

/** Turn a DRF error response into a readable message. */
export function errorMessage(err) {
  const d = err?.response?.data
  if (!d) return err?.message || 'Something went wrong.'
  if (typeof d === 'string') return d
  if (d.detail) return Array.isArray(d.detail) ? d.detail.join(' ') : d.detail
  return Object.entries(d)
    .map(([k, v]) => {
      const msg = Array.isArray(v) ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : x)).join(' ') : v
      return k === 'non_field_errors' ? msg : `${k}: ${msg}`
    })
    .join(' | ')
}

export default api
