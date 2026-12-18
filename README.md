# Fleurs Express – projet complet (séries 1, 2 et 3)

```
html/       Page statique Bootstrap 4
backend/    Express + Sequelize (SQLite3) + JWT + routeurs/contrôleurs + backoffice (sessions)
frontend/   React (Vite) + Redux Toolkit + Bootstrap 4
```

## Lancer
```bash
cd backend  && npm install && npm start      # http://localhost:4000
cd frontend && npm install && npm run dev    # http://localhost:3000   (le proxy Vite pointe vers le port 4000)
```
Si vous changez le port du back-end, changez-le aussi dans `frontend/vite.config.js` et relancez Vite.
Comptes : `client / client123` – `employe / employe123` (backoffice : http://localhost:3000/backoffice).
Pensez à supprimer `backend/database.sqlite` si vous voulez repartir d'une base vide.

## Architecture du back-end
| Fichier | Rôle |
|---|---|
| `routes/*.js` | Routeurs Express (`Router()`), un par entité |
| `controllers/*.js` | Logique de chaque route |
| `middleware/auth.js` | Lecture/validation du JWT : `optionnel`, `exiger`, `exigerEmploye` |

### API
| Méthode et URL | Accès | Rôle |
|---|---|---|
| `POST /api/user/login` (alias `POST /api/user`) | public | Renvoie `{ token, user: { nomComplet… } }` |
| `POST /api/user/register` | public | Crée un compte et renvoie `{ token, user }` |
| `POST /api/user/logout` | connecté | Révoque le JWT courant |
| `GET /api/user/me` | connecté | Utilisateur courant |
| `GET /api/bouquets`, `GET /api/bouquets/:id` | public* | Liste / détail |
| `POST /api/bouquets` | employé | Ajoute un bouquet avec ses fleurs `{ nom, description, image, fleurs: [{ fleurId, quantite }] }` |
| `PUT /api/bouquets/:id` | employé | Modifie un bouquet (et remplace ses fleurs si `fleurs` est fourni) |
| `DELETE /api/bouquets/:id` | employé | Supprime un bouquet |
| `GET /api/bouquets/:id/likes/count` | connecté | Nombre de likes |
| `GET /api/bouquets/:id/likes` | connecté | Utilisateurs qui ont aimé le bouquet |
| `POST /api/bouquets/:id/like` ou `POST /like?id=nn` | connecté | Like / unlike |
| `GET /api/fleurs`, `GET /api/fleurs/:id` | public* | Fleurs |
| `POST /api/achats`, `GET /api/achats` | connecté | Achat (adresse + bouquets) / historique |

\* Sans JWT valide : pas de `prix`, `likes`, `liked` pour les bouquets, ni de `prixUnitaire` pour les fleurs.

## Authentification (exercice 3)
1. `LoginForm` envoie `POST /api/user/login` ; la réponse `{ token, user }` est stockée dans Redux (`authSlice`), et copiée dans `localStorage` pour survivre à un rechargement.
2. `isAuthentificated()` et `whoIsAuthentificated()` (`src/auth.js`) lisent l'état Redux. La version de l'exercice 2 (valeurs en dur) est conservée en commentaire dans ce fichier.
3. `fetchData` / `postData` (`src/api.js`) ajoutent `Authorization: Bearer <token>` seulement si un token existe.
4. `Panier` envoie les bouquets et l'adresse à `POST /api/achats` ; le token part dans l'en-tête.
5. Logout : le front appelle `POST /api/user/logout` puis vide Redux. Le back-end enregistre l'identifiant (`jti`) du JWT dans une liste de jetons révoqués, afin qu'il soit refusé même avant son expiration.
   (Cette liste est en mémoire : elle est vidée au redémarrage du serveur. En production, on la stockerait en base.)

## Questions des séries précédentes
Voir les réponses de la série 1 dans l'ancienne version : `.navbar-expand-*` (point de rupture du menu hamburger), id lu avec `req.query.id`, problème CORS / ports différents (solutions : proxy Vite, middleware `cors`, servir le build par Express), brouillon du bouquet sauvegardé en base (`User.brouillon`).

## Git
```bash
git add .
git commit -m "Exercice 3 : authentification JWT, Redux, panier, contrôleurs"
```
Ajoutez un fichier `.gitignore` contenant `node_modules/`, `dist/` et `backend/database.sqlite`.
