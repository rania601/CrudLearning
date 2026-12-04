# CRUD Learning

Projet d'apprentissage des opérations **CRUD** (Create, Read, Update, Delete)
avec **Angular 22** (frontend) et **.NET 11 / ASP.NET Core Minimal API** (backend),
plus une **page de connexion**.

```
CrudLearning/
├── backend/                  API REST .NET (port 3000)
│   ├── Program.cs            Point d'entrée : CORS, routes login, routes CRUD, validations
│   ├── Endpoints/CrudEndpoints.cs  Les 5 routes CRUD génériques
│   ├── AuthService.cs        Connexion / jetons (token)
│   ├── JsonDb.cs             Lecture/écriture du fichier JSON
│   ├── Models.cs             Classes User, Product, TaskItem, Account
│   └── data/db.json          Les données (créé automatiquement)
├── backend-node/             Ancienne version Node.js / Express (sans login)
└── frontend/                 Application Angular (port 4200)
    └── src/app/
        ├── app.routes.ts     /login (public) et / (protégée)
        ├── auth/             Service de connexion, intercepteur HTTP, guards
        ├── login/            Page de connexion (formulaire réactif)
        ├── home/             Page principale avec les 3 sections
        ├── api.service.ts    Appels HTTP (GET, POST, PUT, DELETE)
        ├── users/            Tableau des utilisateurs
        ├── products/         Tableau des produits (+ recherche, total)
        └── tasks/            Liste de tâches (cocher, éditer en ligne)
```

## Prérequis

- Node.js (pour Angular)
- SDK .NET 11 : https://dotnet.microsoft.com/download/dotnet/11.0

## Lancer le projet

```bash
# Terminal 1 — backend .NET
cd backend
dotnet watch run        # http://localhost:3000/api

# Terminal 2 — frontend
cd frontend
npm install
npm start               # http://localhost:4200
```

Compte de test : **admin@example.com** / **admin123**

## Comment marche la connexion

1. La page `/login` envoie `POST /api/auth/login` avec l'email et le mot de passe.
2. L'API renvoie un **jeton** (token), que le front garde dans le `localStorage`.
3. L'**intercepteur** Angular ajoute `Authorization: Bearer <token>` à chaque requête.
4. Côté .NET, un **filtre** refuse (401) les routes CRUD sans jeton valide.
5. Le **guard** Angular empêche d'ouvrir `/` sans être connecté.

Les jetons sont gardés en mémoire : si le serveur redémarre, il faut se reconnecter.

## Routes de l'API

| Méthode | URL                    | Action |
|---------|------------------------|--------|
| POST    | `/api/auth/login`      | Connexion (public) |
| POST    | `/api/auth/logout`     | Déconnexion |
| GET     | `/api/<ressource>`     | Read (liste) |
| GET     | `/api/<ressource>/:id` | Read (un élément) |
| POST    | `/api/<ressource>`     | Create |
| PUT     | `/api/<ressource>/:id` | Update |
| DELETE  | `/api/<ressource>/:id` | Delete |

`<ressource>` = `users`, `products` ou `tasks`. Pour remettre les données d'origine :
supprimer `backend/data/db.json` et relancer le serveur.
