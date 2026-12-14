import { defineStore } from "pinia"
import { ref, computed } from "vue"
import authService from "@/services/authService.js"

// Store Pinia de l'authentification (Composition API: ref + computed + fonctions)
// Il garde en memoire l'utilisateur connecte, son token et ses roles
// pour que TOUTES les pages (navbar, router, admin...) y aient acces.
export const useAuthStore = defineStore("auth", () => {
  // ----- STATE (les donnees) -----
  // On relit le localStorage pour rester connecte apres un rafraichissement de la page
  const token = ref(localStorage.getItem("token"))
  const user = ref(JSON.parse(localStorage.getItem("user") || "null"))

  // ----- GETTERS (valeurs calculees) -----
  const estConnecte = computed(() => !!token.value && !!user.value)
  // Le profil renvoie les roles dans user.Roles: [{ id, titre }]
  const roles = computed(() => (user.value?.Roles || []).map((role) => role.titre))
  const estAdmin = computed(() => roles.value.includes("admin"))
  // Gestionnaire = admin OU bibliothecaire (peut gerer livres, auteurs, categories, emprunts)
  const estGestionnaire = computed(() => estAdmin.value || roles.value.includes("bibliothecaire"))
  const nomComplet = computed(() => (user.value ? `${user.value.prenom} ${user.value.nom}` : ""))

  // Verifier si l'utilisateur a au moins un des roles demandes
  const aUnRole = (listeRoles) => listeRoles.some((role) => roles.value.includes(role))

  // ----- ACTIONS -----
  function sauvegarder(nouveauToken, nouvelUser) {
    token.value = nouveauToken
    user.value = nouvelUser
    localStorage.setItem("token", nouveauToken)
    localStorage.setItem("user", JSON.stringify(nouvelUser))
  }

  // Connexion: 1) login -> token   2) profil -> utilisateur AVEC ses roles
  // (la route /login ne renvoie pas les roles, c'est pour ca qu'on appelle /profil)
  async function login(email, mdp) {
    const reponse = await authService.login(email, mdp)
    localStorage.setItem("token", reponse.data.token) // necessaire pour l'appel suivant
    token.value = reponse.data.token
    const profil = await authService.profil()
    sauvegarder(reponse.data.token, profil.data.data)
  }

  // Inscription puis connexion automatique
  async function register(formData, email, mdp) {
    await authService.register(formData)
    await login(email, mdp)
  }

  // Recharger le profil (ex: au demarrage du site, pour avoir les roles a jour)
  async function rafraichirProfil() {
    if (!token.value) return
    try {
      const profil = await authService.profil()
      sauvegarder(token.value, profil.data.data)
    } catch {
      logout()
    }
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem("token")
    localStorage.removeItem("user")
  }

  return {
    token, user,
    estConnecte, roles, estAdmin, estGestionnaire, nomComplet,
    aUnRole, login, register, rafraichirProfil, logout
  }
})
