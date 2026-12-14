<script setup>
import { ref, onMounted } from "vue"
import { useAuthStore } from "@/stores/auth.js"
import empruntService from "@/services/empruntService.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { imageUrl, formatDate } from "@/utils/outils.js"

const auth = useAuthStore()

const emprunts = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const chargement = ref(true)
const erreur = ref("")

const aujourdhui = new Date().toISOString().slice(0, 10)
// Un emprunt est en retard s'il n'est pas rendu et que la date prevue est passee
const enRetard = (emprunt) => emprunt.statut === "en cours" && emprunt.dateRetourPrevue < aujourdhui

async function chargerEmprunts(page = 1) {
  chargement.value = true
  try {
    const reponse = await empruntService.getMesEmprunts({ page, limit: 10 })
    emprunts.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch {
    erreur.value = "Impossible de charger vos emprunts."
  } finally {
    chargement.value = false
  }
}

onMounted(() => {
  auth.rafraichirProfil()
  chargerEmprunts()
})
</script>

<template>
  <div class="container py-4">
    <div class="row g-4">
      <!-- Carte du profil -->
      <div class="col-lg-4">
        <div class="carte p-4 text-center">
          <img v-if="auth.user?.photo" :src="imageUrl(auth.user.photo)" class="avatar mb-3" style="width:96px;height:96px" alt="Photo de profil" />
          <span v-else class="avatar mb-3 fs-2" style="width:96px;height:96px">{{ auth.user?.prenom?.[0] }}</span>
          <h1 class="titre-serif h4 mb-1">{{ auth.nomComplet }}</h1>
          <p class="text-muted small mb-2">{{ auth.user?.email }}</p>
          <div class="d-flex justify-content-center gap-1 flex-wrap mb-3">
            <span v-for="role in auth.roles" :key="role" class="badge text-bg-light border text-capitalize">{{ role }}</span>
          </div>
          <dl class="row small text-start mb-0">
            <dt class="col-6 text-muted fw-normal">Date de naissance</dt><dd class="col-6">{{ formatDate(auth.user?.naissance) }}</dd>
            <dt class="col-6 text-muted fw-normal">Membre depuis</dt><dd class="col-6">{{ formatDate(auth.user?.createdAt) }}</dd>
          </dl>
        </div>
      </div>

      <!-- Mes emprunts -->
      <div class="col-lg-8">
        <h2 class="titre-serif h4 mb-3">Mes emprunts</h2>
        <div v-if="erreur" class="alert alert-warning">{{ erreur }}</div>
        <ChargementSpinner v-else-if="chargement" />
        <div v-else-if="!emprunts.length" class="carte p-4 text-center text-muted">
          Vous n'avez encore emprunté aucun livre.
          <div class="mt-2"><RouterLink to="/livres" class="btn btn-primary btn-sm">Parcourir le catalogue</RouterLink></div>
        </div>

        <template v-else>
          <div v-for="emprunt in emprunts" :key="emprunt.id" class="carte p-3 mb-2 d-flex gap-3 align-items-center">
            <img v-if="emprunt.Livre?.couverture" :src="imageUrl(emprunt.Livre.couverture)" class="miniature" alt="" />
            <div v-else class="miniature d-flex align-items-center justify-content-center"><i class="bi bi-book text-muted"></i></div>
            <div class="flex-grow-1 min-w-0">
              <RouterLink v-if="emprunt.Livre" :to="`/livres/${emprunt.Livre.id}`" class="fw-semibold text-decoration-none">{{ emprunt.Livre.titre }}</RouterLink>
              <span v-else class="text-muted">Livre supprimé</span>
              <div class="small text-muted">
                Emprunté le {{ formatDate(emprunt.dateEmprunt) }} ·
                <template v-if="emprunt.statut === 'retourne'">rendu le {{ formatDate(emprunt.dateRetour) }}</template>
                <template v-else>à rendre le {{ formatDate(emprunt.dateRetourPrevue) }}</template>
              </div>
            </div>
            <span v-if="enRetard(emprunt)" class="badge text-bg-danger">En retard</span>
            <span v-else-if="emprunt.statut === 'en cours'" class="badge text-bg-warning">En cours</span>
            <span v-else class="badge text-bg-success">Retourné</span>
          </div>
          <PaginationBar :pagination="pagination" @changer="chargerEmprunts" />
        </template>
      </div>
    </div>
  </div>
</template>
