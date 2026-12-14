<script setup>
import { computed } from "vue"
import { useAuthStore } from "@/stores/auth.js"

const auth = useAuthStore()

// Menu de l'espace de gestion. "admin: true" = visible seulement pour l'admin
const liens = [
  { to: "/admin", label: "Tableau de bord", icone: "bi-speedometer2", exact: true },
  { to: "/admin/livres", label: "Livres", icone: "bi-book" },
  { to: "/admin/auteurs", label: "Auteurs", icone: "bi-person-lines-fill" },
  { to: "/admin/categories", label: "Catégories", icone: "bi-bookmarks" },
  { to: "/admin/emprunts", label: "Emprunts", icone: "bi-arrow-left-right" },
  { to: "/admin/commentaires", label: "Commentaires", icone: "bi-chat-left-text", admin: true },
  { to: "/admin/users", label: "Utilisateurs", icone: "bi-people", admin: true },
  { to: "/admin/roles", label: "Rôles", icone: "bi-shield-check", admin: true }
]

const liensVisibles = computed(() => liens.filter((lien) => !lien.admin || auth.estAdmin))
</script>

<template>
  <div class="container-fluid container-xl py-4">
    <div class="row g-4">
      <!-- Menu: a gauche sur grand ecran, en haut (defilable) sur telephone -->
      <aside class="col-lg-3">
        <div class="carte p-2 menu-admin">
          <div class="small text-muted text-uppercase px-2 pt-1 pb-2 d-none d-lg-block">Gestion</div>
          <nav class="nav nav-pills flex-lg-column flex-nowrap gap-1">
            <RouterLink v-for="lien in liensVisibles" :key="lien.to" :to="lien.to" class="nav-link text-nowrap"
              :exact-active-class="lien.exact ? 'active' : ''" :active-class="lien.exact ? '' : 'active'">
              <i class="bi me-2" :class="lien.icone"></i>{{ lien.label }}
            </RouterLink>
          </nav>
        </div>
      </aside>

      <!-- La page de gestion choisie s'affiche ici (routes "children") -->
      <section class="col-lg-9">
        <RouterView />
      </section>
    </div>
  </div>
</template>

<style scoped>
.menu-admin .nav { overflow-x: auto; }
.menu-admin .nav-link { color: var(--texte); }
.menu-admin .nav-link.active {
  background-color: var(--vert);
  color: #fff;
}
</style>
