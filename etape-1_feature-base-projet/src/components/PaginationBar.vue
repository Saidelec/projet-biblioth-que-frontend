<script setup>
import { computed } from "vue"

// Barre de pagination reutilisable
// Utilise l'objet "pagination" renvoye par le backend: { total, page, limit, totalPages }
const props = defineProps({
  pagination: { type: Object, required: true }
})
const emit = defineEmits(["changer"])

// Numeros de pages a afficher (au maximum 5 autour de la page actuelle)
const pages = computed(() => {
  const { page, totalPages } = props.pagination
  const debut = Math.max(1, Math.min(page - 2, totalPages - 4))
  const fin = Math.min(totalPages, debut + 4)
  const liste = []
  for (let i = debut; i <= fin; i++) liste.push(i)
  return liste
})

function aller(page) {
  if (page < 1 || page > props.pagination.totalPages || page === props.pagination.page) return
  emit("changer", page)
}
</script>

<template>
  <nav v-if="pagination.totalPages > 1" aria-label="Pagination" class="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 mt-4">
    <small class="text-muted">
      Page {{ pagination.page }} sur {{ pagination.totalPages }} · {{ pagination.total }} résultat(s)
    </small>
    <ul class="pagination pagination-sm mb-0">
      <li class="page-item" :class="{ disabled: pagination.page === 1 }">
        <button class="page-link" aria-label="Précédent" @click="aller(pagination.page - 1)">
          <i class="bi bi-chevron-left"></i>
        </button>
      </li>
      <li v-for="numero in pages" :key="numero" class="page-item" :class="{ active: numero === pagination.page }">
        <button class="page-link" @click="aller(numero)">{{ numero }}</button>
      </li>
      <li class="page-item" :class="{ disabled: pagination.page === pagination.totalPages }">
        <button class="page-link" aria-label="Suivant" @click="aller(pagination.page + 1)">
          <i class="bi bi-chevron-right"></i>
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.page-item.active .page-link {
  background-color: var(--vert);
  border-color: var(--vert);
}
.page-link { color: var(--vert); }
</style>
