<script setup>
defineProps({ texte: { type: String, default: "Chargement..." } })
</script>

<template>
  <div class="text-center py-5 text-muted">
    <div class="spinner-border mb-2" role="status" style="color: var(--vert)"></div>
    <div class="small">{{ texte }}</div>
  </div>
</template>
