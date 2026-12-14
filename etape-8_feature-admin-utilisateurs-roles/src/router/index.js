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

// Pages de gestion (admin / bibliothecaire)
import AdminLayout from "@/views/admin/AdminLayout.vue"
import TableauBordView from "@/views/admin/TableauBordView.vue"
import LivresAdminView from "@/views/admin/LivresAdminView.vue"
import LivreFormView from "@/views/admin/LivreFormView.vue"
import AuteursAdminView from "@/views/admin/AuteursAdminView.vue"
import AuteurFormView from "@/views/admin/AuteurFormView.vue"
import CategoriesAdminView from "@/views/admin/CategoriesAdminView.vue"
import CategorieFormView from "@/views/admin/CategorieFormView.vue"
import EmpruntsAdminView from "@/views/admin/EmpruntsAdminView.vue"
import CommentairesAdminView from "@/views/admin/CommentairesAdminView.vue"
import UsersAdminView from "@/views/admin/UsersAdminView.vue"
import UserFormView from "@/views/admin/UserFormView.vue"
import RolesAdminView from "@/views/admin/RolesAdminView.vue"

// Raccourcis pour les "meta" (informations sur qui peut voir la page)
const GESTION = ["admin", "bibliothecaire"]
const ADMIN = ["admin"]

const routes = [
  { path: "/", name: "accueil", component: HomeView },
  { path: "/livres", name: "livres", component: LivresView },
  { path: "/livres/:id", name: "livre-detail", component: LivreDetailView, props: true },

  // invite: true -> page reservee aux visiteurs NON connectes
  { path: "/login", name: "login", component: LoginView, meta: { invite: true } },
  { path: "/register", name: "register", component: RegisterView, meta: { invite: true } },

  // requiresAuth: true -> il faut etre connecte
  { path: "/profil", name: "profil", component: ProfilView, meta: { requiresAuth: true } },

  // Espace de gestion: il faut etre connecte ET avoir le bon role
  {
    path: "/admin",
    component: AdminLayout,
    meta: { requiresAuth: true, roles: GESTION },
    children: [
      { path: "", name: "admin", component: TableauBordView },

      { path: "livres", name: "admin-livres", component: LivresAdminView },
      { path: "livres/nouveau", name: "admin-livre-ajout", component: LivreFormView },
      { path: "livres/:id/modifier", name: "admin-livre-modif", component: LivreFormView, props: true },

      { path: "auteurs", name: "admin-auteurs", component: AuteursAdminView },
      { path: "auteurs/nouveau", name: "admin-auteur-ajout", component: AuteurFormView },
      { path: "auteurs/:id/modifier", name: "admin-auteur-modif", component: AuteurFormView, props: true },

      { path: "categories", name: "admin-categories", component: CategoriesAdminView },
      { path: "categories/nouveau", name: "admin-categorie-ajout", component: CategorieFormView },
      { path: "categories/:id/modifier", name: "admin-categorie-modif", component: CategorieFormView, props: true },

      { path: "emprunts", name: "admin-emprunts", component: EmpruntsAdminView },

      // Pages reservees a l'admin seulement
      { path: "commentaires", name: "admin-commentaires", component: CommentairesAdminView, meta: { roles: ADMIN } },
      { path: "users", name: "admin-users", component: UsersAdminView, meta: { roles: ADMIN } },
      { path: "users/nouveau", name: "admin-user-ajout", component: UserFormView, meta: { roles: ADMIN } },
      { path: "users/:id/modifier", name: "admin-user-modif", component: UserFormView, props: true, meta: { roles: ADMIN } },
      { path: "roles", name: "admin-roles", component: RolesAdminView, meta: { roles: ADMIN } }
    ]
  },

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
