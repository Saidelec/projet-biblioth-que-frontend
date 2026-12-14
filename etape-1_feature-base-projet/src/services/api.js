import axios from "axios"

// Adresse du backend (projet 1). Modifiable dans le fichier .env
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

// Instance axios commune a tous les services
// Toutes les requetes commencent par http://localhost:5000/api
const api = axios.create({
  baseURL: `${API_URL}/api`
})

// 1- Intercepteur de REQUETE: ajouter le token a chaque requete
//    C'est l'equivalent de l'onglet "Authorization > Bearer Token" dans Postman
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 2- Intercepteur de REPONSE: si le token est expire ou invalide (401),
//    on deconnecte l'utilisateur et on le renvoie vers la page de connexion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const avaitUnToken = error.config?.headers?.Authorization
    if (error.response?.status === 401 && avaitUnToken) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      window.location.href = "/login?expire=1"
    }
    return Promise.reject(error)
  }
)

export default api
