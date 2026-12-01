# Backend PrintFlow

API REST NestJS/TypeScript avec PostgreSQL. Les modules métier sont isolés sous
`src/`; le module d'authentification expose l'inscription, la connexion, la
session courante et la déconnexion.

## Démarrage local

1. Copier `.env.example` vers `.env`, puis définir `JWT_SECRET` avec une valeur
   aléatoire d'au moins 32 caractères.
2. Démarrer PostgreSQL 16 (`docker compose up -d` si Docker est installé).
3. Installer les dépendances avec `npm install`.
4. Pour le développement SaaS local, vérifier que `DATABASE_URL` cible
   `printflow_saas_dev`, jamais `printflow`, puis appliquer le schéma avec
   `npm run migration:run`.
5. Démarrer l'API avec `npm run start:dev`.

L'API est disponible sur `http://127.0.0.1:4000/api`. Vérifier l'état avec
`GET /health`.

## Administrateur historique

Les inscriptions publiques historiques créaient des comptes `EMPLOYEE`. Pour
créer un administrateur de l'application historique, définir
`BOOTSTRAP_ADMIN_EMAIL`,
`BOOTSTRAP_ADMIN_PASSWORD`, `BOOTSTRAP_ADMIN_FIRST_NAME` et
`BOOTSTRAP_ADMIN_LAST_NAME` dans l'environnement, puis lancer
`npm run bootstrap:admin`. Le mot de passe doit comporter au moins 10 caractères
et tenir dans 72 octets UTF-8. Ne pas enregistrer ces valeurs dans le dépôt.
Pour promouvoir un compte actif déjà inscrit, définir `PROMOTE_ADMIN_EMAIL` et
lancer `npm run promote:admin`. Cette opération reste réservée à l'accès local
à la base de données; aucun endpoint public ne peut accorder le rôle admin.

## Inscription entreprise et limites de membres

`POST /auth/register` crée dans une seule transaction un utilisateur global,
une entreprise et son membership actif `OWNER`. L'inscription demande prénom,
nom, e-mail, entreprise, mot de passe, confirmation identique et acceptation des
conditions; le mot de passe est revérifié côté serveur. Les comptes propriétaires
sont actifs immédiatement. Le champ `terms_accepted_at` conserve l'horodatage
d'acceptation; le contenu juridique des conditions reste à fournir avant une
mise en service publique.
Les identités rattachées à un membership sont marquées `requires_company_context`
et ne peuvent pas accéder aux routes legacy non cloisonnées lorsque le flag SaaS
global reste désactivé.

Chaque entreprise commence avec une limite de 2 memberships hors `OWNER`.
`PENDING`, `ACTIVE` et `SUSPENDED` comptent; `REVOKED` libère une place. La
création, la réactivation et la modification de la limite verrouillent la ligne
entreprise dans une transaction PostgreSQL. Un e-mail déjà rattaché à un compte
global réutilise cette identité sans remplacer son profil ni son mot de passe.
Un mot de passe temporaire est requis uniquement pour créer une nouvelle
identité.

Les routes `GET/POST/PATCH /companies/members` utilisent le contexte entreprise
authentifié et les rôles du membership. `OWNER` peut attribuer `COMPANY_ADMIN`;
les administrateurs d'entreprise gèrent les rôles `MANAGER` et `EMPLOYEE`, et
les responsables peuvent gérer les `EMPLOYEE`.

## Administration Wavolution

Les sessions plateforme utilisent `platform_token`, une audience et une clé de
signature distinctes de la session entreprise. Aucun compte plateforme n'est
créé automatiquement à l'inscription. Après l'inscription explicite de
l'identité choisie, l'accès doit être accordé localement sur la base dédiée:

1. Pointer `DATABASE_URL` vers la base locale `printflow_saas_dev`.
2. Définir `PLATFORM_ADMIN_EMAIL` et la même valeur dans
   `PLATFORM_ADMIN_CONFIRM_EMAIL`.
3. Exécuter `npm run provision:platform-admin`.

La commande vérifie l'URL et `current_database()` et refuse toute autre base,
notamment `printflow`. Elle ne modifie pas le rôle historique `User.role`.
La console se trouve sous `/plateforme/connexion`; les limites se règlent
entreprise par entreprise. Le champ actuel `member_limit` constitue un plafond
technique initial, pas encore un modèle commercial d'abonnement.

## Routes d'authentification

- `POST /auth/register` — crée l'identité globale, la première entreprise et le
  membership `OWNER`; la connexion est ensuite établie par le frontend.
- `POST /auth/login` — authentifie un compte et ouvre une session.
- `GET /auth/me` — retourne le profil de la session courante.
- `POST /auth/logout` — ferme la session du navigateur.
- `GET /companies/mine` et `POST /companies/select` — lister et sélectionner
  une appartenance active, sans placer le rôle métier dans le JWT.
- `POST /platform/auth/login`, `GET /platform/companies` et
  `PATCH /platform/companies/:companyId/quota` — administration réservée à
  `PlatformAdminAccount`.

La session est un JWT dans un cookie `HttpOnly`, `SameSite=Lax`, valable 8 heures.
L'API limite les requêtes et valide strictement les données reçues.

## Modules métier

- `/users` : gestion des comptes et des rôles (admin/responsable).
- `/companies/members` : memberships et places disponibles pour l'entreprise
  authentifiée; ne remplace pas l'identité globale `User`.
- `/products` : catalogue et stock; la création/modification est réservée aux administrateurs et responsables.
- `/suppliers` : fournisseurs et catalogues fournisseurs (admin/responsable).
- `/sales` : ventes isolées par entreprise en contexte SaaS, avec produits,
  acteurs, remboursements et mouvements de stock rattachés au même tenant.
  Les clés d'idempotence sont distinctes par entreprise.
- `/printing-jobs` : création et suivi des prestations d'impression.
- `/purchase-orders` : commandes et réception fournisseur (admin/responsable).
- `/dashboard/summary` et `/dashboard/statistics` : indicateurs historiques.
  Ils sont refusés en contexte entreprise tant que toutes leurs sources, dont
  l'imprimerie, ne sont pas isolées.
- `/cash` : sessions et mouvements isolés par entreprise. Le rapport global est
  refusé en contexte entreprise tant que les données d'imprimerie ne sont pas
  tenant-scopées.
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

Les Les tests PostgreSQL d'isolation et d'inscription nécessitent
`SAAS_TEST_DATABASE_URL` pointant
vers la base locale dédiée `printflow_saas_dev`; ils sont ignorés sans cette
variable. Avant toute migration SaaS locale, vérifier que `DATABASE_URL` cible
`printflow_saas_dev` et jamais `printflow`. La migration des ventes conserve les
enregistrements historiques sans leur attribuer arbitrairement une entreprise;
son retour arrière est bloqué dès que des données tenant-scopées existent.
