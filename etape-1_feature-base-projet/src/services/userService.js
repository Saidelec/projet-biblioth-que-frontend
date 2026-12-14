import api from "./api.js"

// Service pour les routes /api/users du backend (admin seulement)
// Remarque: pour CREER un utilisateur on passe par authService.register

// GET /api/users?page=1&limit=10 -> utilisateurs avec leurs roles
const getAll = (params = {}) => api.get("/users", { params })

// GET /api/users/:id
const getById = (id) => api.get(`/users/${id}`)

// PUT /api/users/:id (form-data: nom, prenom, naissance, email, mdp?, photo?)
const update = (id, formData) => api.put(`/users/${id}`, formData)

// PUT /api/users/:id/roles  body: { roles: [1, 2] }
const setRoles = (id, roles) => api.put(`/users/${id}/roles`, { roles })

// DELETE /api/users/:id
const remove = (id) => api.delete(`/users/${id}`)

export default { getAll, getById, update, setRoles, remove }
