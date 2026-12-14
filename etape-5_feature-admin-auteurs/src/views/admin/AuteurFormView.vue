<script setup>
import { reactive, ref, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import auteurService from "@/services/auteurService.js"
import { useNotificationStore } from "@/stores/notification.js"
import { useReferenceStore } from "@/stores/reference.js"
import ImageChamp from "@/components/ImageChamp.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { requis, longueurMax, valider, estValide } from "@/utils/validations.js"
import { imageUrl, lireErreurApi, versFormData } from "@/utils/outils.js"

// Le MEME formulaire sert pour AJOUTER et MODIFIER un auteur
const props = defineProps({ id: { type: String, default: null } })
const modeModification = computed(() => !!props.id)

const router = useRouter()
const notification = useNotificationStore()
const reference = useReferenceStore()

const form = reactive({ nom: "", prenom: "", nationalite: "", biographie: "" })
const erreurs = reactive({ nom: "", prenom: "", nationalite: "" })
const photo = ref(null)
const photoActuelle = ref(null)
const livres = ref([]) // livres de l'auteur (en modification)
const chargement = ref(modeModification.value)
const envoi = ref(false)
const erreurApi = ref("")

onMounted(async () => {
  if (!modeModification.value) return
  try {
    const reponse = await auteurService.getById(props.id)
    const auteur = reponse.data.data
    Object.assign(form, {
      nom: auteur.nom, prenom: auteur.prenom,
      nationalite: auteur.nationalite || "", biographie: auteur.biographie || ""
    })
    photoActuelle.value = imageUrl(auteur.photo)
    livres.value = auteur.Livres || []
  } catch (error) {
    erreurApi.value = lireErreurApi(error).message
  } finally {
    chargement.value = false
  }
})

// Memes regles que auteurValidation dans le backend
function validerFormulaire() {
  erreurs.nom = valider(requis(form.nom, "Le nom"), longueurMax(form.nom, 50))
  erreurs.prenom = valider(requis(form.prenom, "Le prénom"), longueurMax(form.prenom, 50))
  erreurs.nationalite = longueurMax(form.nationalite, 50)
  return estValide(erreurs)
}

async function enregistrer() {
  erreurApi.value = ""
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    const formData = versFormData({ ...form, photo: photo.value }, ["nationalite", "biographie"])
    if (modeModification.value) {
      await auteurService.update(props.id, formData)
      notification.succes("Auteur modifié")
    } else {
      await auteurService.create(formData)
      notification.succes("Auteur ajouté")
    }
    reference.charger(true) // mettre a jour la liste partagee des auteurs
    router.push("/admin/auteurs")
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
    <RouterLink to="/admin/auteurs" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Retour aux auteurs</RouterLink>
    <h1 class="titre-serif h3 mt-2 mb-3">{{ modeModification ? "Modifier l'auteur" : "Ajouter un auteur" }}</h1>

    <ChargementSpinner v-if="chargement" />
    <form v-else class="carte p-3 p-md-4" @submit.prevent="enregistrer" novalidate>
      <div v-if="erreurApi" class="alert alert-danger small">{{ erreurApi }}</div>

      <div class="row g-3">
        <div class="col-md-6">
          <label for="prenom" class="form-label">Prénom *</label>
          <input id="prenom" v-model="form.prenom" class="form-control" :class="{ 'is-invalid': erreurs.prenom }" />
          <div class="invalid-feedback">{{ erreurs.prenom }}</div>
        </div>
        <div class="col-md-6">
          <label for="nom" class="form-label">Nom *</label>
          <input id="nom" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="col-md-6">
          <label for="nationalite" class="form-label">Nationalité</label>
          <input id="nationalite" v-model="form.nationalite" class="form-control" :class="{ 'is-invalid': erreurs.nationalite }" />
          <div class="invalid-feedback">{{ erreurs.nationalite }}</div>
        </div>
        <div class="col-md-6">
          <ImageChamp v-model="photo" :image-actuelle="photoActuelle" label="Photo" />
        </div>
        <div class="col-12">
          <label for="biographie" class="form-label">Biographie</label>
          <textarea id="biographie" v-model="form.biographie" class="form-control" rows="4"></textarea>
        </div>
      </div>

      <div v-if="livres.length" class="mt-3 small">
        <span class="text-muted">Livres de cet auteur :</span>
        <RouterLink v-for="livre in livres" :key="livre.id" :to="`/livres/${livre.id}`" class="badge text-bg-light border ms-1 text-decoration-none">{{ livre.titre }}</RouterLink>
      </div>

      <div class="d-flex gap-2 mt-4">
        <button class="btn btn-primary" :disabled="envoi">
          <span v-if="envoi" class="spinner-border spinner-border-sm me-1"></span>
          {{ modeModification ? "Enregistrer les modifications" : "Ajouter l'auteur" }}
        </button>
        <RouterLink to="/admin/auteurs" class="btn btn-outline-secondary">Annuler</RouterLink>
      </div>
    </form>
  </div>
</template>
