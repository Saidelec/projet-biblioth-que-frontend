import { defineStore } from "pinia"
import { ref } from "vue"

// Store pour afficher des messages (toasts) en haut a droite de l'ecran
// Utilisation dans une page: notification.succes("Livre ajoute")
export const useNotificationStore = defineStore("notification", () => {
  const messages = ref([])
  let compteur = 0

  function ajouter(texte, type) {
    const id = ++compteur
    messages.value.push({ id, texte, type })
    // Le message disparait tout seul apres 4 secondes
    setTimeout(() => fermer(id), 4000)
  }

  function fermer(id) {
    messages.value = messages.value.filter((message) => message.id !== id)
  }

  const succes = (texte) => ajouter(texte, "success")
  const erreur = (texte) => ajouter(texte, "danger")
  const info = (texte) => ajouter(texte, "info")

  return { messages, succes, erreur, info, fermer }
})
