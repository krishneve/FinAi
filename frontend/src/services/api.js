import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authApi = {
  register: (data)  => api.post('/auth/register', data),
  login:    (email, password) => {
    const form = new URLSearchParams()
    form.append('username', email)
    form.append('password', password)
    return api.post('/auth/login', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
  },
  me: () => api.get('/auth/me')
}

// Transactions
export const txApi = {
  upload:   (file)   => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/transactions/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getAll:   (params) => api.get('/transactions/', { params }),
  summary:  ()       => api.get('/transactions/summary'),
  add:      (data)   => api.post('/transactions/add', data),
  delete:   (id)     => api.delete(`/transactions/${id}`),
  deleteAll:()       => api.delete('/transactions/all/clear'),
}

// ML
export const mlApi = {
  forecast: () => api.get('/ml/forecast'),
  tips:     () => api.get('/ml/tips')
}

// Dashboard
export const dashApi = {
  stats: () => api.get('/dashboard/stats')
}

// Budgets
export const budgetApi = {
  set:    (data)  => api.post('/budgets/', data),
  get:    (month) => api.get(`/budgets/${month}`),
  delete: (id)    => api.delete(`/budgets/${id}`)
}

export default api
