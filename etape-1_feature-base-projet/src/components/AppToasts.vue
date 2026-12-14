<script setup>
import { useNotificationStore } from "@/stores/notification.js"

// Affiche les messages du store "notification" (succes, erreur, info)
const notification = useNotificationStore()
</script>

<template>
  <div class="position-fixed top-0 end-0 p-3" style="z-index: 2000; margin-top: 60px">
    <div v-for="message in notification.messages" :key="message.id"
      class="alert shadow-sm d-flex align-items-start gap-2 mb-2"
      :class="`alert-${message.type}`" role="alert" style="min-width: 260px; max-width: 360px">
      <i class="bi" :class="{
        'bi-check-circle-fill': message.type === 'success',
        'bi-exclamation-triangle-fill': message.type === 'danger',
        'bi-info-circle-fill': message.type === 'info'
      }"></i>
      <span class="flex-grow-1">{{ message.texte }}</span>
      <button type="button" class="btn-close btn-sm" aria-label="Fermer" @click="notification.fermer(message.id)"></button>
    </div>
  </div>
</template>
