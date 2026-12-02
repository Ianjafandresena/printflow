# MR Service

Application de gestion commerciale : interface Nuxt 4 et API NestJS modulaire
avec PostgreSQL.

## Modules disponibles

- Comptes, rôles et contrôle d'accès (administrateur, responsable, employé).
- Logo du magasin configurable par l’administrateur et enregistré dans la base.
- Catalogue produits avec suivi de stock et seuils d'alerte.
- État du stock sur le tableau de bord (rupture, sous le seuil, disponible) et filtre direct dans le catalogue.
- Guide intégré avec tutoriels pratiques : le formulaire réel reste interactif, les autres zones sont floutées et isolées, et chaque étape attend l’action demandée.
- Images facultatives des produits (PNG, JPEG ou WebP, 1 Mo maximum), stockées dans PostgreSQL.
- Catégories de produits administrables, réutilisables dans le catalogue et protégées contre la suppression lorsqu’elles sont utilisées.
- Ventes transactionnelles : validation, calcul des totaux et décrémentation du stock.
- Prestations d'impression avec transitions de statut et suivi des échéances.
- Fournisseurs, offres et comparateur de prix à l’unité, commandes regroupées par fournisseur, réceptions partielles, factures et paiements fournisseurs.
- Tableau de bord unique avec analyse par période et activité récente.
- Validation administrative des inscriptions et gestion des rôles et accès.
- Caisse centrale avec ouverture/clôture, rapprochement, mouvements et rapports par moyen de paiement.
- Tarifs configurables d’impression, paiement différé des crédits et reçus imprimables.
- Historique des mouvements de stock, coût moyen pondéré et marges estimées.
- Remboursements intégraux réservés à l’administrateur, avec remise en stock.
- Réinitialisation de mot de passe par lien e-mail à usage unique et outil local de secours pour l’administrateur.
- Sessions JWT en cookie HttpOnly; déconnexion et changement de mot de passe révoquent les sessions actives du compte.
- Protection contre le double-envoi des ventes/prestations par clés d’idempotence et références uniques.
- Journal d’activité consultable par l’administrateur; les secrets et contenus financiers ne sont pas copiés dans les détails du journal.

## Préparation locale

1. Installer les dépendances de l'interface et de l'API :

   ```powershell
   npm install
   npm --prefix backend install
   ```

2. Créer `backend\.env` à partir de `backend\.env.example`, puis renseigner
   l'URL de votre base PostgreSQL et un `JWT_SECRET` aléatoire d'au moins
   32 caractères. La base référencée doit exister.
3. Créer les tables de l'application :

   ```powershell
   npm run db:migrate
   ```

4. Pour utiliser l'application la première fois, créer un administrateur avec
   les variables `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD`,
   `BOOTSTRAP_ADMIN_FIRST_NAME` et `BOOTSTRAP_ADMIN_LAST_NAME`, puis exécuter
   `npm run admin:create`.
   Si un compte employé existe déjà, lui accorder le rôle administrateur en
   définissant `PROMOTE_ADMIN_EMAIL` puis en exécutant `npm run admin:promote`.
5. Démarrer les deux serveurs dans deux terminaux :

   ```powershell
   npm run dev:api
   npm run dev
   ```

Sous Windows, `demarrer-printflow.bat` ouvre les deux terminaux de démarrage.

L'interface est disponible à `http://127.0.0.1:3000` et l'API à
`http://127.0.0.1:4000/api`. Si l'adresse de l'interface change, mettre à jour
`FRONTEND_ORIGIN` côté API.

La récupération par e-mail est activée lorsque les paramètres SMTP optionnels
(`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` et `SMTP_FROM`) sont
renseignés dans `backend\.env`. En cas de perte d’accès à l’unique compte
administrateur, un opérateur ayant accès au serveur peut définir
`ADMIN_RESET_EMAIL` et `ADMIN_RESET_PASSWORD`, exécuter
`npm run admin:reset-password`, puis supprimer ces variables de son terminal.
Cette commande ne démarre pas le serveur API.

Les inscriptions publiques restent en attente jusqu'à validation par un
administrateur. Dans « Employés et accès », l'administrateur choisit le rôle
puis active le compte. Le chiffre d'affaires détaillé du tableau de bord est
réservé aux administrateurs.
Ils ne peuvent pas choisir leur rôle eux-mêmes.

## Cycle d’achat et réceptions

Une commande est créée en brouillon, puis passe par les étapes de validation et
d’envoi. La création, la validation ou l’envoi d’une commande ne modifie pas le
stock. Les livraisons sont enregistrées séparément; seule la validation d’une
réception ajoute au stock les quantités acceptées. Les quantités refusées,
observations et numéros de bons de livraison restent historisés. Un excédent
accepté est bloqué sauf autorisation explicite dans la réception. Une réception
validée ne peut être annulée que si les quantités concernées sont encore en
stock.

Les factures sont enregistrées indépendamment des commandes et peuvent être
multiples par commande. Leur validation est refusée si le cumul des factures
dépasse la valeur des marchandises acceptées. Les paiements ne sont possibles
que sur une facture validée et ne peuvent pas dépasser son solde. Un règlement
en espèces est aussi inscrit comme sortie dans la caisse ouverte; les autres
modes de paiement ne modifient pas le solde de caisse.

Le réapprovisionnement estime le besoin avec le stock maximum souhaité moins le
stock actuel et les quantités restantes des commandes déjà validées/envoyées.
Le stock minimum déclenche l’alerte. Les offres fournisseurs permettent de
comparer les prix de base et de conditionnement, la disponibilité, les
quantités minimales et les délais. Les brouillons issus du comparateur sont
regroupés par fournisseur; l’administrateur peut modifier ou supprimer un
brouillon avant validation. Les ventes diminuent actuellement le stock dès leur
enregistrement; il n’existe donc pas encore de réservation distincte du stock.
Dans ce modèle, la quantité réservée est nulle et le stock actuel représente le
stock physique disponible après les ventes enregistrées.

