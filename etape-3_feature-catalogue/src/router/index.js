import { createRouter, createWebHistory } from "vue-router"
import { useAuthStore } from "@/stores/auth.js"

// Pages publiques
import HomeView from "@/views/HomeView.vue"
import LivresView from "@/views/LivresView.vue"
import LivreDetailView from "@/views/LivreDetailView.vue"
import LoginView from "@/views/LoginView.vue"
import RegisterView from "@/views/RegisterView.vue"
import ProfilView from "@/views/ProfilView.vue"
import AccesRefuseView from "@/views/AccesRefuseView.vue"
import NotFoundView from "@/views/NotFoundView.vue"

const routes = [
  { path: "/", name: "accueil", component: HomeView },
  { path: "/livres", name: "livres", component: LivresView },
  { path: "/livres/:id", name: "livre-detail", component: LivreDetailView, props: true },

  // invite: true -> page reservee aux visiteurs NON connectes
  { path: "/login", name: "login", component: LoginView, meta: { invite: true } },
  { path: "/register", name: "register", component: RegisterView, meta: { invite: true } },

  // requiresAuth: true -> il faut etre connecte
  { path: "/profil", name: "profil", component: ProfilView, meta: { requiresAuth: true } },

  { path: "/acces-refuse", name: "acces-refuse", component: AccesRefuseView },
  // Toute autre adresse -> page 404
  { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundView }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Revenir en haut de la page a chaque changement de page
  scrollBehavior: () => ({ top: 0 })
})

// PROTECTION DES ROUTES (garde de navigation)
// S'execute avant CHAQUE changement de page
router.beforeEach((to) => {
  const auth = useAuthStore()

  // 1- Page qui demande d'etre connecte -> sinon on va a la connexion
  //    (on garde la page demandee dans "redirect" pour y revenir apres la connexion)
  const demandeConnexion = to.matched.some((route) => route.meta.requiresAuth)
  if (demandeConnexion && !auth.estConnecte) {
    return { name: "login", query: { redirect: to.fullPath } }
  }

  // 2- Page qui demande un role -> sinon "acces refuse"
  //    On verifie la route ET ses parents (ex: /admin/users demande admin)
  for (const route of to.matched) {
    if (route.meta.roles && !auth.aUnRole(route.meta.roles)) {
      return { name: "acces-refuse" }
    }
  }

  // 3- Un utilisateur deja connecte n'a rien a faire sur login / register
  if (to.meta.invite && auth.estConnecte) {
    return { name: "accueil" }
  }

  // Sinon: la navigation continue normalement
  return true
})

export default router
