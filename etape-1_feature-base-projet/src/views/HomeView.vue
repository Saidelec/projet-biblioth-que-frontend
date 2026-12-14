<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import LivreCard from "@/components/LivreCard.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import livreService from "@/services/livreService.js"
import { useReferenceStore } from "@/stores/reference.js"
import { useLivreStore } from "@/stores/livre.js"
import { useAuthStore } from "@/stores/auth.js"
import { imageUrl } from "@/utils/outils.js"

const router = useRouter()
const reference = useReferenceStore()
const livreStore = useLivreStore()
const auth = useAuthStore()

const livres = ref([])
const totalLivres = ref(0)
const chargement = ref(true)
const erreur = ref("")
const recherche = ref("")

onMounted(async () => {
  try {
    // On charge quelques livres + les categories et auteurs (store "reference")
    const [reponse] = await Promise.all([livreService.getAll({ limit: 8 }), reference.charger()])
    livres.value = reponse.data.data
    totalLivres.value = reponse.data.pagination.total
  } catch {
    erreur.value = "Impossible de joindre l'API. Verifiez que le backend (projet 1) est lance."
  } finally {
    chargement.value = false
  }
})

// Recherche depuis l'accueil -> on remplit le filtre du store et on va au catalogue
function rechercher() {
  livreStore.reinitialiserFiltres()
  livreStore.filtres.recherche = recherche.value.trim()
  router.push("/livres")
}

function voirCategorie(id) {
  livreStore.reinitialiserFiltres()
  livreStore.filtres.categorieId = id
  router.push("/livres")
}
</script>

<template>
  <!-- Bandeau principal -->
  <section class="hero text-white">
    <div class="container py-5">
      <div class="row align-items-center g-4">
        <div class="col-lg-7">
          <p class="text-or text-uppercase fw-semibold small mb-2">Bienvenue à la bibliothèque</p>
          <h1 class="titre-serif display-5 fw-bold mb-3">Trouvez votre prochaine lecture</h1>
          <p class="lead text-white-50 mb-4">
            Parcourez le catalogue, empruntez des livres en un clic et partagez votre avis avec les autres lecteurs.
          </p>
          <form class="d-flex gap-2 recherche" role="search" @submit.prevent="rechercher">
            <input v-model="recherche" class="form-control form-control-lg" type="search"
              placeholder="Titre d'un livre..." aria-label="Rechercher un livre" />
            <button class="btn btn-or btn-lg px-4" type="submit"><i class="bi bi-search"></i></button>
          </form>
        </div>
        <div class="col-lg-5 d-none d-lg-block text-center">
          <i class="bi bi-book-half hero-icone"></i>
        </div>
      </div>
    </div>
  </section>

  <div class="container py-5">
    <div v-if="erreur" class="alert alert-warning"><i class="bi bi-exclamation-triangle me-2"></i>{{ erreur }}</div>
    <ChargementSpinner v-else-if="chargement" />

    <template v-else>
      <!-- Chiffres -->
      <div class="row g-3 mb-5 text-center">
        <div class="col-4">
          <div class="carte p-3"><div class="fs-3 fw-bold">{{ totalLivres }}</div><div class="small text-muted">Livres</div></div>
        </div>
        <div class="col-4">
          <div class="carte p-3"><div class="fs-3 fw-bold">{{ reference.auteurs.length }}</div><div class="small text-muted">Auteurs</div></div>
        </div>
        <div class="col-4">
          <div class="carte p-3"><div class="fs-3 fw-bold">{{ reference.categories.length }}</div><div class="small text-muted">Catégories</div></div>
        </div>
      </div>

      <!-- Categories -->
      <section class="mb-5" v-if="reference.categories.length">
        <h2 class="titre-serif h3 mb-3">Catégories</h2>
        <div class="row g-3">
          <div class="col-6 col-md-4 col-lg-3" v-for="categorie in reference.categories" :key="categorie.id">
            <button class="carte categorie w-100 text-start p-0 overflow-hidden" @click="voirCategorie(categorie.id)">
              <img v-if="categorie.image" :src="imageUrl(categorie.image)" :alt="categorie.nom" class="w-100 categorie-image" />
              <div v-else class="categorie-image d-flex align-items-center justify-content-center bg-vert">
                <i class="bi bi-bookmarks text-or fs-2"></i>
              </div>
              <div class="p-3">
                <div class="fw-semibold">{{ categorie.nom }}</div>
                <div class="small text-muted text-truncate">{{ categorie.description || "Voir les livres" }}</div>
              </div>
            </button>
          </div>
        </div>
      </section>

      <!-- Quelques livres -->
      <section>
        <div class="d-flex justify-content-between align-items-end mb-3">
          <h2 class="titre-serif h3 mb-0">Dans nos rayons</h2>
          <RouterLink to="/livres" class="small">Tout le catalogue <i class="bi bi-arrow-right"></i></RouterLink>
        </div>
        <p v-if="!livres.length" class="text-muted">Aucun livre pour le moment.</p>
        <div class="row g-4">
          <div class="col-6 col-md-4 col-lg-3" v-for="livre in livres" :key="livre.id">
            <LivreCard :livre="livre" />
          </div>
        </div>
      </section>

      <!-- Invitation a s'inscrire -->
      <section v-if="!auth.estConnecte" class="carte p-4 p-md-5 mt-5 text-center">
        <h2 class="titre-serif h3">Envie d'emprunter un livre ?</h2>
        <p class="text-muted">Créez votre compte gratuitement pour emprunter et commenter les livres.</p>
        <RouterLink to="/register" class="btn btn-primary px-4">Créer un compte</RouterLink>
      </section>
    </template>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(135deg, var(--vert) 0%, var(--vert-fonce) 100%);
}
.hero-icone {
  font-size: 12rem;
  color: rgba(244, 236, 216, 0.15);
}
.recherche { max-width: 560px; }
.categorie {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.categorie:hover {
  transform: translateY(-3px);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.08);
}
.categorie-image {
  height: 110px;
  object-fit: cover;
}
</style>
