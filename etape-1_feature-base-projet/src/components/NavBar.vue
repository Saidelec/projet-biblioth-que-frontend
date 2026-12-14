<script setup>
import { ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import { imageUrl } from "@/utils/outils.js"

const auth = useAuthStore()
const notification = useNotificationStore()
const route = useRoute()
const router = useRouter()

// Menu "hamburger" ouvert ou ferme (sur telephone)
const menuOuvert = ref(false)
// Petit menu de l'utilisateur connecte
const menuUser = ref(false)

// Fermer les menus quand on change de page
watch(() => route.fullPath, () => {
  menuOuvert.value = false
  menuUser.value = false
})

function deconnexion() {
  auth.logout()
  notification.info("Vous etes deconnecte")
  router.push({ name: "accueil" })
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-vert shadow-sm sticky-top">
    <div class="container">
      <RouterLink class="navbar-brand titre-serif d-flex align-items-center gap-2" to="/">
        <i class="bi bi-book-half text-or fs-4"></i>
        Bibliothèque
      </RouterLink>

      <!-- Bouton hamburger (visible seulement sur petit ecran) -->
      <button class="navbar-toggler" type="button" aria-label="Ouvrir le menu"
        :aria-expanded="menuOuvert" @click="menuOuvert = !menuOuvert">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" :class="{ show: menuOuvert }">
        <!-- Liens a gauche -->
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/" exact-active-class="active">Accueil</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/livres" active-class="active">Catalogue</RouterLink>
          </li>
          <li class="nav-item" v-if="auth.estConnecte">
            <RouterLink class="nav-link" to="/profil" active-class="active">Mes emprunts</RouterLink>
          </li>
          <!-- Visible seulement pour admin et bibliothecaire -->
          <li class="nav-item" v-if="auth.estGestionnaire">
            <RouterLink class="nav-link" to="/admin" active-class="active">
              <i class="bi bi-speedometer2 me-1"></i>Gestion
            </RouterLink>
          </li>
        </ul>

        <!-- A droite: connexion / inscription OU l'utilisateur connecte -->
        <div v-if="!auth.estConnecte" class="d-flex gap-2 pb-2 pb-lg-0">
          <RouterLink class="btn btn-outline-light btn-sm" to="/login">Connexion</RouterLink>
          <RouterLink class="btn btn-or btn-sm" to="/register">Inscription</RouterLink>
        </div>

        <div v-else class="position-relative pb-2 pb-lg-0">
          <button class="btn btn-link nav-link text-white d-flex align-items-center gap-2 p-0"
            @click="menuUser = !menuUser">
            <img v-if="auth.user.photo" :src="imageUrl(auth.user.photo)" class="avatar" alt="" style="width:32px;height:32px" />
            <span v-else class="avatar" style="width:32px;height:32px">{{ auth.user.prenom?.[0] }}</span>
            <span>{{ auth.nomComplet }}</span>
            <i class="bi bi-chevron-down small"></i>
          </button>

          <ul class="dropdown-menu dropdown-menu-end" :class="{ show: menuUser }" style="right:0; left:auto">
            <li class="dropdown-header text-capitalize">{{ auth.roles.join(", ") }}</li>
            <li><RouterLink class="dropdown-item" to="/profil"><i class="bi bi-person me-2"></i>Mon profil</RouterLink></li>
            <li><hr class="dropdown-divider" /></li>
            <li>
              <button class="dropdown-item text-danger" @click="deconnexion">
                <i class="bi bi-box-arrow-right me-2"></i>Déconnexion
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </nav>
</template>
