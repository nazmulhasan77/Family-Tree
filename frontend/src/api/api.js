import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.params = config.params || {}
    config.params.token = token
  }
  return config
})

// Auth APIs
export const authAPI = {
  register: (email, username, password) =>
    api.post('/auth/register', { email, username, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
}

// Family APIs
export const familyAPI = {
  create: (name) =>
    api.post('/family/create', { name }),
  list: () =>
    api.get('/family/list'),
  get: (familyId) =>
    api.get(`/family/${familyId}`),
  delete: (familyId) =>
    api.delete(`/family/${familyId}`),
}

// Person APIs
export const personAPI = {
  add: (familyId, personData) =>
    api.post(`/person/${familyId}/add`, personData),
  list: (familyId) =>
    api.get(`/person/${familyId}/list`),
  get: (familyId, personId) =>
    api.get(`/person/${familyId}/${personId}`),
  update: (familyId, personId, personData) =>
    api.put(`/person/${familyId}/${personId}`, personData),
  delete: (familyId, personId) =>
    api.delete(`/person/${familyId}/${personId}`),
  uploadPhoto: (familyId, personId, file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post(`/person/${familyId}/${personId}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  search: (familyId, params) =>
    api.get(`/person/${familyId}`, { params }),
}

// Relationship APIs
export const relationshipAPI = {
  add: (familyId, personId, relationData) =>
    api.post(`/relation/${familyId}/add?primary_person_id=${personId}`, relationData),
  get: (familyId, personId) =>
    api.get(`/relation/${familyId}/${personId}`),
  delete: (familyId, relationshipId) =>
    api.delete(`/relation/${familyId}/${relationshipId}`),
}

// Tree APIs
export const treeAPI = {
  getFamily: (familyId) =>
    api.get(`/tree/${familyId}`),
  getPerson: (familyId, personId) =>
    api.get(`/tree/${familyId}/${personId}`),
}

export default api
