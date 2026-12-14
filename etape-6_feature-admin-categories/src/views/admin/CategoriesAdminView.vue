<script setup>
import { ref, onMounted } from "vue"
import categorieService from "@/services/categorieService.js"
import { useNotificationStore } from "@/stores/notification.js"
import { useReferenceStore } from "@/stores/reference.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { imageUrl, lireErreurApi } from "@/utils/outils.js"

// CRUD des categories: READ (liste) + DELETE ici, CREATE et UPDATE dans CategorieFormView
const notification = useNotificationStore()
const reference = useReferenceStore()

const categories = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const chargement = ref(true)

async function charger(page = 1) {
  chargement.value = true
  try {
    const reponse = await categorieService.getAll({ page, limit: 10 })
    categories.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(() => charger())

async function supprimer(categorie) {
  if (!confirm(`Supprimer la catégorie « ${categorie.nom} » ?`)) return
  try {
    await categorieService.remove(categorie.id)
    notification.succes("Catégorie supprimée")
    reference.charger(true)
    const page = categories.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    charger(page)
  } catch (error) {
    // ex: "Impossible: cette categorie contient 3 livre(s)"
    notification.erreur(lireErreurApi(error).message)
  }
}
</script>

<template>
  <div>
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 class="titre-serif h3 mb-0">Catégories</h1>
      <RouterLink to="/admin/categories/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Ajouter une catégorie</RouterLink>
    </div>

    <div class="carte">
      <ChargementSpinner v-if="chargement" />
      <p v-else-if="!categories.length" class="text-muted text-center p-4 mb-0">Aucune catégorie.</p>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead><tr><th></th><th>Nom</th><th class="d-none d-md-table-cell">Description</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="categorie in categories" :key="categorie.id">
              <td style="width: 60px">
                <img v-if="categorie.image" :src="imageUrl(categorie.image)" class="avatar rounded" alt="" />
                <span v-else class="avatar rounded"><i class="bi bi-bookmarks"></i></span>
              </td>
              <td class="fw-semibold">{{ categorie.nom }}</td>
              <td class="d-none d-md-table-cell text-muted small text-truncate" style="max-width: 320px">{{ categorie.description || "—" }}</td>
              <td class="text-end text-nowrap">
                <RouterLink :to="`/admin/categories/${categorie.id}/modifier`" class="btn btn-sm btn-outline-primary me-1" title="Modifier">
                  <i class="bi bi-pencil"></i>
                </RouterLink>
                <button class="btn btn-sm btn-outline-danger" title="Supprimer" @click="supprimer(categorie)"><i class="bi bi-trash"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <PaginationBar :pagination="pagination" @changer="charger" />
  </div>
</template>
