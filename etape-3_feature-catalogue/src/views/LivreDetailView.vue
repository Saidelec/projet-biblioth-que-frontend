<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue"
import { useRouter } from "vue-router"
import livreService from "@/services/livreService.js"
import empruntService from "@/services/empruntService.js"
import commentaireService from "@/services/commentaireService.js"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import { useLivreStore } from "@/stores/livre.js"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import EtoilesNote from "@/components/EtoilesNote.vue"
import { imageUrl, formatDate, lireErreurApi, dansNJours } from "@/utils/outils.js"
import { requis, longueurMax, dateFuture, valider, estValide } from "@/utils/validations.js"

// L'id vient de l'adresse /livres/:id (props: true dans le router)
const props = defineProps({ id: { type: String, required: true } })

const router = useRouter()
const auth = useAuthStore()
const notification = useNotificationStore()
const livreStore = useLivreStore()

const livre = ref(null)
const disponibles = ref(0)
const chargement = ref(true)
const introuvable = ref(false)

// ---------- Chargement du livre ----------
async function charger() {
  chargement.value = true
  introuvable.value = false
  try {
    const reponse = await livreService.getById(props.id)
    livre.value = reponse.data.data
    disponibles.value = reponse.data.disponibles
  } catch {
    introuvable.value = true
  } finally {
    chargement.value = false
  }
}
onMounted(charger)
watch(() => props.id, charger)

