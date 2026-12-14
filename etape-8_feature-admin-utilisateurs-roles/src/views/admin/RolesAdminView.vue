<script setup>
import { ref, onMounted } from "vue"
import roleService from "@/services/roleService.js"
import { useNotificationStore } from "@/stores/notification.js"
import ChargementSpinner from "@/components/ChargementSpinner.vue"
import { requis, valider } from "@/utils/validations.js"
import { lireErreurApi } from "@/utils/outils.js"

// CRUD complet des roles sur une seule page (la table n'a qu'un champ: titre)
const notification = useNotificationStore()

const roles = ref([])
const chargement = ref(true)

// Formulaire d'ajout / de modification
const titre = ref("")
const erreurTitre = ref("")
const idEnModification = ref(null)
const envoi = ref(false)

// Les 3 roles utilises par le backend (autorise.js): on evite de les supprimer
const rolesSysteme = ["admin", "bibliothecaire", "membre"]

async function charger() {
  chargement.value = true
  try {
    const reponse = await roleService.getAll()
    roles.value = reponse.data.data
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  } finally {
    chargement.value = false
  }
}
onMounted(charger)

// Meme regle que roleValidation: entre 3 et 30 caracteres
function validerTitre() {
  const valeur = titre.value.trim()
  erreurTitre.value = valider(
    requis(valeur, "Le titre"),
    valeur.length < 3 || valeur.length > 30 ? "Le titre doit avoir entre 3 et 30 caracteres" : ""
  )
  return !erreurTitre.value
}

function modifier(role) {
  idEnModification.value = role.id
  titre.value = role.titre
  erreurTitre.value = ""
}

function annuler() {
  idEnModification.value = null
  titre.value = ""
  erreurTitre.value = ""
}

async function enregistrer() {
  if (!validerTitre()) return
  envoi.value = true
  try {
    if (idEnModification.value) {
      await roleService.update(idEnModification.value, { titre: titre.value.trim() })
      notification.succes("Rôle modifié")
    } else {
      await roleService.create({ titre: titre.value.trim() })
      notification.succes("Rôle ajouté")
    }
    annuler()
    charger()
  } catch (error) {
    erreurTitre.value = lireErreurApi(error).message
  } finally {
    envoi.value = false
  }
}

async function supprimer(role) {
  if (!confirm(`Supprimer le rôle « ${role.titre} » ?`)) return
  try {
    await roleService.remove(role.id)
    notification.succes("Rôle supprimé")
    charger()
  } catch (error) {
    notification.erreur(lireErreurApi(error).message)
  }
}
</script>

<template>
  <div>
    <h1 class="titre-serif h3 mb-3">Rôles</h1>

    <form class="carte p-3 mb-3" @submit.prevent="enregistrer" novalidate>
      <label for="titre" class="form-label">{{ idEnModification ? "Modifier le rôle" : "Nouveau rôle" }}</label>
      <div class="d-flex flex-column flex-sm-row gap-2">
        <div class="flex-grow-1">
          <input id="titre" v-model="titre" class="form-control" :class="{ 'is-invalid': erreurTitre }" placeholder="ex: stagiaire" />
          <div class="invalid-feedback">{{ erreurTitre }}</div>
        </div>
        <div class="d-flex gap-2 align-self-start">
          <button class="btn btn-primary" :disabled="envoi">{{ idEnModification ? "Enregistrer" : "Ajouter" }}</button>
          <button v-if="idEnModification" type="button" class="btn btn-outline-secondary" @click="annuler">Annuler</button>
        </div>
      </div>
    </form>

    <div class="carte">
      <ChargementSpinner v-if="chargement" />
      <div v-else class="table-responsive">
        <table class="table table-hover mb-0">
          <thead><tr><th>#</th><th>Titre</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="role in roles" :key="role.id">
              <td class="text-muted">{{ role.id }}</td>
              <td class="text-capitalize fw-semibold">
                {{ role.titre }}
                <span v-if="rolesSysteme.includes(role.titre)" class="badge text-bg-light border ms-1 text-lowercase">système</span>
              </td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-1" title="Modifier" :disabled="rolesSysteme.includes(role.titre)" @click="modifier(role)">
                  <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" title="Supprimer" :disabled="rolesSysteme.includes(role.titre)" @click="supprimer(role)">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p class="small text-muted mt-2">Les rôles « système » sont utilisés par le backend pour les autorisations : ils ne peuvent pas être modifiés ni supprimés.</p>
  </div>
</template>
