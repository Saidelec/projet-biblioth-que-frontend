import { defineStore } from "pinia"
import { ref } from "vue"
import categorieService from "@/services/categorieService.js"
import auteurService from "@/services/auteurService.js"

// Store des donnees "de reference": la liste des categories et des auteurs.
// Elles servent dans plusieurs pages (menus deroulants, filtres du catalogue, accueil)
// donc on les charge UNE fois et on les partage.
export const useReferenceStore = defineStore("reference", () => {
  const categories = ref([])
  const auteurs = ref([])
  const chargees = ref(false)

  // force = true pour recharger apres un ajout / une modification / une suppression
  async function charger(force = false) {
    if (chargees.value && !force) return
    // limit=100: le maximum accepte par la pagination du backend
    const [repCategories, repAuteurs] = await Promise.all([
      categorieService.getAll({ limit: 100 }),
      auteurService.getAll({ limit: 100 })
    ])
    categories.value = repCategories.data.data
    auteurs.value = repAuteurs.data.data
    chargees.value = true
  }

  return { categories, auteurs, chargees, charger }
})