Le préformat imprimable se prépare dans « Approvisionnements > Besoins » :
sélectionner un produit et une offre, puis choisir « Imprimer le préformat PDF ».
La création du brouillon de commande fournisseur reste une action distincte.
L’application suit actuellement un stock global par produit; elle ne gère pas
encore plusieurs dépôts ni les dates de péremption par lot.

Les tutoriels du menu « Guide » interagissent avec les vrais champs et boutons.
Ils isolent la zone concernée, détectent les modifications/sélections et ne
permettent de continuer qu’après l’action (sauf étape passée). Créer un produit,
enregistrer une réception ou la valider effectue une vraie opération : ces
étapes sont signalées avant confirmation.

## Exploitation et sauvegardes PostgreSQL

Les migrations ajoutent notamment la caisse, les tarifs d’impression,
les coûts/mouvements de stock, les remboursements, le journal d’activité,
les champs de récupération de mot de passe, les catégories et images de produits,
les offres fournisseurs et leurs conditions ainsi que les paramètres du logo du
magasin.
Appliquer les migrations avec `npm run db:migrate` avant le prochain démarrage
de l’API après mise à jour.

Exemple de sauvegarde manuelle sous PowerShell (remplacer les paramètres par
ceux de votre serveur; ne pas enregistrer les mots de passe dans le dépôt) :

```powershell
pg_dump --format=custom --host=NOM_HOTE --port=5432 --username=NOM_UTILISATEUR --dbname=printflow --file=printflow-backup.dump
```

Restaurer d’abord dans une base de test isolée, puis vérifier les tables et les
données avant toute bascule :

```powershell
createdb --host=NOM_HOTE --port=5432 --username=NOM_UTILISATEUR printflow_restore_test
pg_restore --no-owner --dbname=printflow_restore_test printflow-backup.dump
```

En production, automatiser des sauvegardes chiffrées hors du serveur, limiter
leur accès et tester régulièrement leur restauration. La disponibilité, la
rétention et les objectifs de reprise dépendent de l’hébergeur et doivent être
configurés pour l’environnement de déploiement. Le tableau de bord se rafraîchit
périodiquement; il n’utilise pas de WebSocket.

## Déploiement : Vercel (Nuxt et NestJS) avec Neon

Le frontend Nuxt et l’API NestJS sont déployés dans deux projets Vercel reliés
au même dépôt. Le projet API utilise une fonction Node.js catch-all; le
frontend passe par un relais serveur same-origin `/api`, afin que les cookies
de session restent associés au domaine du frontend. Neon héberge PostgreSQL.

### Projet frontend

Le projet Nuxt Vercel conserve le répertoire racine du dépôt (`./`), le preset
Nuxt et la commande de build détectée (`npm run build`). Configurer
`NUXT_PUBLIC_API_BASE_URL=/api` pour que les appels navigateur restent sur le
domaine du frontend et `NUXT_API_ORIGIN` avec l’URL du projet API (sans suffixe
`/api`). Le relais `server/api/[...path].ts` transmet les chemins et cookies à
l’API. Utiliser `.env.vercel.example` comme modèle.

### Projet API

Créer un deuxième projet Vercel depuis le même dépôt avec le répertoire racine
`backend`, le preset **Other**, et la commande de build `npm run build`. Laisser
le répertoire de sortie vide : Vercel détecte `backend/api/index.js` comme
fonction Node.js. Le fichier `backend/vercel.json` réécrit tous les chemins
`/api/*` vers ce point d’entrée pour que les routes NestJS imbriquées soient
également transmises. Le démarrage de l’application NestJS est partagé entre
le serveur local et cette fonction.

Dans les variables d’environnement de ce projet API, configurer :

- `DATABASE_URL` : URL Neon **pooled**, avec `sslmode=require`;
- `JWT_SECRET` : secret aléatoire privé d’au moins 32 caractères;
- `FRONTEND_ORIGIN` : origine exacte du frontend Vercel, sans chemin;
- `NODE_ENV=production`;
- `PUBLIC_APP_URL` : origine du frontend, si les liens de récupération par
  e-mail doivent être activés.

Ne pas configurer `PORT` sur Vercel Functions. Ne jamais placer ces secrets dans
le projet frontend ni dans une variable `NUXT_PUBLIC_*`.

### Migrations Neon

Exécuter les migrations une seule fois depuis un environnement local sécurisé,
avec `MIGRATION_DATABASE_URL` défini comme URL Neon **directe** (non pooled)
dans `backend/.env`. Vérifier soigneusement l’hôte et le nom de la base avant
d’exécuter `npm run db:migrate`; ne jamais utiliser la base historique
`printflow`. L’URL directe de migration ne doit pas être ajoutée aux variables
Vercel.

Déployer d’abord le projet API et relever son URL Vercel. La renseigner comme
`NUXT_API_ORIGIN` dans le projet frontend; garder `NUXT_PUBLIC_API_BASE_URL=/api`.
Redéployer le frontend. Vérifier ensuite `GET /api/health`, l’authentification
avec cookies et les logs d’exécution des deux projets.

La récupération par e-mail est facultative. Une fois le fournisseur SMTP choisi,
configurer `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
`SMTP_PASSWORD` et `SMTP_FROM` uniquement dans les secrets du projet API.

## Commandes de validation

- `npm run build` — interface
- `npm run build:api` — API
- `npm run test:api` — tests API
