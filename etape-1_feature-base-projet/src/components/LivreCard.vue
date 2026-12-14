<script setup>
import { imageUrl } from "@/utils/outils.js"

// Carte d'un livre (utilisee dans l'accueil et le catalogue)
defineProps({
  livre: { type: Object, required: true }
})
</script>

<template>
  <RouterLink :to="`/livres/${livre.id}`" class="carte-livre text-decoration-none text-reset d-block h-100">
    <img v-if="livre.couverture" :src="imageUrl(livre.couverture)" :alt="livre.titre" class="couverture shadow-sm" />
    <div v-else class="sans-image shadow-sm">
      <div>
        <i class="bi bi-book fs-2 d-block mb-2 text-or"></i>
        <span class="small">{{ livre.titre }}</span>
      </div>
    </div>
    <div class="pt-2">
      <h3 class="h6 mb-1 titre-livre">{{ livre.titre }}</h3>
      <p class="small text-muted mb-1" v-if="livre.Auteur">{{ livre.Auteur.prenom }} {{ livre.Auteur.nom }}</p>
      <span v-if="livre.Categorie" class="badge rounded-pill text-bg-light border">{{ livre.Categorie.nom }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.carte-livre img, .carte-livre .sans-image {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.carte-livre:hover img, .carte-livre:hover .sans-image {
  transform: translateY(-4px);
  box-shadow: 0 0.75rem 1.5rem rgba(0, 0, 0, 0.15) !important;
}
.titre-livre {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
