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

## Préparer le déploiement : Vercel, Neon et API NestJS

Le frontend Nuxt peut être déployé sur Vercel. L’API NestJS actuelle lance un
serveur HTTP persistant (`app.listen()`); elle doit être hébergée sur un service
Node.js (ou adaptée séparément aux fonctions Vercel). Neon héberge PostgreSQL,
pas l’API. Aucun compte, projet, base ou déploiement n’est créé par ces étapes.

### 1. Frontend Nuxt sur Vercel

Créer un projet Vercel en important le dépôt et garder le répertoire racine
`app` (celui qui contient le `package.json` Nuxt). Le preset Nuxt détecte le
framework et sa commande `npm run build`. Importer `.env.vercel.example` dans
**Project Settings → Environment Variables**, puis remplacer
`https://api.example.com/api` par l’URL HTTPS publique de l’API. Redéployer
après avoir modifié les variables. Cette variable est publique et ne doit
contenir aucun secret.

### 2. API NestJS sur un hébergeur Node

Configurer un service Node dont le répertoire de travail est `app/backend`.
Utiliser `npm ci && npm run build` pour la compilation et
`npm run start:prod` pour démarrer. Définir les variables de
`.env.neon.example` dans le gestionnaire de secrets de cet hébergeur, pas dans
le projet frontend Vercel. Le contrôle de santé est `GET /api/health`.

### 3. Base PostgreSQL Neon et migrations

Créer une base Neon dédiée à la production, puis remplacer les valeurs
exemple dans `.env.neon.example` :

- `DATABASE_URL` : URL **pooled** de Neon pour les connexions de l’API;
- `MIGRATION_DATABASE_URL` : URL directe (non pooled) pour exécuter les
  migrations ponctuelles; si elle n’est pas renseignée, TypeORM utilise
  `DATABASE_URL`;
- `JWT_SECRET` : valeur aléatoire privée de 32 caractères minimum;
- `FRONTEND_ORIGIN` : origine exacte du frontend, sans chemin, par exemple
  `https://app.votredomaine.com`;
- `PUBLIC_APP_URL` : URL HTTPS du frontend utilisée dans les liens e-mail.

Les deux URL Neon doivent garder `sslmode=require`. Avant le premier lancement,
exécuter les migrations **une seule fois** contre la base Neon voulue, avec le
fichier privé `app/backend/.env` complété :

```powershell
Set-Location app\backend
npm ci
npm run migration:run
```

Cette commande construit l’API puis applique les migrations TypeORM. Vérifier
les URL et le nom de la base avant de la lancer : une migration de production
ne doit jamais pointer vers `printflow` ou une base de développement. Créer le
premier compte administrateur ensuite avec les variables `BOOTSTRAP_ADMIN_*`,
puis `npm run bootstrap:admin`; retirer ces variables après la création.

### 4. Domaine, cookies et e-mail

Les sessions sont dans des cookies `HttpOnly`, `Secure` en production et
`SameSite=Lax`. Pour éviter les blocages de cookies entre sites, utiliser un
domaine commun, par exemple `app.votredomaine.com` sur Vercel et
`api.votredomaine.com` pour l’API. Définir `FRONTEND_ORIGIN` à l’origine Vercel
exacte utilisée et `NUXT_PUBLIC_API_BASE_URL` à l’URL API correspondante.
Deux domaines indépendants (par exemple un `*.vercel.app` et un domaine API
tiers) peuvent rendre les cookies de session inopérants; le fonctionnement
réel doit être vérifié en HTTPS après configuration du domaine.

La récupération par e-mail est facultative. Une fois le fournisseur SMTP choisi,
configurer `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
`SMTP_PASSWORD` et `SMTP_FROM` uniquement dans les secrets de l’API. Ne jamais
placer `DATABASE_URL`, `JWT_SECRET` ou les informations SMTP dans une variable
`NUXT_PUBLIC_*`, dans le projet frontend Vercel ou dans le dépôt.

## Commandes de validation

- `npm run build` — interface
- `npm run build:api` — API
- `npm run test:api` — tests API
