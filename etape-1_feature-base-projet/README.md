# Projet 2 – Frontend de la bibliothèque (Vue.js)

Suite du projet 1 (API Express + Sequelize). Ce site Vue.js (Composition API) utilise l'API du projet 1.

## Lancer le projet

Il faut lancer **les deux** projets en même temps, dans deux terminaux.

**Terminal 1 – le backend (projet 1)**
```bash
cd projet-bibliotheque      # dossier du projet 1
npm start                   # http://localhost:5000
```
(La première fois : `npm run seed` pour créer les données de départ.)

**Terminal 2 – le frontend (ce projet)**
```bash
cd projet-bibliotheque-frontend
npm install                 # seulement la première fois
npm run dev                 # http://localhost:5173
```

Puis ouvrir **http://localhost:5173** dans le navigateur.

Si le backend n'est pas sur le port 5000 : copier `.env.example` en `.env` et changer `VITE_API_URL`.

### Comptes de test (créés par `npm run seed` du projet 1)
| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@biblio.ca | Password123 |
| Bibliothécaire | biblio@biblio.ca | Password123 |
| Membre | membre@biblio.ca | Password123 |

---

## Où trouver chaque exigence de l'énoncé

| Exigence | Fichiers |
|---|---|
| Page d'accueil + barre et menus de navigation | `views/HomeView.vue`, `components/NavBar.vue` |
| Connexion et protection des routes | `views/LoginView.vue`, `stores/auth.js`, `router/index.js` (`beforeEach`) |
| CRUD de chaque table | `views/admin/` (voir tableau ci-dessous) |
| Module axios + services pour tous les endpoints | `services/api.js` + un service par table |
| Pinia (gestion d'état) | `stores/auth.js`, `stores/livre.js`, `stores/reference.js`, `stores/notification.js` |
| Authentification et autorisations | `stores/auth.js`, `router/index.js`, `services/api.js` (token dans chaque requête) |
| Validations des formulaires | `utils/validations.js` + chaque formulaire (mêmes règles que le backend) |
| Pages adaptées aux tailles d'écran | Bootstrap 5 (grille `col-*`, menu hamburger, tableaux défilants) |
| Images (multer) | `components/ImageChamp.vue` + envoi en `FormData` |
| Pagination | `components/PaginationBar.vue` (utilise `?page=&limit=` du backend) |

### CRUD par table
| Table | Create | Read | Update | Delete |
|---|---|---|---|---|
| Livre | `LivreFormView` | `LivresView`, `LivreDetailView`, `LivresAdminView` | `LivreFormView` | `LivresAdminView` |
| Auteur | `AuteurFormView` | `AuteursAdminView` | `AuteurFormView` | `AuteursAdminView` |
| Categorie | `CategorieFormView` | `CategoriesAdminView`, accueil | `CategorieFormView` | `CategoriesAdminView` |
| Emprunt | bouton « Emprunter » (`LivreDetailView`) | `EmpruntsAdminView`, `ProfilView` | « Retour » (`EmpruntsAdminView`) | `EmpruntsAdminView` (admin) |
| Commentaire | `LivreDetailView` | `LivreDetailView`, `CommentairesAdminView` | `LivreDetailView` (son commentaire) | `LivreDetailView`, `CommentairesAdminView` |
| User | `RegisterView`, `UserFormView` | `UsersAdminView` | `UserFormView` (+ rôles) | `UsersAdminView` |
| Role | `RolesAdminView` | `RolesAdminView` | `RolesAdminView` | `RolesAdminView` |

### Qui voit quoi (autorisations)
- **Visiteur** : accueil, catalogue, fiche d'un livre, connexion, inscription.
- **Membre** : + emprunter, commenter (ajouter/modifier/supprimer ses avis), « Mes emprunts ».
- **Bibliothécaire** : + espace Gestion : livres, auteurs, catégories, emprunts.
- **Admin** : + commentaires, utilisateurs, rôles.

Les mêmes règles sont vérifiées par le backend (`verifierToken` et `autorise`) : le frontend ne fait que cacher ce qui n'est pas permis.

---

## Structure

```
src/
├── main.js              Démarrage : Vue + Pinia + Router + Bootstrap
├── App.vue              Navbar + page actuelle (RouterView) + pied de page
├── assets/main.css      Couleurs et style du site
├── services/            axios : une fonction par route du backend
├── stores/              Pinia : utilisateur connecté, catalogue, listes partagées, messages
├── router/index.js      Les adresses des pages + protection des routes
├── utils/               Règles de validation + petites fonctions (images, dates, erreurs)
├── components/          Morceaux réutilisables (NavBar, Pagination, LivreCard...)
└── views/               Les pages (views/admin = espace de gestion)
```

---

## Plan GitHub (2 branches minimum par personne)

Exemple pour une équipe de 4 (adapter les noms) :

| Personne | Branche 1 | Branche 2 |
|---|---|---|
| 1 | `feature/base-auth` (services, stores, router, login, register, navbar) | `feature/profil` |
| 2 | `feature/catalogue` (accueil, catalogue, détail, commentaires) | `feature/admin-livres` |
| 3 | `feature/admin-auteurs` | `feature/admin-categories` |
| 4 | `feature/admin-emprunts` | `feature/admin-users-roles` |

Commandes pour chaque branche :
```bash
git checkout main
git pull
git checkout -b feature/nom-de-la-branche
# ... ajouter / modifier les fichiers ...
git add .
git commit -m "Ajout de la page ..."
git push -u origin feature/nom-de-la-branche
# Sur GitHub : créer une Pull Request puis "Merge" dans main
```
