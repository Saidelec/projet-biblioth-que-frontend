<script setup>
import { ref, onMounted } from "vue"
import { useAuthStore } from "@/stores/auth.js"
import livreService from "@/services/livreService.js"
import auteurService from "@/services/auteurService.js"
import categorieService from "@/services/categorieService.js"
import empruntService from "@/services/empruntService.js"
import userService from "@/services/userService.js"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { formatDate } from "@/utils/outils.js"

const auth = useAuthStore()

const chiffres = ref([])
const empruntsEnCours = ref([])
const chargement = ref(true)
const aujourdhui = new Date().toISOString().slice(0, 10)

onMounted(async () => {
  try {
    // limit=1: on veut seulement le "total" renvoye par la pagination du backend
    const appels = [
      livreService.getAll({ limit: 1 }),
      auteurService.getAll({ limit: 1 }),
      categorieService.getAll({ limit: 1 }),
      empruntService.getAll({ limit: 5, statut: "en cours" })
    ]
    if (auth.estAdmin) appels.push(userService.getAll({ limit: 1 }))
    const [livres, auteurs, categories, emprunts, users] = await Promise.all(appels)

    chiffres.value = [
      { label: "Livres", total: livres.data.pagination.total, icone: "bi-book", to: "/admin/livres" },
      { label: "Auteurs", total: auteurs.data.pagination.total, icone: "bi-person-lines-fill", to: "/admin/auteurs" },
      { label: "Catégories", total: categories.data.pagination.total, icone: "bi-bookmarks", to: "/admin/categories" },
      { label: "Emprunts en cours", total: emprunts.data.pagination.total, icone: "bi-arrow-left-right", to: "/admin/emprunts" }
    ]
    if (users) chiffres.value.push({ label: "Utilisateurs", total: users.data.pagination.total, icone: "bi-people", to: "/admin/users" })
    empruntsEnCours.value = emprunts.data.data
  } finally {
    chargement.value = false
  }
})
</script>

<template>
  <div>
    <h1 class="titre-serif h3 mb-1">Bonjour {{ auth.user?.prenom }} 👋</h1>
    <p class="text-muted mb-4">Voici un résumé de la bibliothèque.</p>

    <ChargementSpinner v-if="chargement" />
    <template v-else>
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl" v-for="chiffre in chiffres" :key="chiffre.label">
          <RouterLink :to="chiffre.to" class="carte p-3 d-block text-decoration-none text-reset h-100">
            <i class="bi fs-4 text-or" :class="chiffre.icone"></i>
            <div class="fs-3 fw-bold">{{ chiffre.total }}</div>
            <div class="small text-muted">{{ chiffre.label }}</div>
          </RouterLink>
        </div>
      </div>

      <div class="carte p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h2 class="h6 mb-0">Derniers emprunts en cours</h2>
          <RouterLink to="/admin/emprunts" class="small">Tout voir</RouterLink>
        </div>
        <p v-if="!empruntsEnCours.length" class="text-muted small mb-0">Aucun emprunt en cours.</p>
        <div class="table-responsive" v-else>
          <table class="table table-sm mb-0">
            <thead><tr><th>Livre</th><th>Membre</th><th>À rendre le</th></tr></thead>
            <tbody>
              <tr v-for="emprunt in empruntsEnCours" :key="emprunt.id">
                <td>{{ emprunt.Livre?.titre }}</td>
                <td>{{ emprunt.User?.prenom }} {{ emprunt.User?.nom }}</td>
                <td>
                  {{ formatDate(emprunt.dateRetourPrevue) }}
                  <span v-if="emprunt.dateRetourPrevue < aujourdhui" class="badge text-bg-danger ms-1">En retard</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
