<script setup>
import { reactive, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import { requis, email as validerEmail, valider, estValide } from "@/utils/validations.js"
import { lireErreurApi } from "@/utils/outils.js"

const auth = useAuthStore()
const notification = useNotificationStore()
const route = useRoute()
const router = useRouter()

const form = reactive({ email: "", mdp: "" })
const erreurs = reactive({ email: "", mdp: "" })
const erreurApi = ref("")
const envoi = ref(false)
const voirMdp = ref(false)

// Message si on arrive ici parce que la session a expire
const sessionExpiree = route.query.expire === "1"

function validerFormulaire() {
  erreurs.email = valider(requis(form.email, "L'email"), validerEmail(form.email))
  erreurs.mdp = requis(form.mdp, "Le mot de passe")
  return estValide(erreurs)
}

async function connexion() {
  erreurApi.value = ""
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    await auth.login(form.email.trim(), form.mdp)
    notification.succes(`Bienvenue ${auth.user.prenom} !`)
    // Revenir a la page demandee avant la connexion (ex: /admin), sinon l'accueil
    router.push(route.query.redirect || "/")
  } catch (error) {
    erreurApi.value = lireErreurApi(error).message
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-sm-10 col-md-7 col-lg-5">
        <div class="carte p-4 p-md-5 shadow-sm">
          <div class="text-center mb-4">
            <i class="bi bi-person-circle text-or" style="font-size: 3rem"></i>
            <h1 class="titre-serif h3 mt-2">Connexion</h1>
          </div>

          <div v-if="sessionExpiree" class="alert alert-info small">Votre session a expiré, reconnectez-vous.</div>
          <div v-if="erreurApi" class="alert alert-danger small"><i class="bi bi-exclamation-circle me-1"></i>{{ erreurApi }}</div>

          <!-- novalidate: on utilise NOS validations et pas celles du navigateur -->
          <form @submit.prevent="connexion" novalidate>
            <div class="mb-3">
              <label for="email" class="form-label">Email</label>
              <input id="email" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }"
                autocomplete="email" placeholder="nom@exemple.com" />
              <div class="invalid-feedback">{{ erreurs.email }}</div>
            </div>
            <div class="mb-4">
              <label for="mdp" class="form-label">Mot de passe</label>
              <div class="input-group has-validation">
                <input id="mdp" v-model="form.mdp" :type="voirMdp ? 'text' : 'password'" class="form-control"
                  :class="{ 'is-invalid': erreurs.mdp }" autocomplete="current-password" />
                <button type="button" class="btn btn-outline-secondary" :title="voirMdp ? 'Cacher' : 'Afficher'" @click="voirMdp = !voirMdp">
                  <i class="bi" :class="voirMdp ? 'bi-eye-slash' : 'bi-eye'"></i>
                </button>
                <div class="invalid-feedback">{{ erreurs.mdp }}</div>
              </div>
            </div>
            <button class="btn btn-primary w-100" :disabled="envoi">
              <span v-if="envoi" class="spinner-border spinner-border-sm me-2"></span>Se connecter
            </button>
          </form>

          <p class="text-center small mt-4 mb-0">
            Pas encore de compte ? <RouterLink to="/register">Inscrivez-vous</RouterLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
