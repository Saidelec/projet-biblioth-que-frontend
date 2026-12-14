import api from "./api.js"

// Service pour les routes /api/auth du backend

// POST /api/auth/register (form-data car on peut envoyer une photo)
const register = (formData) => api.post("/auth/register", formData)

// POST /api/auth/login  body: { email, mdp }  -> renvoie { data: user, token }
const login = (email, mdp) => api.post("/auth/login", { email, mdp })

// GET /api/auth/profil (token obligatoire) -> utilisateur + ses roles
const profil = () => api.get("/auth/profil")

export default { register, login, profil }
