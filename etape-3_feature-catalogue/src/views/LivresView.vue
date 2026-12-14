<script setup>
import { onMounted } from "vue"
import { storeToRefs } from "pinia"
import LivreCard from "@/components/LivreCard.vue"
import PaginationBar from "@/components/PaginationBar.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { useLivreStore } from "@/stores/livre.js"
import { useReferenceStore } from "@/stores/reference.js"

// Catalogue: toute la logique (liste, filtres, pagination) est dans le store "livre"
const livreStore = useLivreStore()
const { livres, pagination, filtres, chargement, erreur } = storeToRefs(livreStore)
const reference = useReferenceStore()

onMounted(async () => {
  reference.charger().catch(() => {})
  livreStore.chargerLivres(1)
})

function filtrer() {
  livreStore.chargerLivres(1)
}

function effacer() {
  livreStore.reinitialiserFiltres()
  livreStore.chargerLivres(1)
}
</script>

<template>
  <div class="container py-4">
    <h1 class="titre-serif h2 mb-4">Catalogue</h1>

    <!-- Filtres -->
    <form class="carte p-3 mb-4" @submit.prevent="filtrer">
      <div class="row g-2 align-items-end">
        <div class="col-12 col-md-4">
          <label class="form-label small text-muted mb-1" for="recherche">Titre</label>
          <input id="recherche" v-model="filtres.recherche" type="search" class="form-control" placeholder="Rechercher un titre..." />
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label small text-muted mb-1" for="categorie">Catégorie</label>
          <select id="categorie" v-model="filtres.categorieId" class="form-select" @change="filtrer">
            <option value="">Toutes</option>
            <option v-for="categorie in reference.categories" :key="categorie.id" :value="categorie.id">{{ categorie.nom }}</option>
          </select>
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label small text-muted mb-1" for="auteur">Auteur</label>
          <select id="auteur" v-model="filtres.auteurId" class="form-select" @change="filtrer">
            <option value="">Tous</option>
            <option v-for="auteur in reference.auteurs" :key="auteur.id" :value="auteur.id">{{ auteur.prenom }} {{ auteur.nom }}</option>
          </select>
        </div>
        <div class="col-12 col-md-2 d-flex gap-2">
          <button type="submit" class="btn btn-primary flex-grow-1"><i class="bi bi-search"></i><span class="d-md-none ms-2">Rechercher</span></button>
          <button type="button" class="btn btn-outline-secondary" title="Effacer les filtres" @click="effacer"><i class="bi bi-x-lg"></i></button>
        </div>
      </div>
    </form>

    <div v-if="erreur" class="alert alert-warning">{{ erreur }}</div>
    <ChargementSpinner v-else-if="chargement" />
    <div v-else-if="!livres.length" class="text-center text-muted py-5">
      <i class="bi bi-search fs-1 d-block mb-2"></i>
      Aucun livre ne correspond à votre recherche.
    </div>

    <template v-else>
      <div class="row g-4">
        <div class="col-6 col-md-4 col-lg-3 col-xl-2" v-for="livre in livres" :key="livre.id">
          <LivreCard :livre="livre" />
        </div>
      </div>
      <PaginationBar :pagination="pagination" @changer="livreStore.chargerLivres" />
    </template>
  </div>
</template>
