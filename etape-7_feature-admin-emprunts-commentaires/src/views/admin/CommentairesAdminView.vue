<script setup>
import { ref, onMounted } from "vue"
import commentaireService from "@/services/commentaireService.js"
import { useNotificationStore } from "@/stores/notification.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import EtoilesNote from "@/components/EtoilesNote.vue"
import { formatDate, lireErreurApi } from "@/utils/outils.js"

// Moderation des commentaires (admin):
// - READ: tous les commentaires
// - DELETE: l'admin peut supprimer n'importe quel commentaire
// - CREATE / UPDATE: faits par les membres sur la page du livre
const notification = useNotificationStore()

const commentaires = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const chargement = ref(true)

async function charger(page = 1) {
  chargement.value = true
  try {
    const reponse = await commentaireService.getAll({ page, limit: 10 })
    commentaires.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(() => charger())

async function supprimer(commentaire) {
  if (!confirm("Supprimer ce commentaire ?")) return
  try {
    await commentaireService.remove(commentaire.id)
    notification.succes("Commentaire supprimé")
    const page = commentaires.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    charger(page)
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}
</script>

<template>
  <div>
    <h1 class="titre-serif h3 mb-3">Commentaires</h1>

    <ChargementSpinner v-if="chargement" />
    <p v-else-if="!commentaires.length" class="carte text-muted text-center p-4">Aucun commentaire.</p>

    <div v-else>
      <div v-for="commentaire in commentaires" :key="commentaire.id" class="carte p-3 mb-2">
        <div class="d-flex justify-content-between gap-2">
          <div class="min-w-0">
            <strong>{{ commentaire.User?.prenom }} {{ commentaire.User?.nom }}</strong>
            <span class="text-muted small"> sur </span>
            <RouterLink v-if="commentaire.Livre" :to="`/livres/${commentaire.Livre.id}`" class="text-decoration-none">{{ commentaire.Livre.titre }}</RouterLink>
            <div class="small text-muted"><EtoilesNote :model-value="commentaire.note" /> · {{ formatDate(commentaire.createdAt) }}</div>
          </div>
          <button class="btn btn-sm btn-outline-danger align-self-start" title="Supprimer" @click="supprimer(commentaire)"><i class="bi bi-trash"></i></button>
        </div>
        <p v-if="commentaire.texte" class="mb-0 mt-2 small">{{ commentaire.texte }}</p>
      </div>
    </div>
    <PaginationBar :pagination="pagination" @changer="charger" />
  </div>
</template>