// Commentaires du plus recent au plus ancien
const commentaires = computed(() =>
  [...(livre.value?.Commentaires || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
)
const moyenne = computed(() => {
  if (!commentaires.value.length) return 0
  const total = commentaires.value.reduce((somme, c) => somme + c.note, 0)
  return Math.round((total / commentaires.value.length) * 10) / 10
})
const dejaCommente = computed(() => commentaires.value.some((c) => c.UserId === auth.user?.id))

// ---------- Emprunter ----------
const dateRetour = ref(dansNJours(14))
const erreurDate = ref("")
const envoiEmprunt = ref(false)

async function emprunter() {
  erreurDate.value = valider(requis(dateRetour.value, "La date de retour"), dateFuture(dateRetour.value))
  if (erreurDate.value) return

  envoiEmprunt.value = true
  try {
    await empruntService.create({ LivreId: livre.value.id, dateRetourPrevue: dateRetour.value })
    notification.succes(`Vous avez emprunté « ${livre.value.titre} »`)
    disponibles.value--
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    envoiEmprunt.value = false
  }
}

// ---------- Ajouter / modifier un commentaire ----------
const formCommentaire = reactive({ note: 0, texte: "" })
const erreursCommentaire = reactive({ note: "", texte: "" })
const idEnModification = ref(null) // null = ajout, sinon id du commentaire modifie
const envoiCommentaire = ref(false)

function validerCommentaire() {
  erreursCommentaire.note = formCommentaire.note < 1 || formCommentaire.note > 5 ? "Choisissez une note de 1 à 5 étoiles" : ""
  erreursCommentaire.texte = longueurMax(formCommentaire.texte, 1000)
  return estValide(erreursCommentaire)
}

function commencerModification(commentaire) {
  idEnModification.value = commentaire.id
  formCommentaire.note = commentaire.note
  formCommentaire.texte = commentaire.texte || ""
}

function annulerModification() {
  idEnModification.value = null
  formCommentaire.note = 0
  formCommentaire.texte = ""
  erreursCommentaire.note = ""
  erreursCommentaire.texte = ""
}

async function envoyerCommentaire() {
  if (!validerCommentaire()) return
  envoiCommentaire.value = true
  try {
    if (idEnModification.value) {
      await commentaireService.update(idEnModification.value, { note: formCommentaire.note, texte: formCommentaire.texte })
      notification.succes("Commentaire modifié")
    } else {
      await commentaireService.create({ LivreId: livre.value.id, note: formCommentaire.note, texte: formCommentaire.texte })
      notification.succes("Merci pour votre avis !")
    }
    annulerModification()
    await charger()
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    envoiCommentaire.value = false
  }
}

async function supprimerCommentaire(commentaire) {
  if (!confirm("Supprimer ce commentaire ?")) return
  try {
    await commentaireService.remove(commentaire.id)
    notification.succes("Commentaire supprimé")
    if (idEnModification.value === commentaire.id) annulerModification()
    await charger()
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}

// ---------- Gestion (admin / bibliothecaire) ----------
async function supprimerLivre() {
  if (!confirm(`Supprimer le livre « ${livre.value.titre} » ?`)) return
  try {
    await livreService.remove(livre.value.id)
    notification.succes("Livre supprimé")
    router.push("/livres")
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}

function voirAuteur() {
  livreStore.reinitialiserFiltres()
  livreStore.filtres.auteurId = livre.value.AuteurId
  router.push("/livres")
}
</script>

<template>
  <div class="container py-4">
    <ChargementSpinner v-if="chargement && !livre" />

    <div v-else-if="introuvable" class="text-center py-5">
      <i class="bi bi-journal-x fs-1 text-muted"></i>
      <h1 class="h4 mt-3">Ce livre n'existe pas</h1>
      <RouterLink to="/livres" class="btn btn-primary mt-2">Retour au catalogue</RouterLink>
    </div>

    <template v-else-if="livre">
      <nav aria-label="Fil d'Ariane" class="mb-3">
        <ol class="breadcrumb small mb-0">
          <li class="breadcrumb-item"><RouterLink to="/livres">Catalogue</RouterLink></li>
          <li class="breadcrumb-item active text-truncate" aria-current="page">{{ livre.titre }}</li>
        </ol>
      </nav>

      <div class="row g-4">
        <!-- Couverture -->
        <div class="col-8 col-sm-5 col-md-4 col-lg-3 mx-auto mx-md-0">
          <img v-if="livre.couverture" :src="imageUrl(livre.couverture)" :alt="livre.titre" class="couverture shadow" />
          <div v-else class="sans-image shadow"><span class="fs-5">{{ livre.titre }}</span></div>
        </div>

        <!-- Informations -->
        <div class="col-md-8 col-lg-9">
          <span v-if="livre.Categorie" class="badge rounded-pill text-bg-light border mb-2">{{ livre.Categorie.nom }}</span>
          <h1 class="titre-serif h2 mb-1">{{ livre.titre }}</h1>
          <p class="mb-2" v-if="livre.Auteur">
            de <button class="btn btn-link p-0 align-baseline" @click="voirAuteur">{{ livre.Auteur.prenom }} {{ livre.Auteur.nom }}</button>
          </p>
          <p class="mb-3" v-if="commentaires.length">
            <EtoilesNote :model-value="Math.round(moyenne)" />
            <span class="small text-muted ms-1">{{ moyenne }} / 5 · {{ commentaires.length }} avis</span>
          </p>

          <dl class="row small mb-3">
            <dt class="col-5 col-sm-3 text-muted fw-normal">ISBN</dt><dd class="col-7 col-sm-9">{{ livre.isbn }}</dd>
            <dt class="col-5 col-sm-3 text-muted fw-normal">Année</dt><dd class="col-7 col-sm-9">{{ livre.annee || "—" }}</dd>
            <dt class="col-5 col-sm-3 text-muted fw-normal">Exemplaires</dt><dd class="col-7 col-sm-9">{{ livre.quantite }}</dd>
            <dt class="col-5 col-sm-3 text-muted fw-normal">Disponibles</dt>
            <dd class="col-7 col-sm-9">
              <span class="badge" :class="disponibles > 0 ? 'text-bg-success' : 'text-bg-danger'">
                {{ disponibles > 0 ? `${disponibles} disponible(s)` : "Aucun disponible" }}
              </span>
            </dd>
          </dl>

          <p v-if="livre.resume" class="mb-4" style="white-space: pre-line">{{ livre.resume }}</p>

          <!-- Emprunter -->
          <div class="carte p-3 mb-3">
            <template v-if="!auth.estConnecte">
              <i class="bi bi-lock me-1"></i>
              <RouterLink :to="{ name: 'login', query: { redirect: `/livres/${livre.id}` } }">Connectez-vous</RouterLink>
              pour emprunter ce livre.
            </template>
            <form v-else class="row g-2 align-items-end" @submit.prevent="emprunter" novalidate>
              <div class="col-sm-6 col-lg-4">
                <label for="dateRetour" class="form-label small mb-1">Date de retour prévue</label>
                <input id="dateRetour" v-model="dateRetour" type="date" class="form-control" :class="{ 'is-invalid': erreurDate }" />
                <div class="invalid-feedback">{{ erreurDate }}</div>
              </div>
              <div class="col-sm-6 col-lg-4">
                <button class="btn btn-primary w-100" :disabled="disponibles < 1 || envoiEmprunt">
                  <span v-if="envoiEmprunt" class="spinner-border spinner-border-sm me-1"></span>
                  <i v-else class="bi bi-bookmark-plus me-1"></i>Emprunter
                </button>
              </div>
            </form>
          </div>

          <!-- Boutons de gestion -->
          <div v-if="auth.estGestionnaire" class="d-flex gap-2">
            <RouterLink :to="`/admin/livres/${livre.id}/modifier`" class="btn btn-outline-primary btn-sm">
              <i class="bi bi-pencil me-1"></i>Modifier
            </RouterLink>
            <button class="btn btn-outline-danger btn-sm" @click="supprimerLivre"><i class="bi bi-trash me-1"></i>Supprimer</button>
          </div>
        </div>
      </div>

      <!-- Commentaires -->
      <section class="mt-5">
        <h2 class="titre-serif h4 mb-3">Avis des lecteurs</h2>

        <!-- Formulaire (ajout, ou modification de son commentaire) -->
        <form v-if="auth.estConnecte && (!dejaCommente || idEnModification)" class="carte p-3 mb-4" @submit.prevent="envoyerCommentaire" novalidate>
          <h3 class="h6">{{ idEnModification ? "Modifier mon avis" : "Donner mon avis" }}</h3>
          <div class="mb-2">
            <EtoilesNote v-model="formCommentaire.note" modifiable />
            <div v-if="erreursCommentaire.note" class="text-danger small">{{ erreursCommentaire.note }}</div>
          </div>
          <div class="mb-2">
            <textarea v-model="formCommentaire.texte" class="form-control" :class="{ 'is-invalid': erreursCommentaire.texte }"
              rows="3" placeholder="Votre commentaire (optionnel)" aria-label="Commentaire"></textarea>
            <div class="d-flex justify-content-between">
              <div class="invalid-feedback d-block">{{ erreursCommentaire.texte }}</div>
              <small class="text-muted text-nowrap">{{ formCommentaire.texte.length }} / 1000</small>
            </div>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-primary btn-sm" :disabled="envoiCommentaire">
              {{ idEnModification ? "Enregistrer" : "Publier" }}
            </button>
            <button v-if="idEnModification" type="button" class="btn btn-outline-secondary btn-sm" @click="annulerModification">Annuler</button>
          </div>
        </form>

        <p v-if="!commentaires.length" class="text-muted">Aucun avis pour le moment.</p>

        <div v-for="commentaire in commentaires" :key="commentaire.id" class="carte p-3 mb-2">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <strong>{{ commentaire.User ? `${commentaire.User.prenom} ${commentaire.User.nom}` : "Utilisateur" }}</strong>
              <span class="text-muted small ms-2">{{ formatDate(commentaire.createdAt) }}</span>
              <div><EtoilesNote :model-value="commentaire.note" /></div>
            </div>
            <div class="d-flex gap-1 flex-shrink-0">
              <!-- Modifier: seulement son propre commentaire -->
              <button v-if="commentaire.UserId === auth.user?.id" class="btn btn-sm btn-outline-secondary"
                title="Modifier" @click="commencerModification(commentaire)"><i class="bi bi-pencil"></i></button>
              <!-- Supprimer: son commentaire ou admin -->
              <button v-if="commentaire.UserId === auth.user?.id || auth.estAdmin" class="btn btn-sm btn-outline-danger"
                title="Supprimer" @click="supprimerCommentaire(commentaire)"><i class="bi bi-trash"></i></button>
            </div>
          </div>
          <p v-if="commentaire.texte" class="mb-0 mt-2" style="white-space: pre-line">{{ commentaire.texte }}</p>
        </div>
      </section>
    </template>
  </div>
</template>
