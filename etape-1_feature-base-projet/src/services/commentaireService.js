import api from "./api.js"

// Service pour les routes /api/commentaires du backend

// GET /api/commentaires?page=1&livreId=3
const getAll = (params = {}) => api.get("/commentaires", { params })

// GET /api/commentaires/:id
const getById = (id) => api.get(`/commentaires/${id}`)

// POST /api/commentaires  body: { LivreId, note, texte }  (connecte)
const create = (data) => api.post("/commentaires", data)

// PUT /api/commentaires/:id  body: { note, texte }  (seulement son propre commentaire)
const update = (id, data) => api.put(`/commentaires/${id}`, data)

// DELETE /api/commentaires/:id  (son propre commentaire ou admin)
const remove = (id) => api.delete(`/commentaires/${id}`)

export default { getAll, getById, create, update, remove }
