<script setup>
import { reactive, ref, computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import userService from "@/services/userService.js"
import roleService from "@/services/roleService.js"
import authService from "@/services/authService.js"
import { useAuthStore } from "@/stores/auth.js"
import { useNotificationStore } from "@/stores/notification.js"
import ImageChamp from "@/components/ImageChamp.vue"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { requis, longueurMax, email, motDePasse, datePassee, valider, estValide } from "@/utils/validations.js"
import { imageUrl, lireErreurApi, versFormData } from "@/utils/outils.js"

// AJOUTER un utilisateur: POST /api/auth/register (seule route du backend qui cree un user)
//                         puis PUT /api/users/:id/roles pour lui donner ses roles
// MODIFIER un utilisateur: PUT /api/users/:id puis PUT /api/users/:id/roles
const props = defineProps({ id: { type: String, default: null } })
const modeModification = computed(() => !!props.id)

const router = useRouter()
const auth = useAuthStore()
const notification = useNotificationStore()

const form = reactive({ nom: "", prenom: "", naissance: "", email: "", mdp: "" })
const erreurs = reactive({ nom: "", prenom: "", naissance: "", email: "", mdp: "", roles: "" })
const rolesChoisis = ref([])  // ids des roles coches
const tousLesRoles = ref([])
const photo = ref(null)
const photoActuelle = ref(null)
const chargement = ref(true)
const envoi = ref(false)
const erreurApi = ref("")

onMounted(async () => {
  try {
    const reponseRoles = await roleService.getAll()
    tousLesRoles.value = reponseRoles.data.data

    if (modeModification.value) {
      const reponse = await userService.getById(props.id)
      const user = reponse.data.data
      Object.assign(form, { nom: user.nom, prenom: user.prenom, naissance: user.naissance, email: user.email, mdp: "" })
      rolesChoisis.value = (user.Roles || []).map((role) => role.id)
      photoActuelle.value = imageUrl(user.photo)
    } else {
      // Par defaut, un nouvel utilisateur est "membre"
      const membre = tousLesRoles.value.find((role) => role.titre === "membre")
      if (membre) rolesChoisis.value = [membre.id]
    }
  } catch (error) {
    erreurApi.value = lireErreurApi(error).message
  } finally {
    chargement.value = false
  }
})

function validerFormulaire() {
  erreurs.nom = valider(requis(form.nom, "Le nom"), longueurMax(form.nom, 50))
  erreurs.prenom = valider(requis(form.prenom, "Le prénom"), longueurMax(form.prenom, 50))
  erreurs.naissance = valider(requis(form.naissance, "La date de naissance"), datePassee(form.naissance))
  erreurs.email = valider(requis(form.email, "L'email"), email(form.email))
  // Mot de passe: obligatoire a l'ajout, optionnel en modification (vide = on ne le change pas)
  erreurs.mdp = modeModification.value ? motDePasse(form.mdp) : valider(requis(form.mdp, "Le mot de passe"), motDePasse(form.mdp))
  erreurs.roles = rolesChoisis.value.length ? "" : "Choisissez au moins un rôle"
  return estValide(erreurs)
}

async function enregistrer() {
  erreurApi.value = ""
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    const formData = versFormData({
      nom: form.nom.trim(), prenom: form.prenom.trim(), naissance: form.naissance,
      email: form.email.trim(), mdp: form.mdp, photo: photo.value
    })

    let idUser = props.id
    if (modeModification.value) {
      await userService.update(idUser, formData)
    } else {
      const reponse = await authService.register(formData)
      idUser = reponse.data.data.id
    }
    await userService.setRoles(idUser, rolesChoisis.value)

    // Si l'admin modifie son propre compte, on met a jour le store
    if (Number(idUser) === auth.user?.id) await auth.rafraichirProfil()

    notification.succes(modeModification.value ? "Utilisateur modifié" : "Utilisateur ajouté")
    router.push("/admin/users")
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
    <RouterLink to="/admin/users" class="small text-decoration-none"><i class="bi bi-arrow-left"></i> Retour aux utilisateurs</RouterLink>
    <h1 class="titre-serif h3 mt-2 mb-3">{{ modeModification ? "Modifier l'utilisateur" : "Ajouter un utilisateur" }}</h1>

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
          <label for="naissance" class="form-label">Date de naissance *</label>
          <input id="naissance" v-model="form.naissance" type="date" class="form-control" :class="{ 'is-invalid': erreurs.naissance }" />
          <div class="invalid-feedback">{{ erreurs.naissance }}</div>
        </div>
        <div class="col-md-6">
          <label for="email" class="form-label">Email *</label>
          <input id="email" v-model="form.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }" />
          <div class="invalid-feedback">{{ erreurs.email }}</div>
        </div>
        <div class="col-md-6">
          <label for="mdp" class="form-label">Mot de passe {{ modeModification ? "" : "*" }}</label>
          <input id="mdp" v-model="form.mdp" type="password" class="form-control" :class="{ 'is-invalid': erreurs.mdp }" autocomplete="new-password" />
          <div class="invalid-feedback">{{ erreurs.mdp }}</div>
          <div class="form-text" v-if="!erreurs.mdp">
            {{ modeModification ? "Laisser vide pour garder le mot de passe actuel." : "8 caractères minimum, une majuscule et un chiffre." }}
          </div>
        </div>
        <div class="col-md-6">
          <label class="form-label d-block">Rôles *</label>
          <div v-for="role in tousLesRoles" :key="role.id" class="form-check form-check-inline">
            <input :id="`role-${role.id}`" v-model="rolesChoisis" class="form-check-input" type="checkbox" :value="role.id" />
            <label :for="`role-${role.id}`" class="form-check-label text-capitalize">{{ role.titre }}</label>
          </div>
          <div v-if="erreurs.roles" class="text-danger small">{{ erreurs.roles }}</div>
        </div>
        <div class="col-md-6">
          <ImageChamp v-model="photo" :image-actuelle="photoActuelle" label="Photo" />
        </div>
      </div>

      <div class="d-flex gap-2 mt-4">
        <button class="btn btn-primary" :disabled="envoi">
          <span v-if="envoi" class="spinner-border spinner-border-sm me-1"></span>
          {{ modeModification ? "Enregistrer les modifications" : "Ajouter l'utilisateur" }}
        </button>
        <RouterLink to="/admin/users" class="btn btn-outline-secondary">Annuler</RouterLink>
      </div>
    </form>
  </div>
</template>
