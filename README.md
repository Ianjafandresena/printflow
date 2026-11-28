# MR Service

Application de gestion commerciale : interface Nuxt 4 et API NestJS modulaire
avec PostgreSQL.

## Modules disponibles

- Comptes, rôles et contrôle d'accès (administrateur, responsable, employé).
- Logo du magasin configurable par l’administrateur et enregistré dans la base.
- Catalogue produits avec suivi de stock et seuils d'alerte.
- Catégories de produits administrables, réutilisables dans le catalogue et protégées contre la suppression lorsqu’elles sont utilisées.
- Ventes transactionnelles : validation, calcul des totaux et décrémentation du stock.
- Prestations d'impression avec transitions de statut et suivi des échéances.
- Fournisseurs, catalogues d'achat, commandes et réception qui met le stock à jour.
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

## Exploitation et sauvegardes PostgreSQL

Les migrations ajoutent notamment la caisse, les tarifs d’impression,
les coûts/mouvements de stock, les remboursements, le journal d’activité,
les champs de récupération de mot de passe, les catégories de produits et les
paramètres du logo du magasin.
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

## Déploiement prévu : Vercel, Neon et e-mail

Neon héberge PostgreSQL; Vercel peut héberger l’interface Nuxt. L’API actuelle
est un serveur NestJS démarré avec `app.listen()` et ne peut pas être déployée
comme un serveur persistant Vercel tel quel. Prévoir un hébergeur Node pour
l’API ou une adaptation dédiée aux fonctions Vercel avant le déploiement.

Dans les variables d’environnement de Vercel, définir au minimum
`NUXT_PUBLIC_API_BASE_URL` (URL HTTPS publique de l’API). Dans l’environnement
de l’API, définir `DATABASE_URL` avec l’URL de connexion Neon, `JWT_SECRET`
(secret aléatoire d’au moins 32 caractères), `FRONTEND_ORIGIN` avec l’origine
publique exacte du frontend et `NODE_ENV=production`. Utiliser l’URL Neon
pooled pour l’application; garder l’URL directe pour les migrations si
l’environnement Neon le recommande. Exécuter `npm run db:migrate` une fois
contre la base de production, depuis un environnement sécurisé, avant la mise
en service.

Pour les e-mails, choisir un fournisseur SMTP (par exemple Brevo ou Resend) et
récupérer ses paramètres dans son tableau de bord. Définir côté API :

- `SMTP_HOST` : serveur SMTP fourni par le prestataire;
- `SMTP_PORT` : généralement `587` avec STARTTLS;
- `SMTP_SECURE=false` pour le port 587 (`true` si le prestataire impose le port 465);
- `SMTP_USER` et `SMTP_PASSWORD` : identifiants SMTP fournis par le prestataire;
- `SMTP_FROM` : adresse expéditeur vérifiée chez le prestataire, par exemple `PrintFlow <noreply@votre-domaine>`;
- `PUBLIC_APP_URL` : URL publique HTTPS du frontend, utilisée dans les liens de récupération.

Ajouter ces valeurs dans le gestionnaire de variables secrètes de l’hébergeur
de l’API (pas dans le dépôt ni dans les variables `NUXT_PUBLIC_*`). Redéployer
l’API après les avoir renseignées. Pour Vercel, renseigner ses variables
publiques dans **Project Settings → Environment Variables**; ne jamais y mettre
`SMTP_PASSWORD` ou `DATABASE_URL` sous un nom `NUXT_PUBLIC_*`.

Si l’interface et l’API sont sur des domaines différents, vérifier la politique
des cookies de session : le cookie actuel `SameSite=Lax` fonctionne sur des
sous-domaines d’un même domaine de site, mais un frontend `*.vercel.app` et une
API sur un autre domaine peuvent être considérés comme cross-site. Prévoir alors
un domaine commun ou un proxy same-origin, et valider CORS et cookies en HTTPS.

## Commandes de validation

- `npm run build` — interface
- `npm run build:api` — API
- `npm run test:api` — tests API
