<script setup>
import { ref, onMounted } from "vue"
import auteurService from "@/services/auteurService.js"
import { useNotificationStore } from "@/stores/notification.js"
import { useReferenceStore } from "@/stores/reference.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { imageUrl, lireErreurApi } from "@/utils/outils.js"

// CRUD des auteurs: READ (liste) + DELETE ici, CREATE et UPDATE dans AuteurFormView
const notification = useNotificationStore()
const reference = useReferenceStore()

const auteurs = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const recherche = ref("")
const chargement = ref(true)

async function charger(page = 1) {
  chargement.value = true
  try {
    const params = { page, limit: 10 }
    if (recherche.value.trim()) params.recherche = recherche.value.trim()
    const reponse = await auteurService.getAll(params)
    auteurs.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(() => charger())

async function supprimer(auteur) {
  if (!confirm(`Supprimer l'auteur ${auteur.prenom} ${auteur.nom} ?`)) return
  try {
    await auteurService.remove(auteur.id)
    notification.succes("Auteur supprimé")
    reference.charger(true) // mettre a jour la liste partagee des auteurs
    const page = auteurs.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    charger(page)
  } catch (error) {
    // ex: "Impossible: cet auteur a 2 livre(s)"
    notification.erreur(lireErreurApi(error).message)
  }
}
</script>

<template>
  <div>
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 class="titre-serif h3 mb-0">Auteurs</h1>
      <RouterLink to="/admin/auteurs/nouveau" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Ajouter un auteur</RouterLink>
    </div>

    <form class="d-flex gap-2 mb-3" @submit.prevent="charger(1)" role="search">
      <input v-model="recherche" type="search" class="form-control" placeholder="Rechercher par nom ou prénom..." aria-label="Rechercher" />
      <button class="btn btn-outline-primary"><i class="bi bi-search"></i></button>
    </form>

    <div class="carte">
      <ChargementSpinner v-if="chargement" />
      <p v-else-if="!auteurs.length" class="text-muted text-center p-4 mb-0">Aucun auteur.</p>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead><tr><th>Auteur</th><th class="d-none d-md-table-cell">Nationalité</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="auteur in auteurs" :key="auteur.id">
              <td>
                <div class="d-flex align-items-center gap-2">
                  <img v-if="auteur.photo" :src="imageUrl(auteur.photo)" class="avatar" alt="" />
                  <span v-else class="avatar">{{ auteur.prenom[0] }}{{ auteur.nom[0] }}</span>
                  <span class="fw-semibold">{{ auteur.prenom }} {{ auteur.nom }}</span>
                </div>
              </td>
              <td class="d-none d-md-table-cell">{{ auteur.nationalite || "—" }}</td>
              <td class="text-end text-nowrap">
                <RouterLink :to="`/admin/auteurs/${auteur.id}/modifier`" class="btn btn-sm btn-outline-primary me-1" title="Modifier">
                  <i class="bi bi-pencil"></i>
                </RouterLink>
                <button class="btn btn-sm btn-outline-danger" title="Supprimer" @click="supprimer(auteur)"><i class="bi bi-trash"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <PaginationBar :pagination="pagination" @changer="charger" />
  </div>
</template>
