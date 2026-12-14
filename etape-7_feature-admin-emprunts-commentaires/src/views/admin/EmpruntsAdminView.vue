<script setup>
import { ref, onMounted } from "vue"
import empruntService from "@/services/empruntService.js"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { formatDate, lireErreurApi } from "@/utils/outils.js"

// Gestion des emprunts:
// - READ: liste avec filtre par statut (admin / bibliothecaire)
// - UPDATE: enregistrer le retour d'un livre (admin / bibliothecaire)
// - DELETE: supprimer un emprunt (admin seulement)
// - CREATE: se fait par le membre depuis la page du livre (bouton "Emprunter")
const auth = useAuthStore()
const notification = useNotificationStore()

const emprunts = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const statut = ref("")
const chargement = ref(true)
const aujourdhui = new Date().toISOString().slice(0, 10)

const enRetard = (emprunt) => emprunt.statut === "en cours" && emprunt.dateRetourPrevue < aujourdhui

async function charger(page = 1) {
  chargement.value = true
  try {
    const params = { page, limit: 10 }
    if (statut.value) params.statut = statut.value
    const reponse = await empruntService.getAll(params)
    emprunts.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(() => charger())

async function retour(emprunt) {
  if (!confirm(`Enregistrer le retour de « ${emprunt.Livre?.titre} » ?`)) return
  try {
    await empruntService.retour(emprunt.id)
    notification.succes("Retour enregistré")
    charger(pagination.value.page)
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}

async function supprimer(emprunt) {
  if (!confirm("Supprimer définitivement cet emprunt ?")) return
  try {
    await empruntService.remove(emprunt.id)
    notification.succes("Emprunt supprimé")
    const page = emprunts.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    charger(page)
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}
</script>

<template>
  <div>
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 class="titre-serif h3 mb-0">Emprunts</h1>
      <select v-model="statut" class="form-select w-auto" aria-label="Filtrer par statut" @change="charger(1)">
        <option value="">Tous les statuts</option>
        <option value="en cours">En cours</option>
        <option value="retourne">Retournés</option>
      </select>
    </div>

    <div class="carte">
      <ChargementSpinner v-if="chargement" />
      <p v-else-if="!emprunts.length" class="text-muted text-center p-4 mb-0">Aucun emprunt.</p>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr><th>Livre</th><th>Membre</th><th class="d-none d-md-table-cell">Emprunté le</th><th class="d-none d-sm-table-cell">Retour</th><th>Statut</th><th class="text-end">Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="emprunt in emprunts" :key="emprunt.id">
              <td>
                <RouterLink v-if="emprunt.Livre" :to="`/livres/${emprunt.Livre.id}`" class="text-decoration-none fw-semibold">{{ emprunt.Livre.titre }}</RouterLink>
                <span v-else class="text-muted">Livre supprimé</span>
              </td>
              <td>
                <div>{{ emprunt.User?.prenom }} {{ emprunt.User?.nom }}</div>
                <div class="small text-muted d-none d-lg-block">{{ emprunt.User?.email }}</div>
              </td>
              <td class="d-none d-md-table-cell">{{ formatDate(emprunt.dateEmprunt) }}</td>
              <td class="d-none d-sm-table-cell">
                <template v-if="emprunt.statut === 'retourne'">{{ formatDate(emprunt.dateRetour) }}</template>
                <template v-else>prévu {{ formatDate(emprunt.dateRetourPrevue) }}</template>
              </td>
              <td>
                <span v-if="enRetard(emprunt)" class="badge text-bg-danger">En retard</span>
                <span v-else-if="emprunt.statut === 'en cours'" class="badge text-bg-warning">En cours</span>
                <span v-else class="badge text-bg-success">Retourné</span>
              </td>
              <td class="text-end text-nowrap">
                <button v-if="emprunt.statut === 'en cours'" class="btn btn-sm btn-outline-success me-1" title="Enregistrer le retour" @click="retour(emprunt)">
                  <i class="bi bi-box-arrow-in-left"></i><span class="d-none d-xl-inline ms-1">Retour</span>
                </button>
                <button v-if="auth.estAdmin" class="btn btn-sm btn-outline-danger" title="Supprimer" @click="supprimer(emprunt)">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <PaginationBar :pagination="pagination" @changer="charger" />
  </div>
</template>
