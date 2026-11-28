# Backend MR Service

API REST NestJS/TypeScript avec PostgreSQL. Les modules métier sont isolés sous
`src/`; le module d'authentification expose l'inscription, la connexion, la
session courante et la déconnexion.

## Démarrage local

1. Copier `.env.example` vers `.env`, puis définir `JWT_SECRET` avec une valeur
   aléatoire d'au moins 32 caractères.
2. Démarrer PostgreSQL 16 (`docker compose up -d` si Docker est installé).
3. Installer les dépendances avec `npm install`.
4. Appliquer le schéma avec `npm run migration:run`.
5. Démarrer l'API avec `npm run start:dev`.

L'API est disponible sur `http://127.0.0.1:4000/api`. Vérifier l'état avec
`GET /health`.

## Premier administrateur

Les inscriptions publiques créent uniquement des comptes `EMPLOYEE`. Pour
créer le premier administrateur, définir les variables `BOOTSTRAP_ADMIN_EMAIL`,
`BOOTSTRAP_ADMIN_PASSWORD`, `BOOTSTRAP_ADMIN_FIRST_NAME` et
`BOOTSTRAP_ADMIN_LAST_NAME` dans l'environnement, puis lancer
`npm run bootstrap:admin`. Le mot de passe doit comporter au moins 10 caractères
et tenir dans 72 octets UTF-8. Ne pas enregistrer ces valeurs dans le dépôt.
Pour promouvoir un compte actif déjà inscrit, définir `PROMOTE_ADMIN_EMAIL` et
lancer `npm run promote:admin`. Cette opération reste réservée à l'accès local
à la base de données; aucun endpoint public ne peut accorder le rôle admin.

## Routes d'authentification

- `POST /auth/register` — crée un compte employé et ouvre une session.
- `POST /auth/login` — authentifie un compte et ouvre une session.
- `GET /auth/me` — retourne le profil de la session courante.
- `POST /auth/logout` — ferme la session du navigateur.

La session est un JWT dans un cookie `HttpOnly`, `SameSite=Lax`, valable 8 heures.
L'API limite les requêtes et valide strictement les données reçues.

## Modules métier

- `/users` : gestion des comptes et des rôles (admin/responsable).
- `/products` : catalogue et stock; la création/modification est réservée aux administrateurs et responsables.
- `/suppliers` : fournisseurs et catalogues fournisseurs (admin/responsable).
- `/sales` : ventes, avec mise à jour transactionnelle du stock.
- `/printing-jobs` : création et suivi des prestations d'impression.
- `/purchase-orders` : commandes et réception fournisseur (admin/responsable).
- `/dashboard/summary` et `/dashboard/statistics` : indicateurs d'activité.
- `/cash` : caisse centrale, mouvements et rapport par mode de paiement (CA admin uniquement).
- `/printing-rates` : tarifs d'impression (écriture réservée à l'admin).
- `/activity-logs` : journal des écritures métier, réservé à l'admin.

Les routes métier exigent une session valide; les changements de rôle sont
réservés aux administrateurs et aux commandes d'approvisionnement à l'API
réservées aux administrateurs/responsables.

Les écritures métier authentifiées sont journalisées avec l’utilisateur, la
route, le résultat et une référence technique quand elle existe. Le journal ne
stocke pas les corps des requêtes ni les mots de passe.

## Validation

- `npm run build`
- `npm test`
