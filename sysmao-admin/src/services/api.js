import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'https://drikamodas-estoque-production.up.railway.app'

const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) { localStorage.removeItem('admin_token'); window.location.href = '/login' }
  return Promise.reject(err)
})

export const adminLogin  = (u, p) => { const f = new URLSearchParams(); f.append('username',u); f.append('password',p); return api.post('/admin/login', f, {headers:{'Content-Type':'application/x-www-form-urlencoded'}}).then(r=>r.data) }
export const getStats    = ()     => api.get('/admin/stats').then(r=>r.data)
export const getEmpresas = ()     => api.get('/admin/empresas').then(r=>r.data)
export const getEmpresa  = id     => api.get(`/admin/empresas/${id}`).then(r=>r.data)
export const updateEmpresa = (id,d) => api.patch(`/admin/empresas/${id}`,d).then(r=>r.data)
export const deleteEmpresa = id   => api.delete(`/admin/empresas/${id}`)
export default api
