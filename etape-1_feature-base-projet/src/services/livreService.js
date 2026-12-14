import api from "./api.js"

// Service pour les routes /api/livres du backend

// GET /api/livres?page=1&limit=12&recherche=...&categorieId=...&auteurId=...
const getAll = (params = {}) => api.get("/livres", { params })

// GET /api/livres/:id -> { data: livre (avec categorie, auteur, commentaires), disponibles }
const getById = (id) => api.get(`/livres/${id}`)

// POST /api/livres (form-data: titre, isbn, annee, resume, quantite, CategorieId, AuteurId, couverture)
const create = (formData) => api.post("/livres", formData)

// PUT /api/livres/:id (form-data)
const update = (id, formData) => api.put(`/livres/${id}`, formData)

// DELETE /api/livres/:id
const remove = (id) => api.delete(`/livres/${id}`)

export default { getAll, getById, create, update, remove }
