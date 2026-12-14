<script setup>
// Affiche une note de 1 a 5 en etoiles.
// Si "modifiable" est vrai, on peut cliquer sur les etoiles pour choisir la note (v-model)
defineProps({
  modelValue: { type: Number, default: 0 },
  modifiable: { type: Boolean, default: false }
})
const emit = defineEmits(["update:modelValue"])
</script>

<template>
  <span class="etoiles" :class="{ 'fs-4': modifiable }" :aria-label="`Note: ${modelValue} sur 5`">
    <template v-for="n in 5" :key="n">
      <button v-if="modifiable" type="button" class="btn btn-link p-0 etoiles text-decoration-none fs-4"
        :aria-label="`${n} etoile(s)`" @click="emit('update:modelValue', n)">
        <i class="bi" :class="n <= modelValue ? 'bi-star-fill' : 'bi-star'"></i>
      </button>
      <i v-else class="bi" :class="n <= modelValue ? 'bi-star-fill' : 'bi-star'"></i>
    </template>
  </span>
</template>
