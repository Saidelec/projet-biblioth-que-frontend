<script setup>
import { ref, onMounted } from "vue"
import livreService from "@/services/livreService.js"
import { useNotificationStore } from "@/stores/notification.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { imageUrl, lireErreurApi } from "@/utils/outils.js"

// CRUD des livres: READ (liste) + DELETE ici, CREATE et UPDATE dans LivreFormView
const notification = useNotificationStore()

const livres = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const recherche = ref("")
const chargement = ref(true)

async function charger(page = 1) {
  chargement.value = true
  try {
    const params = { page, limit: 10 }
    if (recherche.value.trim()) params.recherche = recherche.value.trim()
    const reponse = await livreService.getAll(params)
    livres.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(() => charger())

async function supprimer(livre) {
  if (!confirm(`Supprimer le livre « ${livre.titre} » ?`)) return
  try {
    await livreService.remove(livre.id)
    notification.succes("Livre supprimé")
    // Si on supprime le dernier livre de la page, on revient a la page precedente
    const page = livres.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    charger(page)
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}
</script>

<template>
  <div>
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 class="titre-serif h3 mb-0">Livres</h1>
      <RouterLink to="/admin/livres/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Ajouter un livre</RouterLink>
    </div>

    <form class="d-flex gap-2 mb-3" @submit.prevent="charger(1)" role="search">
      <input v-model="recherche" type="search" class="form-control" placeholder="Rechercher un titre..." aria-label="Rechercher" />
      <button class="btn btn-outline-primary"><i class="bi bi-search"></i></button>
    </form>

    <div class="carte">
      <ChargementSpinner v-if="chargement" />
      <p v-else-if="!livres.length" class="text-muted text-center p-4 mb-0">Aucun livre.</p>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th></th><th>Titre</th><th class="d-none d-md-table-cell">Auteur</th>
              <th class="d-none d-lg-table-cell">Catégorie</th><th class="d-none d-sm-table-cell">Qté</th><th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="livre in livres" :key="livre.id">
              <td style="width: 60px">
                <img v-if="livre.couverture" :src="imageUrl(livre.couverture)" class="miniature" alt="" />
                <div v-else class="miniature d-flex align-items-center justify-content-center"><i class="bi bi-book text-muted"></i></div>
              </td>
              <td>
                <RouterLink :to="`/livres/${livre.id}`" class="fw-semibold text-decoration-none">{{ livre.titre }}</RouterLink>
                <div class="small text-muted">{{ livre.isbn }}<span v-if="livre.annee"> · {{ livre.annee }}</span></div>
              </td>
              <td class="d-none d-md-table-cell">{{ livre.Auteur?.prenom }} {{ livre.Auteur?.nom }}</td>
              <td class="d-none d-lg-table-cell">{{ livre.Categorie?.nom }}</td>
              <td class="d-none d-sm-table-cell">{{ livre.quantite }}</td>
              <td class="text-end text-nowrap">
                <RouterLink :to="`/admin/livres/${livre.id}/modifier`" class="btn btn-sm btn-outline-primary me-1" title="Modifier">
                  <i class="bi bi-pencil"></i>
                </RouterLink>
                <button class="btn btn-sm btn-outline-danger" title="Supprimer" @click="supprimer(livre)"><i class="bi bi-trash"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <PaginationBar :pagination="pagination" @changer="charger" />
  </div>
</template>
