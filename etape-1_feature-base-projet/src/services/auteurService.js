import api from "./api.js"

// Service pour les routes /api/auteurs du backend

// GET /api/auteurs?page=1&limit=10&recherche=hugo
const getAll = (params = {}) => api.get("/auteurs", { params })

// GET /api/auteurs/:id -> auteur avec ses livres
const getById = (id) => api.get(`/auteurs/${id}`)

// POST /api/auteurs (form-data: nom, prenom, nationalite, biographie, photo)
const create = (formData) => api.post("/auteurs", formData)

// PUT /api/auteurs/:id (form-data)
const update = (id, formData) => api.put(`/auteurs/${id}`, formData)

// DELETE /api/auteurs/:id
const remove = (id) => api.delete(`/auteurs/${id}`)

export default { getAll, getById, create, update, remove }
