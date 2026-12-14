<script setup>
import { reactive, ref, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import categorieService from "@/services/categorieService.js"
import { useNotificationStore } from "@/stores/notification.js"
import { useReferenceStore } from "@/stores/reference.js"
import ImageChamp from "@/components/ImageChamp.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { requis, longueurMax, valider, estValide } from "@/utils/validations.js"
import { imageUrl, lireErreurApi, versFormData } from "@/utils/outils.js"

// Le MEME formulaire sert pour AJOUTER et MODIFIER une categorie
const props = defineProps({ id: { type: String, default: null } })
const modeModification = computed(() => !!props.id)

const router = useRouter()
const notification = useNotificationStore()
const reference = useReferenceStore()

const form = reactive({ nom: "", description: "" })
const erreurs = reactive({ nom: "", description: "" })
const image = ref(null)
const imageActuelle = ref(null)
const chargement = ref(modeModification.value)
const envoi = ref(false)
const erreurApi = ref("")

onMounted(async () => {
  if (!modeModification.value) return
  try {
    const reponse = await categorieService.getById(props.id)
    const categorie = reponse.data.data
    form.nom = categorie.nom
    form.description = categorie.description || ""
    imageActuelle.value = imageUrl(categorie.image)
  } catch (error) {
    erreurApi.value = lireErreurApi(error).message
  } finally {
    chargement.value = false
  }
})

// Memes regles que categorieValidation dans le backend
function validerFormulaire() {
  erreurs.nom = valider(requis(form.nom, "Le nom"), longueurMax(form.nom, 50))
  erreurs.description = longueurMax(form.description, 1000)
  return estValide(erreurs)
}

async function enregistrer() {
  erreurApi.value = ""
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    const formData = versFormData({ nom: form.nom.trim(), description: form.description, image: image.value }, ["description"])
    if (modeModification.value) {
      await categorieService.update(props.id, formData)
      notification.succes("Catégorie modifiée")
    } else {
      await categorieService.create(formData)
      notification.succes("Catégorie ajoutée")
    }
    reference.charger(true)
    router.push("/admin/categories")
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
    <RouterLink to="/admin/categories" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Retour aux catégories</RouterLink>
    <h1 class="titre-serif h3 mt-2 mb-3">{{ modeModification ? "Modifier la catégorie" : "Ajouter une catégorie" }}</h1>

    <ChargementSpinner v-if="chargement" />
    <form v-else class="carte p-3 p-md-4" @submit.prevent="enregistrer" novalidate>
      <div v-if="erreurApi" class="alert alert-danger small">{{ erreurApi }}</div>

      <div class="row g-3">
        <div class="col-md-6">
          <label for="nom" class="form-label">Nom *</label>
          <input id="nom" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="col-md-6">
          <ImageChamp v-model="image" :image-actuelle="imageActuelle" label="Image" />
        </div>
        <div class="col-12">
          <label for="description" class="form-label">Description</label>
          <textarea id="description" v-model="form.description" class="form-control" :class="{ 'is-invalid': erreurs.description }" rows="3"></textarea>
          <div class="invalid-feedback">{{ erreurs.description }}</div>
          <div class="form-text text-end">{{ form.description.length }} / 1000</div>
        </div>
      </div>

      <div class="d-flex gap-2 mt-3">
        <button class="btn btn-primary" :disabled="envoi">
          <span v-if="envoi" class="spinner-border spinner-border-sm me-1"></span>
          {{ modeModification ? "Enregistrer les modifications" : "Ajouter la catégorie" }}
        </button>
        <RouterLink to="/admin/categories" class="btn btn-outline-secondary">Annuler</RouterLink>
      </div>
    </form>
  </div>
</template>
