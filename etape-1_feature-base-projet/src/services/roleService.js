import api from "./api.js"

// Service pour les routes /api/roles du backend (admin seulement)

// GET /api/roles -> { data: [roles] } (pas de pagination pour les roles)
const getAll = () => api.get("/roles")

// GET /api/roles/:id -> role avec ses utilisateurs
const getById = (id) => api.get(`/roles/${id}`)

// POST /api/roles  body: { titre }
const create = (data) => api.post("/roles", data)

// PUT /api/roles/:id  body: { titre }
const update = (id, data) => api.put(`/roles/${id}`, data)

// DELETE /api/roles/:id
const remove = (id) => api.delete(`/roles/${id}`)

export default { getAll, getById, create, update, remove }
