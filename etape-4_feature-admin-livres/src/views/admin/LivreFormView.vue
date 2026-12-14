<script setup>
import { reactive, ref, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import livreService from "@/services/livreService.js"
import { useReferenceStore } from "@/stores/reference.js"
import { useNotificationStore } from "@/stores/notification.js"
import ImageChamp from "@/components/ImageChamp.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { requis, longueurMax, isbn, entier, valider, estValide } from "@/utils/validations.js"
import { imageUrl, lireErreurApi, versFormData } from "@/utils/outils.js"

// Le MEME formulaire sert pour AJOUTER (pas d'id) et MODIFIER (id dans l'adresse)
const props = defineProps({ id: { type: String, default: null } })
const modeModification = computed(() => !!props.id)

const router = useRouter()
const reference = useReferenceStore()
const notification = useNotificationStore()

const anneeMax = new Date().getFullYear()
const form = reactive({ titre: "", isbn: "", annee: "", quantite: 1, resume: "", CategorieId: "", AuteurId: "" })
const erreurs = reactive({ titre: "", isbn: "", annee: "", quantite: "", CategorieId: "", AuteurId: "" })
const couverture = ref(null)          // nouvelle image choisie
const couvertureActuelle = ref(null)  // image deja enregistree
const chargement = ref(true)
const envoi = ref(false)
const erreurApi = ref("")

onMounted(async () => {
  try {
    await reference.charger() // categories et auteurs pour les listes deroulantes
    if (modeModification.value) {
      const reponse = await livreService.getById(props.id)
      const livre = reponse.data.data
      Object.assign(form, {
        titre: livre.titre, isbn: livre.isbn, annee: livre.annee ?? "", quantite: livre.quantite,
        resume: livre.resume || "", CategorieId: livre.CategorieId ?? "", AuteurId: livre.AuteurId ?? ""
      })
      couvertureActuelle.value = imageUrl(livre.couverture)
    }
  } catch (error) {
    erreurApi.value = lireErreurApi(error).message
  } finally {
    chargement.value = false
  }
})

// Memes regles que livreValidation dans le backend
function validerFormulaire() {
  erreurs.titre = valider(requis(form.titre, "Le titre"), longueurMax(form.titre, 150))
  erreurs.isbn = valider(requis(form.isbn, "L'ISBN"), isbn(form.isbn))
  erreurs.annee = entier(form.annee, 0, anneeMax)
  erreurs.quantite = valider(requis(form.quantite, "La quantité"), entier(form.quantite, 0))
  erreurs.CategorieId = requis(form.CategorieId, "La catégorie")
  erreurs.AuteurId = requis(form.AuteurId, "L'auteur")
  return estValide(erreurs)
}

async function enregistrer() {
  erreurApi.value = ""
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    // form-data a cause de l'image (champ "couverture" comme dans le backend)
    const formData = versFormData({ ...form, titre: form.titre.trim(), isbn: form.isbn.trim(), couverture: couverture.value }, ["resume"])
    if (modeModification.value) {
      await livreService.update(props.id, formData)
      notification.succes("Livre modifié")
    } else {
      await livreService.create(formData)
      notification.succes("Livre ajouté")
    }
    router.push("/admin/livres")
  } catch (error) {
    const { message, champs } = lireErreurApi(error)
    Object.keys(champs).forEach((champ) => { if (champ in erreurs) erreurs[champ] = champs[champ] })
    erreurApi.value = message
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div>
    <RouterLink to="/admin/livres" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Retour aux livres</RouterLink>
    <h1 class="titre-serif h3 mt-2 mb-3">{{ modeModification ? "Modifier le livre" : "Ajouter un livre" }}</h1>

    <ChargementSpinner v-if="chargement" />
    <form v-else class="carte p-3 p-md-4" @submit.prevent="enregistrer" novalidate>
      <div v-if="erreurApi" class="alert alert-danger small">{{ erreurApi }}</div>

      <div class="row g-3">
        <div class="col-md-8">
          <label for="titre" class="form-label">Titre *</label>
          <input id="titre" v-model="form.titre" class="form-control" :class="{ 'is-invalid': erreurs.titre }" />
          <div class="invalid-feedback">{{ erreurs.titre }}</div>
        </div>
        <div class="col-md-4">
          <label for="isbn" class="form-label">ISBN *</label>
          <input id="isbn" v-model="form.isbn" class="form-control" :class="{ 'is-invalid': erreurs.isbn }" placeholder="9782070409228" />
          <div class="invalid-feedback">{{ erreurs.isbn }}</div>
        </div>

        <div class="col-md-6">
          <label for="auteur" class="form-label">Auteur *</label>
          <select id="auteur" v-model="form.AuteurId" class="form-select" :class="{ 'is-invalid': erreurs.AuteurId }">
            <option value="">— Choisir un auteur —</option>
            <option v-for="auteur in reference.auteurs" :key="auteur.id" :value="auteur.id">{{ auteur.prenom }} {{ auteur.nom }}</option>
          </select>
          <div class="invalid-feedback">{{ erreurs.AuteurId }}</div>
          <div class="form-text" v-if="!reference.auteurs.length">Aucun auteur: <RouterLink to="/admin/auteurs/nouveau">ajoutez-en un d'abord</RouterLink>.</div>
        </div>
        <div class="col-md-6">
          <label for="categorie" class="form-label">Catégorie *</label>
          <select id="categorie" v-model="form.CategorieId" class="form-select" :class="{ 'is-invalid': erreurs.CategorieId }">
            <option value="">— Choisir une catégorie —</option>
            <option v-for="categorie in reference.categories" :key="categorie.id" :value="categorie.id">{{ categorie.nom }}</option>
          </select>
          <div class="invalid-feedback">{{ erreurs.CategorieId }}</div>
          <div class="form-text" v-if="!reference.categories.length">Aucune catégorie: <RouterLink to="/admin/categories/nouveau">ajoutez-en une d'abord</RouterLink>.</div>
        </div>

        <div class="col-6 col-md-3">
          <label for="annee" class="form-label">Année</label>
          <input id="annee" v-model="form.annee" type="number" class="form-control" :class="{ 'is-invalid': erreurs.annee }" min="0" :max="anneeMax" />
          <div class="invalid-feedback">{{ erreurs.annee }}</div>
        </div>
        <div class="col-6 col-md-3">
          <label for="quantite" class="form-label">Exemplaires *</label>
          <input id="quantite" v-model="form.quantite" type="number" class="form-control" :class="{ 'is-invalid': erreurs.quantite }" min="0" />
          <div class="invalid-feedback">{{ erreurs.quantite }}</div>
        </div>
        <div class="col-md-6">
          <ImageChamp v-model="couverture" :image-actuelle="couvertureActuelle" label="Couverture" forme="livre" />
        </div>

        <div class="col-12">
          <label for="resume" class="form-label">Résumé</label>
          <textarea id="resume" v-model="form.resume" class="form-control" rows="4"></textarea>
        </div>
      </div>

      <div class="d-flex gap-2 mt-4">
        <button class="btn btn-primary" :disabled="envoi">
          <span v-if="envoi" class="spinner-border spinner-border-sm me-1"></span>
          {{ modeModification ? "Enregistrer les modifications" : "Ajouter le livre" }}
        </button>
        <RouterLink to="/admin/livres" class="btn btn-outline-secondary">Annuler</RouterLink>
      </div>
    </form>
  </div>
</template>
