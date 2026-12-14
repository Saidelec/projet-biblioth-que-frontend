<script setup>
import { onMounted } from "vue"
import NavBar from "@/components/NavBar.vue"
import AppFooter from "@/components/AppFooter.vue"
import AppToasts from "@/components/AppToasts.vue"
import { useAuthStore } from "@/stores/auth.js"

const auth = useAuthStore()

// Au demarrage du site: si un token est deja garde, on recharge le profil
// (pour avoir les roles a jour, ou deconnecter si le token a expire)
onMounted(() => {
  auth.rafraichirProfil()
})
</script>

<template>
  <NavBar />
  <main>
    <!-- Ici s'affiche la page qui correspond a l'adresse (voir router/index.js) -->
    <RouterView />
  </main>
  <AppFooter />
  <AppToasts />
</template>
