import { defineStore } from "pinia"
import { ref, reactive } from "vue"
import livreService from "@/services/livreService.js"

// Store du catalogue de livres: liste, filtres et pagination.
// Comme les filtres sont dans le store, on les retrouve tels quels
// quand on revient au catalogue apres avoir consulte un livre.
export const useLivreStore = defineStore("livre", () => {
  const livres = ref([])
  const pagination = ref({ total: 0, page: 1, limit: 12, totalPages: 0 })
  const filtres = reactive({ recherche: "", categorieId: "", auteurId: "" })
  const chargement = ref(false)
  const erreur = ref("")

  async function chargerLivres(page = 1) {
    chargement.value = true
    erreur.value = ""
    try {
      // On n'envoie que les filtres remplis
      const params = { page, limit: pagination.value.limit }
      if (filtres.recherche) params.recherche = filtres.recherche
      if (filtres.categorieId) params.categorieId = filtres.categorieId
      if (filtres.auteurId) params.auteurId = filtres.auteurId

      const reponse = await livreService.getAll(params)
      livres.value = reponse.data.data
      pagination.value = reponse.data.pagination
    } catch {
      erreur.value = "Impossible de charger les livres. Le backend est-il lance ?"
    } finally {
      chargement.value = false
    }
  }

  function reinitialiserFiltres() {
    filtres.recherche = ""
    filtres.categorieId = ""
    filtres.auteurId = ""
  }

  return { livres, pagination, filtres, chargement, erreur, chargerLivres, reinitialiserFiltres }
})
