import api from "./api.js"

// Service pour les routes /api/emprunts du backend (token obligatoire partout)

// GET /api/emprunts?page=1&statut=en cours  (admin / bibliothecaire)
const getAll = (params = {}) => api.get("/emprunts", { params })

// GET /api/emprunts/mes-emprunts (utilisateur connecte)
const getMesEmprunts = (params = {}) => api.get("/emprunts/mes-emprunts", { params })

// GET /api/emprunts/:id (admin / bibliothecaire)
const getById = (id) => api.get(`/emprunts/${id}`)

// POST /api/emprunts  body: { LivreId, dateRetourPrevue? }
const create = (data) => api.post("/emprunts", data)

// PATCH /api/emprunts/:id/retour (admin / bibliothecaire): le livre est rendu
const retour = (id) => api.patch(`/emprunts/${id}/retour`)

// DELETE /api/emprunts/:id (admin)
const remove = (id) => api.delete(`/emprunts/${id}`)

export default { getAll, getMesEmprunts, getById, create, retour, remove }
