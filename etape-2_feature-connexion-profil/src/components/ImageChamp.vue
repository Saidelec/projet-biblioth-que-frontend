<script setup>
import { ref, watch } from "vue"
import { image as validerImage } from "@/utils/validations.js"

// Champ pour choisir une image avec un apercu
// v-model = le fichier choisi (File) ou null
// imageActuelle = l'image deja enregistree (en mode modification)
const props = defineProps({
  modelValue: { default: null }, // un objet File ou null
  imageActuelle: { type: String, default: null },
  label: { type: String, default: "Image" },
  forme: { type: String, default: "carre" } // "carre" ou "livre"
})
const emit = defineEmits(["update:modelValue"])

const apercu = ref(props.imageActuelle)
const erreur = ref("")
const champ = ref(null)

// Quand l'image actuelle arrive (chargement de la page de modification)
watch(() => props.imageActuelle, (valeur) => {
  if (!props.modelValue) apercu.value = valeur
})

function choisir(event) {
  const fichier = event.target.files[0] || null
  // Meme verification que multer (type d'image et 2 Mo maximum)
  erreur.value = validerImage(fichier)
  if (erreur.value) {
    event.target.value = ""
    emit("update:modelValue", null)
    apercu.value = props.imageActuelle
    return
  }
  emit("update:modelValue", fichier)
  apercu.value = fichier ? URL.createObjectURL(fichier) : props.imageActuelle
}

function retirer() {
  if (champ.value) champ.value.value = ""
  erreur.value = ""
  emit("update:modelValue", null)
  apercu.value = props.imageActuelle
}
</script>

<template>
  <div>
    <label class="form-label">{{ label }} <span class="text-muted small">(optionnel, 2 Mo max)</span></label>
    <div class="d-flex align-items-start gap-3">
      <div :class="forme === 'livre' ? 'apercu-livre' : 'apercu-carre'" class="flex-shrink-0">
        <img v-if="apercu" :src="apercu" alt="Aperçu" class="w-100 h-100 rounded" style="object-fit: cover" />
        <div v-else class="w-100 h-100 rounded border d-flex align-items-center justify-content-center text-muted bg-light">
          <i class="bi bi-image fs-3"></i>
        </div>
      </div>
      <div class="flex-grow-1">
        <input ref="champ" type="file" class="form-control" :class="{ 'is-invalid': erreur }"
          accept="image/jpeg,image/png,image/webp,image/gif" @change="choisir" />
        <div class="invalid-feedback">{{ erreur }}</div>
        <button v-if="modelValue" type="button" class="btn btn-link btn-sm px-0" @click="retirer">
          Annuler le changement d'image
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.apercu-carre { width: 90px; height: 90px; }
.apercu-livre { width: 80px; height: 120px; }
</style>
