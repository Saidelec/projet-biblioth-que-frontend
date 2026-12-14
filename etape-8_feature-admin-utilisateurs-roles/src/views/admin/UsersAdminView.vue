<script setup>
import { ref, onMounted } from "vue"
import userService from "@/services/userService.js"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { imageUrl, formatDate, lireErreurApi } from "@/utils/outils.js"

// CRUD des utilisateurs (admin): READ + DELETE ici, CREATE et UPDATE dans UserFormView
const auth = useAuthStore()
const notification = useNotificationStore()

const users = ref([])
const pagination = ref({ total: 0, page: 1, limit: 10, totalPages: 0 })
const chargement = ref(true)

async function charger(page = 1) {
  chargement.value = true
  try {
    const reponse = await userService.getAll({ page, limit: 10 })
    users.value = reponse.data.data
    pagination.value = reponse.data.pagination
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(() => charger())

async function supprimer(user) {
  if (!confirm(`Supprimer l'utilisateur ${user.prenom} ${user.nom} ?`)) return
  try {
    await userService.remove(user.id)
    notification.succes("Utilisateur supprimé")
    const page = users.value.length === 1 && pagination.value.page > 1 ? pagination.value.page - 1 : pagination.value.page
    charger(page)
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}

const couleurRole = (titre) =>
  titre === "admin" ? "text-bg-danger" : titre === "bibliothecaire" ? "text-bg-primary" : "text-bg-secondary"
</script>

<template>
  <div>
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h1 class="titre-serif h3 mb-0">Utilisateurs</h1>
      <RouterLink to="/admin/users/nouveau" class="btn btn-primary"><i class="bi bi-person-plus me-1"></i>Ajouter un utilisateur</RouterLink>
    </div>

    <div class="carte">
      <ChargementSpinner v-if="chargement" />
      <p v-else-if="!users.length" class="text-muted text-center p-4 mb-0">Aucun utilisateur.</p>
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead><tr><th>Utilisateur</th><th class="d-none d-md-table-cell">Email</th><th>Rôles</th><th class="d-none d-lg-table-cell">Inscrit le</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>
                <div class="d-flex align-items-center gap-2">
                  <img v-if="user.photo" :src="imageUrl(user.photo)" class="avatar" alt="" />
                  <span v-else class="avatar">{{ user.prenom[0] }}{{ user.nom[0] }}</span>
                  <span class="fw-semibold">{{ user.prenom }} {{ user.nom }}</span>
                  <span v-if="user.id === auth.user?.id" class="badge text-bg-light border">vous</span>
                </div>
              </td>
              <td class="d-none d-md-table-cell small">{{ user.email }}</td>
              <td>
                <span v-for="role in user.Roles" :key="role.id" class="badge me-1 text-capitalize" :class="couleurRole(role.titre)">{{ role.titre }}</span>
                <span v-if="!user.Roles?.length" class="text-muted small">aucun</span>
              </td>
              <td class="d-none d-lg-table-cell small">{{ formatDate(user.createdAt) }}</td>
              <td class="text-end text-nowrap">
                <RouterLink :to="`/admin/users/${user.id}/modifier`" class="btn btn-sm btn-outline-primary me-1" title="Modifier">
                  <i class="bi bi-pencil"></i>
                </RouterLink>
                <!-- On ne peut pas supprimer son propre compte -->
                <button class="btn btn-sm btn-outline-danger" title="Supprimer" :disabled="user.id === auth.user?.id" @click="supprimer(user)">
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
