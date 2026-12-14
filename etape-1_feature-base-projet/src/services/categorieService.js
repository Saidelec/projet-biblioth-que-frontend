import api from "./api.js"

// Service pour les routes /api/categories du backend

// GET /api/categories?page=1&limit=10
const getAll = (params = {}) => api.get("/categories", { params })

// GET /api/categories/:id -> categorie avec ses livres
const getById = (id) => api.get(`/categories/${id}`)

// POST /api/categories (form-data: nom, description, image)
const create = (formData) => api.post("/categories", formData)

// PUT /api/categories/:id (form-data)
const update = (id, formData) => api.put(`/categories/${id}`, formData)

// DELETE /api/categories/:id
const remove = (id) => api.delete(`/categories/${id}`)

export default { getAll, getById, create, update, remove }
