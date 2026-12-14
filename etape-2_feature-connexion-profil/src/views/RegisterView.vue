<script setup>
import { reactive, ref } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import ImageChamp from "@/components/ImageChamp.vue"
import { requis, longueurMax, email, motDePasse, datePassee, valider, estValide } from "@/utils/validations.js"
import { lireErreurApi, versFormData } from "@/utils/outils.js"

const auth = useAuthStore()
const notification = useNotificationStore()
const router = useRouter()

const form = reactive({ nom: "", prenom: "", naissance: "", email: "", mdp: "", confirmation: "" })
const photo = ref(null)
const erreurs = reactive({ nom: "", prenom: "", naissance: "", email: "", mdp: "", confirmation: "" })
const erreurApi = ref("")
const envoi = ref(false)

// Memes regles que registerValidation dans le backend
function validerFormulaire() {
  erreurs.nom = valider(requis(form.nom, "Le nom"), longueurMax(form.nom, 50))
  erreurs.prenom = valider(requis(form.prenom, "Le prénom"), longueurMax(form.prenom, 50))
  erreurs.naissance = valider(requis(form.naissance, "La date de naissance"), datePassee(form.naissance))
  erreurs.email = valider(requis(form.email, "L'email"), email(form.email))
  erreurs.mdp = valider(requis(form.mdp, "Le mot de passe"), motDePasse(form.mdp))
  erreurs.confirmation = form.confirmation !== form.mdp ? "Les mots de passe ne sont pas identiques" : ""
  return estValide(erreurs)
}

async function inscription() {
  erreurApi.value = ""
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    // form-data car on peut envoyer une photo (champ "photo" comme dans le backend)
    const formData = versFormData({
      nom: form.nom.trim(), prenom: form.prenom.trim(), naissance: form.naissance,
      email: form.email.trim(), mdp: form.mdp, photo: photo.value
    })
    await auth.register(formData, form.email.trim(), form.mdp)
    notification.succes("Compte créé ! Bienvenue à la bibliothèque.")
    router.push("/")
  } catch (error) {
    // Erreurs du backend: on les affiche sous les bons champs (ex: email deja utilise)
    const { message, champs } = lireErreurApi(error)
    Object.keys(champs).forEach((champ) => { if (champ in erreurs) erreurs[champ] = champs[champ] })
    erreurApi.value = message
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-10 col-lg-7">
        <div class="carte p-4 p-md-5 shadow-sm">
          <h1 class="titre-serif h3 text-center mb-4">Créer un compte</h1>

          <div v-if="erreurApi" class="alert alert-danger small"><i class="bi bi-exclamation-circle me-1"></i>{{ erreurApi }}</div>

          <form @submit.prevent="inscription" novalidate>
            <div class="row g-3">
              <div class="col-sm-6">
                <label for="prenom" class="form-label">Prénom</label>
                <input id="prenom" v-model="form.prenom" class="form-control" :class="{ 'is-invalid': erreurs.prenom }" autocomplete="given-name" />
                <div class="invalid-feedback">{{ erreurs.prenom }}</div>
              </div>
              <div class="col-sm-6">
                <label for="nom" class="form-label">Nom</label>
                <input id="nom" v-model="form.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" autocomplete="family-name" />
                <div class="invalid-feedback">{{ erreurs.nom }}</div>
              </div>
              <div class="col-sm-6">
                <label for="naissance" class="form-label">Date de naissance</label>
                <input id="naissance" v-model="form.naissance" type="date" class="form-control" :class="{ 'is-invalid': erreurs.naissance }" />
                <div class="invalid-feedback">{{ erreurs.naissance }}</div>
              </div>
              <div class="col-sm-6">
                <label for="email" class="form-label">Email</label>
                <input id="email" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }" autocomplete="email" />
                <div class="invalid-feedback">{{ erreurs.email }}</div>
              </div>
              <div class="col-sm-6">
                <label for="mdp" class="form-label">Mot de passe</label>
                <input id="mdp" v-model="form.mdp" type="password" class="form-control" :class="{ 'is-invalid': erreurs.mdp }" autocomplete="new-password" />
                <div class="invalid-feedback">{{ erreurs.mdp }}</div>
                <div class="form-text" v-if="!erreurs.mdp">8 caractères minimum, une majuscule et un chiffre.</div>
              </div>
              <div class="col-sm-6">
                <label for="confirmation" class="form-label">Confirmer le mot de passe</label>
                <input id="confirmation" v-model="form.confirmation" type="password" class="form-control" :class="{ 'is-invalid': erreurs.confirmation }" autocomplete="new-password" />
                <div class="invalid-feedback">{{ erreurs.confirmation }}</div>
              </div>
              <div class="col-12">
                <ImageChamp v-model="photo" label="Photo de profil" />
              </div>
            </div>

            <button class="btn btn-primary w-100 mt-4" :disabled="envoi">
              <span v-if="envoi" class="spinner-border spinner-border-sm me-2"></span>Créer mon compte
            </button>
          </form>

          <p class="text-center small mt-4 mb-0">
            Déjà inscrit ? <RouterLink to="/login">Connectez-vous</RouterLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
