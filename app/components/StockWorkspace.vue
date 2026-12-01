<template>
  <div class="stock-workspace">
    <PageHeading :title="heading.title" :subtitle="heading.subtitle">
      <template #actions>
        <button
          v-if="canManage && view === 'transfers'"
          class="secondary-button"
          @click="showLocationForm = !showLocationForm"
        >
          <Plus :size="16" /> {{ showLocationForm ? 'Fermer' : 'Nouveau dépôt' }}
        </button>
        <button
          v-if="canManage && ['entries', 'exits', 'transfers', 'counts'].includes(view)"
          class="primary-button"
          @click="toggleForm"
        >
          <Plus :size="16" /> {{ showForm ? 'Fermer' : heading.action }}
        </button>
        <button class="filter-button" :disabled="loading" @click="loadPage">
          <RefreshCw :size="15" /> Actualiser
        </button>
      </template>
    </PageHeading>

    <StockNavigation />
    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <template v-if="view === 'dashboard'">
      <section class="panel stock-period-filters">
        <label>Dépôt
          <select v-model="locationId" @change="loadPage">
            <option value="">Tous les dépôts</option>
            <option v-for="location in locations" :key="location.id" :value="location.id">{{ location.name }}</option>
          </select>
        </label>
        <label>Du<input v-model="from" type="date" @change="loadPage" /></label>
        <label>Au<input v-model="to" type="date" @change="loadPage" /></label>
      </section>

      <div v-if="loading && !dashboard" class="data-message">Chargement du tableau de bord…</div>
      <template v-else-if="dashboard">
        <section class="stock-metric-grid">
          <article class="panel stock-metric"><span>Produits suivis</span><strong>{{ dashboard.trackedProducts }}</strong></article>
          <article class="panel stock-metric"><span>Valeur du stock</span><strong>{{ dashboard.stockValue === null ? 'Non disponible' : formatMoney(dashboard.stockValue) }}</strong><small v-if="dashboard.unknownCostCount">{{ dashboard.unknownCostCount }} produit(s) sans coût connu</small></article>
          <NuxtLink to="/gestion-stock/alertes" class="panel stock-metric metric-warning"><span>En rupture</span><strong>{{ dashboard.outOfStock }}</strong></NuxtLink>
          <NuxtLink to="/gestion-stock/alertes" class="panel stock-metric metric-caution"><span>Sous le seuil</span><strong>{{ dashboard.belowMinimum }}</strong></NuxtLink>
          <article class="panel stock-metric"><span>Entrées de la période</span><strong>{{ quantity(dashboard.entries) }}</strong></article>
          <article class="panel stock-metric"><span>Sorties de la période</span><strong>{{ quantity(dashboard.exits) }}</strong></article>
          <article class="panel stock-metric"><span>Consommation interne</span><strong>{{ quantity(dashboard.internalConsumption) }}</strong></article>
          <article class="panel stock-metric"><span>Consommation production</span><strong>{{ quantity(dashboard.productionConsumption) }}</strong></article>
          <article class="panel stock-metric"><span>Pertes et péremptions</span><strong>{{ quantity(dashboard.losses) }}</strong></article>
        </section>

        <section class="stock-chart-grid">
          <article class="panel stock-chart">
            <div class="panel-heading"><div><h2>Entrées et sorties</h2><p>Quantités enregistrées chaque jour sur la période</p></div></div>
            <div v-if="dashboard.flow.length" class="flow-chart">
              <div v-for="day in dashboard.flow" :key="day.date" class="flow-day">
                <span class="flow-bars">
                  <i class="flow-entry" :style="{ height: barHeight(day.entries, maxFlow) }" :title="`Entrées : ${quantity(day.entries)}`" />
                  <i class="flow-exit" :style="{ height: barHeight(day.exits, maxFlow) }" :title="`Sorties : ${quantity(day.exits)}`" />
                </span>
                <small>{{ shortDate(day.date) }}</small>
              </div>
            </div>
            <div v-else class="stock-empty">Aucun mouvement enregistré sur cette période.</div>
            <div class="chart-legend"><span><i class="flow-entry" /> Entrées</span><span><i class="flow-exit" /> Sorties</span></div>
          </article>
          <article class="panel stock-chart">
            <div class="panel-heading"><div><h2>Sorties par motif</h2><p>Hors transferts entre dépôts</p></div></div>
            <div v-if="dashboard.exitsByType.length" class="stock-breakdown">
              <div v-for="item in dashboard.exitsByType" :key="item.type" class="breakdown-row">
                <span>{{ movementLabels[item.type] ?? item.type }}</span><strong>{{ quantity(item.quantity) }}</strong>
                <i><b :style="{ width: barHeight(item.quantity, maxExit) }" /></i>
              </div>
            </div>
            <div v-else class="stock-empty">Aucune sortie enregistrée sur cette période.</div>
          </article>
          <article class="panel stock-chart value-chart">
            <div class="panel-heading"><div><h2>Évolution de la valeur</h2><p>Uniquement à partir des instantanés enregistrés</p></div></div>
            <div v-if="dashboard.valueTrend.length" class="value-trend">
              <div v-for="point in dashboard.valueTrend" :key="point.date" class="value-point">
                <span :style="{ height: barHeight(Number(point.value), maxValue) }" :title="formatMoney(point.value)" />
                <small>{{ shortDate(point.date) }}</small>
              </div>
            </div>
            <div v-else class="stock-empty">Aucun historique de valorisation disponible pour cette période.</div>
          </article>
        </section>

        <section class="panel data-panel">
          <div class="panel-heading"><div><h2>Derniers mouvements</h2><p>Les transferts restent exclus des consommations</p></div><NuxtLink class="text-button" to="/gestion-stock/mouvements">Voir l’historique</NuxtLink></div>
          <div v-if="dashboard.recentMovements.length" class="table-wrap">
            <table><thead><tr><th>Date</th><th>Produit</th><th>Type</th><th>Quantité</th><th>Dépôt</th><th>Utilisateur</th></tr></thead>
              <tbody><tr v-for="movement in dashboard.recentMovements" :key="movement.id">
                <td>{{ formatDate(movement.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
                <td><strong>{{ movement.product.name }}</strong><span>{{ movement.product.sku }}</span></td>
                <td>{{ movementLabels[movement.type] ?? movement.type }}</td>
                <td>{{ signedQuantity(movement.quantityChange) }}</td><td>{{ movement.location?.name ?? '—' }}</td>
                <td>{{ movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '—' }}</td>
              </tr></tbody>
            </table>
          </div>
          <div v-else class="stock-empty">Aucun mouvement enregistré.</div>
        </section>
      </template>
    </template>

    <template v-else-if="view === 'state' || view === 'alerts'">
      <section class="panel data-panel" :data-tour-scope="view === 'alerts' ? 'stock-alerts-panel' : view === 'state' ? 'stock-state-panel' : undefined">
        <div class="panel-heading"><div><h2 :data-tour="view === 'alerts' ? 'stock-alerts-heading' : undefined">{{ view === 'alerts' ? 'Alertes de stock' : 'État des stocks' }}</h2><p>{{ result.total }} produit(s) · quantités du dépôt sélectionné</p></div><button class="secondary-button" :disabled="exporting || !result.total" @click="exportStockState">{{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button></div>
        <div class="table-filters stock-filters" :data-tour="view === 'alerts' ? 'stock-alert-filters' : view === 'state' ? 'stock-state-filters' : undefined">
          <label>Rechercher<input v-model.trim="search" type="search" placeholder="Nom ou référence" @input="debouncedLoad" /></label>
          <label>Catégorie<input v-model.trim="category" type="search" placeholder="Toutes les catégories" @input="debouncedLoad" /></label>
          <label>Dépôt<select v-model="locationId" @change="loadPage"><option value="">Dépôt principal</option><option v-for="location in locations" :key="location.id" :value="location.id">{{ location.name }}</option></select></label>
          <label v-if="view === 'state'">État<select v-model="status" @change="loadPage"><option value="">Tous</option><option value="available">Disponible</option><option value="low">Stock faible</option><option value="out">Rupture</option></select></label>
        </div>
        <div v-if="loading" class="data-message">Chargement de l’état du stock…</div>
        <div v-else-if="result.items.length === 0" class="empty-state"><Package :size="28" /><strong>{{ view === 'alerts' ? 'Aucune alerte de stock' : 'Aucun produit suivi' }}</strong><span>{{ view === 'alerts' ? 'Aucun produit n’a atteint son seuil minimum.' : 'Les produits suivis apparaîtront ici.' }}</span></div>
        <div v-else class="table-wrap">
          <table><thead><tr>
            <th><button class="stock-sort" @click="sortBy('sku')">Référence {{ sortIndicator('sku') }}</button></th>
            <th><button class="stock-sort" @click="sortBy('name')">Produit {{ sortIndicator('name') }}</button></th>
            <th><button class="stock-sort" @click="sortBy('category')">Catégorie {{ sortIndicator('category') }}</button></th>
            <th>Dépôt</th><th><button class="stock-sort" @click="sortBy('quantity')">Disponible {{ sortIndicator('quantity') }}</button></th>
            <th><button class="stock-sort" @click="sortBy('minimumStock')">Seuil {{ sortIndicator('minimumStock') }}</button></th>
            <th v-if="canManage"><button class="stock-sort" @click="sortBy('unitCost')">Coût moyen {{ sortIndicator('unitCost') }}</button></th>
            <th v-else>Coût moyen</th>
            <th v-if="canManage"><button class="stock-sort" @click="sortBy('stockValue')">Valeur {{ sortIndicator('stockValue') }}</button></th>
            <th v-else>Valeur</th>
            <th><button class="stock-sort" @click="sortBy('status')">État {{ sortIndicator('status') }}</button></th>
          </tr></thead>
            <tbody><tr v-for="item in result.items" :key="item.id">
              <td>{{ item.sku }}</td><td><button class="stock-product-link" @click="openProductStock(item.id)">{{ item.name }}</button><span>{{ item.unitCode }}</span></td>
              <td>{{ item.category || '—' }}</td><td>{{ selectedLocationName }}</td>
              <td><strong>{{ quantity(item.quantity) }} {{ item.unitCode }}</strong></td><td>{{ quantity(item.minimumStock) }}</td>
              <td>{{ item.unitCost === null ? '—' : formatMoney(item.unitCost) }}</td><td>{{ item.stockValue === null ? '—' : formatMoney(item.stockValue) }}</td>
              <td><span class="badge" :data-tour="view === 'alerts' && item.id === result.items[0]?.id ? 'stock-alert-status' : undefined" :class="item.status === 'out' ? 'critical' : item.status === 'low' ? 'progress' : 'paid'">{{ item.status === 'out' ? 'Rupture' : item.status === 'low' ? 'Stock faible' : 'Disponible' }}</span></td>
            </tr></tbody>
          </table>
        </div>
        <StockPagination :page="result.page" :page-size="result.pageSize" :total="result.total" :disabled="loading" @change="setPage" />
      </section>
      <section v-if="selectedProductStock" class="panel stock-detail">
        <div class="panel-heading"><div><h2>Historique du stock · {{ selectedProductStock.product.name }}</h2><p>{{ selectedProductStock.product.sku }} · seuil d’alerte {{ quantity(selectedProductStock.product.minimumStock) }}</p></div><button class="icon-button" aria-label="Fermer la fiche stock" @click="selectedProductStock = null"><X :size="17" /></button></div>
        <div class="stock-location-cards"><article v-for="balance in selectedProductStock.locations" :key="balance.id"><span>{{ balance.name }}</span><strong>{{ quantity(balance.quantity) }} {{ selectedProductStock.product.unitCode }}</strong><small>Valeur : {{ balance.stockValue === null ? '—' : formatMoney(balance.stockValue) }}</small></article></div>
        <div v-if="selectedProductStock.movements.length" class="table-wrap"><table><thead><tr><th>Date</th><th>Mouvement</th><th>Quantité</th><th>Dépôt</th><th>Origine</th><th>Utilisateur</th></tr></thead><tbody>
          <tr v-for="movement in selectedProductStock.movements" :key="movement.id"><td>{{ formatDate(movement.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td><td>{{ movementLabels[movement.type] ?? movement.type }}</td><td>{{ signedQuantity(movement.quantityChange) }}</td><td>{{ movement.location?.name ?? '—' }}</td><td>{{ movement.operation?.sourceReference || sourceLabels[movement.operation?.sourceType ?? ''] || movement.operation?.sourceType || '—' }}</td><td>{{ movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '—' }}</td></tr>
        </tbody></table></div><div v-else class="stock-empty">Aucun mouvement enregistré pour ce produit.</div>
      </section>
    </template>

    <template v-else-if="view === 'movements'">
      <nav class="movement-actions" aria-label="Opérations de stock">
        <NuxtLink to="/gestion-stock/mouvements" exact-active-class="active">Historique</NuxtLink>
        <NuxtLink to="/gestion-stock/entrees">Nouvelle entrée</NuxtLink>
        <NuxtLink to="/gestion-stock/sorties">Nouvelle sortie</NuxtLink>
        <NuxtLink to="/gestion-stock/transferts">Nouveau transfert</NuxtLink>
      </nav>
      <section class="panel data-panel">
        <div class="panel-heading"><div><h2>Historique des mouvements</h2><p>{{ result.total }} mouvement(s) · pagination côté serveur</p></div><button class="secondary-button" :disabled="exporting || !result.total" @click="exportMovements">{{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button></div>
        <div class="table-filters stock-filters">
          <label>Rechercher<input v-model.trim="search" type="search" placeholder="Produit, référence, opération ou utilisateur" @input="debouncedLoad" /></label>
          <label>Du<input v-model="from" type="date" @change="loadPage" /></label><label>Au<input v-model="to" type="date" @change="loadPage" /></label>
          <label>Produit<select v-model="productFilter" @change="loadPage"><option value="">Tous les produits</option><option v-for="product in products" :key="product.id" :value="product.id">{{ product.sku }} · {{ product.name }}</option></select></label>
          <label>Type<select v-model="typeFilter" @change="loadPage"><option value="">Tous les types</option><option v-for="(label, type) in movementLabels" :key="type" :value="type">{{ label }}</option></select></label>
          <label>Dépôt<select v-model="locationId" @change="loadPage"><option value="">Tous les dépôts</option><option v-for="location in locations" :key="location.id" :value="location.id">{{ location.name }}</option></select></label>
          <label>Utilisateur<select v-model="userFilter" @change="loadPage"><option value="">Tous les utilisateurs</option><option v-for="user in movementUsers" :key="user.id" :value="user.id">{{ user.firstName }} {{ user.lastName }}</option></select></label>
          <label>Origine<select v-model="originFilter" @change="loadPage"><option value="">Toutes les origines</option><option value="SALE">Vente</option><option value="PURCHASE_RECEIPT">Réception d’achat</option><option value="STOCK_ENTRY">Entrée manuelle</option><option value="PRINTING_JOB">Commande d’impression</option><option value="SUPPLIER_RETURN">Retour fournisseur</option><option value="STOCK_EXIT_REVERSAL">Contre-passation</option><option value="STOCK_TRANSFER">Transfert</option><option value="STOCK_COUNT">Inventaire</option></select></label>
        </div>
        <div v-if="loading" class="data-message">Chargement des mouvements…</div>
        <div v-else-if="result.items.length === 0" class="empty-state"><History :size="28" /><strong>Aucun mouvement trouvé</strong><span>Essayez d’élargir les filtres ou enregistrez une opération de stock.</span></div>
        <div v-else class="table-wrap">
          <table><thead><tr><th>Date</th><th>Référence</th><th>Produit</th><th>Type</th><th>Quantité</th><th>Dépôt</th><th>Coût</th><th>Utilisateur</th><th>Origine</th><th>Statut</th><th /></tr></thead>
            <tbody><tr v-for="movement in result.items" :key="movement.id">
              <td>{{ formatDate(movement.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td><td>{{ movement.reference || '—' }}</td>
              <td><strong>{{ movement.product?.name ?? '—' }}</strong><span>{{ movement.product?.sku ?? '' }}</span></td>
              <td>{{ movementLabels[movement.type] ?? movement.type }}</td><td>{{ signedQuantity(movement.quantityChange) }}</td>
              <td>{{ movement.location?.name ?? '—' }}</td><td>{{ movement.unitCost === null ? '—' : formatMoney(movement.unitCost) }}</td>
              <td>{{ movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '—' }}</td>
              <td>{{ movement.operation?.sourceReference || sourceLabels[movement.operation?.sourceType ?? ''] || movement.operation?.sourceType || '—' }}</td>
              <td><span class="badge" :class="movement.operation?.status === 'REVERSED' ? 'neutral' : 'done'">{{ movement.operation?.status === 'REVERSED' ? 'Contre-passé' : 'Validé' }}</span></td><td><button class="table-action" @click="openMovement(movement.id)">Détail</button></td>
            </tr></tbody>
          </table>
        </div>
        <StockPagination :page="result.page" :page-size="result.pageSize" :total="result.total" :disabled="loading" @change="setPage" />
      </section>
      <section v-if="selectedMovement" class="panel stock-detail">
        <div class="panel-heading"><div><h2>Détail du mouvement</h2><p>{{ selectedMovement.reference || selectedMovement.id }}</p></div><button class="icon-button" aria-label="Fermer le détail" @click="selectedMovement = null"><X :size="17" /></button></div>
        <dl><div><dt>Produit</dt><dd>{{ selectedMovement.product?.name }}</dd></div><div><dt>Type</dt><dd>{{ movementLabels[selectedMovement.type] ?? selectedMovement.type }}</dd></div><div><dt>Statut</dt><dd>{{ selectedMovement.operation?.status === 'REVERSED' ? 'Contre-passé' : 'Validé' }}</dd></div><div><dt>Raison</dt><dd>{{ selectedMovement.reason || '—' }}</dd></div><div><dt>Commentaire</dt><dd>{{ selectedMovement.operation?.comment || '—' }}</dd></div><div><dt>Origine</dt><dd>{{ selectedMovement.operation?.sourceReference || sourceLabels[selectedMovement.operation?.sourceType ?? ''] || selectedMovement.operation?.sourceType || '—' }}</dd></div><div><dt>Dépôt</dt><dd>{{ selectedMovement.location?.name || '—' }}</dd></div></dl>
        <form v-if="showReverseForm" class="business-form stock-reversal-form" @submit.prevent="reverseMovement">
          <label>Motif de correction<input v-model.trim="reverseReason" minlength="3" maxlength="100" required /></label>
          <label>Commentaire facultatif<input v-model.trim="reverseComment" maxlength="1000" /></label>
          <p class="form-wide">La contre-passation remettra les quantités en stock et conservera les deux opérations dans l’historique.</p>
          <div class="form-actions form-wide"><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Contre-passation…' : 'Confirmer la contre-passation' }}</button><button class="secondary-button" type="button" @click="showReverseForm = false">Annuler</button></div>
        </form>
        <button
          v-else-if="canManage && selectedMovement.operation?.status === 'POSTED' && isManualExit(selectedMovement.operation.type)"
          class="secondary-button"
          :disabled="saving"
          @click="showReverseForm = true"
        >Contre-passer cette sortie</button>
      </section>
    </template>

    <template v-else-if="view === 'entries' || view === 'exits'">
      <section v-if="showForm && canManage" class="panel form-panel">
        <div class="panel-heading"><div><h2>{{ view === 'entries' ? 'Enregistrer une entrée' : editingDraft ? `Modifier le brouillon ${editingDraft.reference}` : 'Préparer une sortie' }}</h2><p>{{ view === 'entries' ? 'Pour une entrée qui ne provient pas d’une réception d’achat.' : 'Enregistrer le brouillon ne modifie pas le stock. La sortie ne sera appliquée qu’après validation.' }}</p></div></div>
        <form class="business-form stock-operation-form" @submit.prevent="submitManualOperation">
          <label>Dépôt<select v-model="locationId" required><option disabled value="">Choisir un dépôt</option><option v-for="location in locations" :key="location.id" :value="location.id">{{ location.name }}</option></select></label>
          <label v-if="view === 'entries'">Motif<select v-model="entryType"><option value="MANUAL_ENTRY">Entrée manuelle</option><option value="CUSTOMER_RETURN">Retour client réutilisable</option></select></label>
          <label v-else>Motif<select v-model="exitType" @change="onExitTypeChange"><option value="INTERNAL_CONSUMPTION">Consommation interne</option><option value="PRODUCTION_CONSUMPTION">Consommation de production</option><option value="LOSS">Perte ou détérioration</option><option value="EXPIRY">Péremption</option><option value="SUPPLIER_RETURN">Retour fournisseur</option><option value="OTHER">Autre</option></select></label>
          <label v-if="view === 'exits' && exitType === 'SUPPLIER_RETURN'">Fournisseur<select v-model="supplierId" required @change="onSupplierChange"><option disabled value="">Choisir un fournisseur</option><option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">{{ supplier.name }}{{ supplier.isActive ? '' : ' (inactif)' }}</option></select></label>
          <label v-if="view === 'exits' && exitType === 'SUPPLIER_RETURN'">Réception d’origine<select v-model="purchaseReceiptId" required @change="onReceiptChange"><option disabled value="">Choisir une réception validée</option><option v-for="receipt in supplierReturnSources" :key="receipt.id" :value="receipt.id">{{ receipt.reference }} · {{ receipt.purchaseOrderReference }} · {{ shortDate(receipt.receivedAt) }}</option></select></label>
          <label v-else-if="view === 'exits' && exitType === 'INTERNAL_CONSUMPTION'">Service ou destination<input v-model.trim="destination" maxlength="160" placeholder="Administration, entretien…" /></label>
          <label v-else-if="view === 'exits' && exitType === 'PRODUCTION_CONSUMPTION'">Commande d’impression<select v-model="sourceId" required><option disabled value="">Choisir une commande</option><option v-for="job in printingJobs" :key="job.id" :value="job.id">{{ job.reference }} · {{ job.customerName || 'Client' }}</option></select></label>
          <label>Référence (facultative)<input v-model.trim="reference" maxlength="80" placeholder="Bon, document, référence externe" /></label>
          <label class="form-wide">Justification<input v-model.trim="reason" maxlength="100" minlength="3" required :placeholder="view === 'entries' ? 'Ex. Don de papier' : 'Ex. Impression de documents internes'" /></label>
          <div class="form-wide stock-line-list">
            <div v-for="(line, index) in lines" :key="index" class="stock-line">
              <label>Produit<select v-model="line.productId" required><option disabled value="">Choisir un produit</option><option v-for="product in exitProductOptions" :key="product.id" :value="product.id">{{ product.sku }} · {{ product.name }}{{ exitType === 'SUPPLIER_RETURN' ? ` · retour possible ${quantity(product.remainingQuantity ?? 0)}` : '' }}</option></select></label>
              <label>Quantité<input v-model.number="line.quantity" type="number" min="0.001" :max="exitType === 'SUPPLIER_RETURN' ? remainingReturnQuantity(line.productId) : undefined" step="0.001" required /></label>
              <label v-if="view === 'entries'">Coût unitaire (Ar)<input v-model.number="line.unitCost" type="number" min="0" step="0.01" /></label>
              <button v-if="lines.length > 1" class="icon-button" type="button" aria-label="Retirer ce produit" @click="lines.splice(index, 1)"><X :size="16" /></button>
            </div>
            <button class="text-button" type="button" @click="lines.push({ productId: '', quantity: 1, unitCost: undefined })"><Plus :size="15" /> Ajouter un produit</button>
          </div>
          <label class="form-wide">Commentaire (facultatif)<textarea v-model.trim="comment" maxlength="1000" rows="3" /></label>
          <div class="form-wide stock-confirmation"><strong>Récapitulatif</strong><span>{{ lines.filter((line) => line.productId).length }} produit(s) · {{ view === 'entries' ? 'entrée validée immédiatement' : 'sortie en attente de validation' }} · dépôt {{ selectedLocationName }}<template v-if="exitType === 'SUPPLIER_RETURN' && selectedReturnSource"> · réception {{ selectedReturnSource.reference }} · fournisseur {{ selectedReturnSource.supplierName }}</template></span></div>
          <div class="form-actions form-wide"><button class="primary-button" type="submit" :disabled="saving || !products.length || (view === 'exits' && exitType === 'SUPPLIER_RETURN' && !selectedReturnSource)">{{ saving ? 'Enregistrement…' : view === 'entries' ? 'Valider l’entrée' : editingDraft ? 'Enregistrer les modifications' : 'Enregistrer le brouillon' }}</button><button class="secondary-button" type="button" @click="closeForm">Annuler</button></div>
        </form>
      </section>
      <section v-if="view === 'exits' && canManage" class="panel data-panel">
        <div class="panel-heading"><div><h2>Brouillons et sorties abandonnées</h2><p>{{ exitDrafts.total }} opération(s) · les brouillons n’ont aucune incidence sur le stock</p></div></div>
        <div v-if="draftsLoading" class="data-message">Chargement des brouillons…</div>
        <div v-else-if="!exitDrafts.items.length" class="stock-empty">Aucune sortie en brouillon.</div>
        <div v-else class="table-wrap"><table><thead><tr><th>Référence</th><th>Motif</th><th>Dépôt</th><th>Produits et quantités</th><th>Origine / destination</th><th>Créée le</th><th>Actions</th></tr></thead><tbody>
          <tr v-for="draft in exitDrafts.items" :key="draft.id">
            <td><strong>{{ draft.reference }}</strong><span class="badge" :class="draft.status === 'DRAFT' ? 'progress' : 'neutral'">{{ draft.status === 'DRAFT' ? 'Brouillon' : 'Abandonnée' }}</span></td>
            <td>{{ movementLabels[draft.type] ?? draft.type }}</td>
            <td>{{ draft.location?.name ?? '—' }}</td>
            <td>{{ draftLinesSummary(draft) }}</td>
            <td>{{ draft.destination || draft.sourceReference || '—' }}</td>
            <td>{{ formatDate(draft.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
            <td class="stock-draft-actions" v-if="draft.status === 'DRAFT'"><button class="table-action" :disabled="saving" @click="editExitDraft(draft)">Modifier</button><button class="table-action" :disabled="saving" @click="validateExitDraft(draft)">Valider</button><button class="table-action danger-text" :disabled="saving" @click="cancelExitDraft(draft)">Abandonner</button></td><td v-else>—</td>
          </tr>
        </tbody></table></div>
        <StockPagination :page="exitDrafts.page" :page-size="exitDrafts.pageSize" :total="exitDrafts.total" :disabled="draftsLoading" @change="setDraftPage" />
      </section>
      <section class="panel data-panel"><div class="panel-heading"><div><h2>{{ view === 'entries' ? 'Entrées récentes' : 'Sorties récentes' }}</h2><p>Les opérations validées sont consultables dans l’historique complet.</p></div><NuxtLink class="text-button" to="/gestion-stock/mouvements">Historique complet</NuxtLink></div>
        <div v-if="loading" class="data-message">Chargement des mouvements…</div>
        <div v-else-if="result.items.length === 0" class="stock-empty">Aucune opération enregistrée.</div>
        <div v-else class="table-wrap"><table><thead><tr><th>Date</th><th>Référence</th><th>Produit</th><th>Motif</th><th>Quantité</th><th>Dépôt</th></tr></thead><tbody>
          <tr v-for="movement in result.items" :key="movement.id"><td>{{ formatDate(movement.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td><td>{{ movement.operation?.sourceReference || movement.reference || '—' }}</td><td><strong>{{ movement.product?.name ?? '—' }}</strong><span>{{ movement.product?.sku ?? '' }}</span></td><td>{{ movementLabels[movement.type] ?? movement.reason ?? movement.type }}</td><td>{{ signedQuantity(movement.quantityChange) }}</td><td>{{ movement.location?.name ?? '—' }}</td></tr>
        </tbody></table></div>
      </section>
    </template>

    <template v-else-if="view === 'transfers'">
      <section v-if="showLocationForm && canManage" class="panel form-panel">
        <h2>Ajouter un dépôt</h2>
        <form class="business-form" @submit.prevent="createLocation">
          <label>Nom du dépôt<input v-model.trim="newLocationName" maxlength="100" minlength="2" required placeholder="Ex. Atelier, réserve" /></label>
          <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Création…' : 'Créer le dépôt' }}</button><button class="secondary-button" type="button" @click="showLocationForm = false">Annuler</button></div>
        </form>
      </section>
      <section v-if="showForm && canManage" class="panel form-panel"><h2>Nouveau transfert</h2>
        <form class="business-form stock-operation-form" @submit.prevent="submitTransfer">
          <label>Dépôt source<select v-model="sourceLocationId" required><option disabled value="">Choisir le dépôt source</option><option v-for="location in locations" :key="location.id" :value="location.id">{{ location.name }}</option></select></label>
          <label>Dépôt destinataire<select v-model="destinationLocationId" required><option disabled value="">Choisir le dépôt destinataire</option><option v-for="location in locations.filter((item) => item.id !== sourceLocationId)" :key="location.id" :value="location.id">{{ location.name }}</option></select></label>
          <div class="form-wide stock-line-list"><div v-for="(line, index) in lines" :key="index" class="stock-line">
            <label>Produit<select v-model="line.productId" required><option disabled value="">Choisir un produit</option><option v-for="product in products" :key="product.id" :value="product.id">{{ product.sku }} · {{ product.name }} · {{ availableQuantity(product.id) }} disponible(s)</option></select></label>
            <label>Quantité<input v-model.number="line.quantity" type="number" min="0.001" step="0.001" required /></label>
            <button v-if="lines.length > 1" class="icon-button" type="button" aria-label="Retirer ce produit" @click="lines.splice(index, 1)"><X :size="16" /></button>
          </div><button class="text-button" type="button" @click="lines.push({ productId: '', quantity: 1, unitCost: undefined })"><Plus :size="15" /> Ajouter un produit</button></div>
          <label class="form-wide">Commentaire<textarea v-model.trim="comment" maxlength="1000" rows="2" /></label>
          <div class="form-wide stock-confirmation"><strong>{{ lines.filter((line) => line.productId).length }} produit(s) à déplacer</strong><span>Le transfert déplace le stock sans le comptabiliser comme une consommation.</span></div>
          <div class="form-actions form-wide"><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Validation…' : 'Valider le transfert' }}</button><button class="secondary-button" type="button" @click="showForm = false">Annuler</button></div>
        </form>
      </section>
      <section class="panel data-panel"><div class="panel-heading"><div><h2>Historique des transferts</h2><p>{{ result.total }} transfert(s) enregistré(s)</p></div></div>
        <div v-if="loading" class="data-message">Chargement des transferts…</div><div v-else-if="!result.items.length" class="stock-empty">Aucun transfert enregistré.</div>
        <div v-else class="table-wrap"><table><thead><tr><th>Date</th><th>Référence</th><th>Statut</th><th>Commentaire</th></tr></thead><tbody>
          <tr v-for="transfer in result.items" :key="transfer.id"><td>{{ formatDate(transfer.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td><td>{{ transfer.reference }}</td><td><span class="badge" :class="transfer.status === 'REVERSED' ? 'neutral' : 'done'">{{ transfer.status === 'REVERSED' ? 'Contre-passé' : 'Validé' }}</span></td><td>{{ transfer.comment || '—' }}</td></tr>
        </tbody></table></div><StockPagination :page="result.page" :page-size="result.pageSize" :total="result.total" :disabled="loading" @change="setPage" />
      </section>
    </template>

    <template v-else-if="view === 'counts'">
      <section v-if="showForm && canManage && !selectedCount" class="panel form-panel"><h2>Démarrer un inventaire physique</h2>
        <form class="business-form" @submit.prevent="startCount"><label>Dépôt<select v-model="locationId" required><option disabled value="">Choisir un dépôt</option><option v-for="location in locations" :key="location.id" :value="location.id">{{ location.name }}</option></select></label><label>Commentaire (facultatif)<input v-model.trim="comment" maxlength="1000" /></label><div class="form-actions form-wide"><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Création…' : 'Créer le comptage' }}</button></div></form>
      </section>
      <section v-if="selectedCount" class="panel form-panel"><div class="panel-heading"><div><h2>Inventaire {{ selectedCount.reference }}</h2><p>{{ selectedCount.location?.name }} · {{ selectedCount.status === 'DRAFT' ? 'Brouillon' : selectedCount.status === 'VALIDATED' ? 'Validé' : 'Annulé' }}</p></div><button class="secondary-button" @click="selectedCount = null">Fermer</button></div>
        <div class="table-wrap"><table><thead><tr><th>Produit</th><th>Quantité théorique</th><th>Quantité comptée</th><th>Écart</th></tr></thead><tbody>
          <tr v-for="item in selectedCount.items" :key="item.id"><td><strong>{{ item.product?.name }}</strong><span>{{ item.product?.sku }}</span></td><td>{{ quantity(item.expectedQuantity) }} {{ item.product?.unitCode }}</td><td><input v-if="selectedCount.status === 'DRAFT'" v-model.number="item.countedQuantity" class="stock-count-input" type="number" min="0" step="0.001" /><span v-else>{{ item.countedQuantity === null ? '—' : quantity(item.countedQuantity) }}</span></td><td :class="countDelta(item) < 0 ? 'negative-value' : countDelta(item) > 0 ? 'positive-value' : ''">{{ item.countedQuantity === null ? '—' : signedQuantity(countDelta(item)) }}</td></tr>
        </tbody></table></div>
        <div v-if="selectedCount.status === 'DRAFT'" class="form-actions stock-count-actions"><button class="secondary-button" :disabled="saving" @click="saveCount">Enregistrer le comptage</button><button class="primary-button" :disabled="saving || selectedCount.items.some((item) => item.countedQuantity === null)" @click="validateCount">Valider les régularisations</button><button class="text-button danger-text" :disabled="saving" @click="cancelCount">Annuler l’inventaire</button></div>
      </section>
      <section class="panel data-panel"><div class="panel-heading"><div><h2>Inventaires précédents</h2><p>{{ result.total }} inventaire(s)</p></div></div>
        <div v-if="loading" class="data-message">Chargement des inventaires…</div><div v-else-if="!result.items.length" class="stock-empty">Aucun inventaire enregistré.</div>
        <div v-else class="table-wrap"><table><thead><tr><th>Référence</th><th>Date</th><th>Dépôt</th><th>Statut</th><th /></tr></thead><tbody>
          <tr v-for="count in result.items" :key="count.id"><td><strong>{{ count.reference }}</strong></td><td>{{ formatDate(count.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td><td>{{ count.location?.name ?? '—' }}</td><td><span class="badge" :class="count.status === 'VALIDATED' ? 'done' : count.status === 'DRAFT' ? 'progress' : 'neutral'">{{ count.status === 'VALIDATED' ? 'Validé' : count.status === 'DRAFT' ? 'Brouillon' : 'Annulé' }}</span></td><td><button class="table-action" @click="openCount(count.id)">Ouvrir</button></td></tr>
        </tbody></table></div><StockPagination :page="result.page" :page-size="result.pageSize" :total="result.total" :disabled="loading" @change="setPage" />
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { History, Package, Plus, RefreshCw, X } from 'lucide-vue-next'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'
import type { Product } from '~/types/domain'

interface StockLocation { id: string; name: string; isDefault: boolean }
interface StockPage<T> { items: T[]; total: number; page: number; pageSize: number }
interface StockLine { productId: string; quantity: number; unitCost?: number }
interface StockMovementRow {
  id: string; type: string; quantityChange: number; unitCost: string | null; reference: string | null
  reason?: string | null; createdAt: string; product?: { id: string; name: string; sku: string }
  location?: { id: string; name: string } | null
  createdBy?: { firstName: string; lastName: string } | null
  operation?: { id: string; type: string; status: string; sourceType: string | null; sourceReference: string | null; comment: string | null } | null
}
interface StockSupplier { id: string; name: string; isActive: boolean }
interface SupplierReturnItem { productId: string; productName: string; sku: string; acceptedQuantity: number; alreadyReturnedQuantity: number; remainingQuantity: number }
interface SupplierReturnSource { id: string; reference: string; receivedAt: string; purchaseOrderReference: string; supplierId: string; supplierName: string; items: SupplierReturnItem[] }
interface ExitDraftRow {
  id: string; reference: string; type: string; status: string; idempotencyKey: string
  locationId: string; location?: StockLocation | null; sourceType: string | null; sourceId: string | null
  sourceReference: string | null; destination: string | null; supplierId: string | null
  purchaseReceiptId: string | null; reason: string; comment: string | null; createdAt: string
  lines: Array<{ productId: string; quantity: number; product?: { name: string; sku: string } }>
}
interface ExitProductOption { id: string; name: string; sku: string; remainingQuantity?: number }
async function openProductStock(id: string): Promise<void> {
  try {
    selectedProductStock.value = await api.request<ProductStock>(`/stock/products/${id}`)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}
interface StockItem { id: string; sku: string; name: string; category: string | null; unitCode: string; quantity: number; minimumStock: number; status: string; unitCost: string | null; stockValue: string | null }
interface Dashboard {
  trackedProducts: number; stockValue: string | null; unknownCostCount: number | null
  outOfStock: number; belowMinimum: number; entries: number; exits: number
  internalConsumption: number; productionConsumption: number; losses: number
  flow: Array<{ date: string; entries: number; exits: number }>
  exitsByType: Array<{ type: string; quantity: number }>
  valueTrend: Array<{ date: string; value: string; unknownCostCount: number }>
  recentMovements: StockMovementRow[]
}
interface CountItem { id: string; productId: string; expectedQuantity: number; countedQuantity: number | null; quantityChange: number | null; product: Product }
interface StockCountRow { id: string; reference: string; status: 'DRAFT' | 'VALIDATED' | 'CANCELLED'; createdAt: string; location?: StockLocation; items?: CountItem[] }
interface PrintingJobOption { id: string; reference: string; customerName: string | null }
interface TransferRow { id: string; reference: string; status: string; comment: string | null; createdAt: string }
interface MovementUser { id: string; firstName: string; lastName: string }
interface ProductStock {
  product: Product
  locations: Array<{ id: string; name: string; quantity: number; stockValue: string | null }>
  movements: StockMovementRow[]
}

const route = useRoute()
const api = useApi()
const auth = useAuth()
const companyContext = useCompanyContext()
const view = computed(() => {
  const suffix = route.path.split('/').filter(Boolean).pop()
  return suffix === 'gestion-stock' ? 'dashboard' : suffix === 'etat' ? 'state' : suffix === 'alertes' ? 'alerts' : suffix === 'mouvements' ? 'movements' : suffix === 'entrees' ? 'entries' : suffix === 'sorties' ? 'exits' : suffix === 'transferts' ? 'transfers' : 'counts'
})
const headings: Record<string, { title: string; subtitle: string; action: string }> = {
  dashboard: { title: 'Gestion de stock', subtitle: 'Vue d’ensemble des quantités, mouvements et alertes', action: '' },
  state: { title: 'État des stocks', subtitle: 'Quantités disponibles par produit et dépôt', action: '' },
  alerts: { title: 'Alertes de stock', subtitle: 'Produits en rupture ou sous leur seuil minimum', action: '' },
  movements: { title: 'Mouvements de stock', subtitle: 'Journal complet des entrées, sorties et transferts', action: '' },
  entries: { title: 'Entrées de stock', subtitle: 'Saisissez les entrées hors réception des achats', action: 'Nouvelle entrée' },
  exits: { title: 'Sorties de stock', subtitle: 'Enregistrez les consommations et autres sorties hors ventes', action: 'Nouvelle sortie' },
  transfers: { title: 'Transferts entre dépôts', subtitle: 'Déplacez des quantités sans les compter comme consommation', action: 'Nouveau transfert' },
  counts: { title: 'Inventaires physiques', subtitle: 'Comparez le stock théorique au comptage réel', action: 'Démarrer un inventaire' },
}
const heading = computed(() => headings[view.value]!)
const isSaasUser = computed(() => Boolean(auth.user.value?.requiresCompanyContext))
const role = computed(() => isSaasUser.value ? companyContext.current.value?.membership.role : auth.user.value?.role)
const canManage = computed(() => ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(role.value ?? ''))
const locations = ref<StockLocation[]>([])
const products = ref<Product[]>([])
const suppliers = ref<StockSupplier[]>([])
const printingJobs = ref<PrintingJobOption[]>([])
const supplierReturnSources = ref<SupplierReturnSource[]>([])
const exitDrafts = ref<StockPage<ExitDraftRow>>({ items: [], total: 0, page: 1, pageSize: 20 })
const movementUsers = ref<MovementUser[]>([])
const dashboard = ref<Dashboard | null>(null)
const result = ref<StockPage<any>>({ items: [], total: 0, page: 1, pageSize: 20 })
const selectedMovement = ref<StockMovementRow | null>(null)
const editingDraft = ref<ExitDraftRow | null>(null)
const selectedProductStock = ref<ProductStock | null>(null)
const selectedCount = ref<StockCountRow | null>(null)
const page = ref(1)
const pageSize = 20
const loading = ref(false)
const draftsLoading = ref(false)
const saving = ref(false)
const exporting = ref(false)
const showForm = ref(true)
const showLocationForm = ref(false)
const showReverseForm = ref(false)
const notice = ref('')
const errorMessage = ref('')
const search = ref('')
const category = ref('')
const status = ref('')
const typeFilter = ref('')
const originFilter = ref('')
const productFilter = ref('')
const userFilter = ref('')
const sort = ref('name')
const direction = ref('asc')
const locationId = ref('')
const sourceLocationId = ref('')
const destinationLocationId = ref('')
const from = ref(new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10))
const to = ref(new Date().toISOString().slice(0, 10))
const entryType = ref<'MANUAL_ENTRY' | 'CUSTOMER_RETURN'>('MANUAL_ENTRY')
const exitType = ref('INTERNAL_CONSUMPTION')
const supplierId = ref('')
const purchaseReceiptId = ref('')
const reason = ref('')
const reference = ref('')
const destination = ref('')
const sourceId = ref('')
const comment = ref('')
const newLocationName = ref('')
const lines = ref<StockLine[]>([{ productId: '', quantity: 1 }])
const idempotencyKey = ref('')
const idempotencyFingerprint = ref('')
const reverseReason = ref('')
const reverseComment = ref('')
const draftPage = ref(1)
let searchTimer: ReturnType<typeof setTimeout> | undefined

const movementLabels: Record<string, string> = {
  SALE: 'Vente', REFUND: 'Remboursement', RECEIPT: 'Réception d’achat', ADJUSTMENT: 'Ajustement',
  MANUAL_ENTRY: 'Entrée manuelle', INTERNAL_CONSUMPTION: 'Consommation interne',
  PRODUCTION_CONSUMPTION: 'Consommation de production', LOSS: 'Perte / détérioration',
  EXPIRY: 'Péremption', SUPPLIER_RETURN: 'Retour fournisseur', CUSTOMER_RETURN: 'Retour client',
  TRANSFER_IN: 'Transfert entrant', TRANSFER_OUT: 'Transfert sortant',
  INVENTORY_ADJUSTMENT: 'Régularisation d’inventaire', OPENING_BALANCE: 'Stock initial', REVERSAL: 'Contre-passation',
}
const sourceLabels: Record<string, string> = {
  SALE: 'Vente', PURCHASE_RECEIPT: 'Réception d’achat', STOCK_ENTRY: 'Entrée manuelle',
  PRINTING_JOB: 'Commande d’impression', STOCK_TRANSFER: 'Transfert', STOCK_COUNT: 'Inventaire',
  SUPPLIER_RETURN: 'Retour fournisseur', STOCK_EXIT_REVERSAL: 'Contre-passation de sortie',
}
const selectedReturnSource = computed(() =>
  supplierReturnSources.value.find((source) => source.id === purchaseReceiptId.value),
)
const exitProductOptions = computed<ExitProductOption[]>(() =>
  exitType.value === 'SUPPLIER_RETURN'
    ? (selectedReturnSource.value?.items ?? []).map((item) => ({
        id: item.productId,
        name: item.productName,
        sku: item.sku,
        remainingQuantity: item.remainingQuantity,
      }))
    : products.value.map((product) => ({ id: product.id, name: product.name, sku: product.sku })),
)
const selectedLocationName = computed(() => locations.value.find((item) => item.id === locationId.value)?.name ?? 'Dépôt principal')
const maxFlow = computed(() => Math.max(1, ...((dashboard.value?.flow ?? []).flatMap((point) => [point.entries, point.exits]))))
const maxExit = computed(() => Math.max(1, ...(dashboard.value?.exitsByType ?? []).map((item) => item.quantity)))
const maxValue = computed(() => Math.max(1, ...(dashboard.value?.valueTrend ?? []).map((item) => Number(item.value))))
const stockBalances = ref<Array<{ productId: string; quantity: number }>>([])

function quantity(value: number | string): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 }).format(Number(value))
}
function signedQuantity(value: number | string): string {
  const number = Number(value)
  return `${number > 0 ? '+' : ''}${quantity(number)}`
}
function shortDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' }).format(new Date(value))
}
function barHeight(value: number, maximum: number): string {
  return `${value === 0 ? 2 : Math.max(7, (value / maximum) * 100)}%`
}
function movementQuery(): string {
  const params = new URLSearchParams({ page: String(page.value), pageSize: String(pageSize) })
  if (search.value) params.set('search', search.value)
  if (view.value === 'entries') params.set('type', 'MANUAL_ENTRY,CUSTOMER_RETURN')
  if (view.value === 'exits') params.set('type', 'INTERNAL_CONSUMPTION,PRODUCTION_CONSUMPTION,LOSS,EXPIRY,SUPPLIER_RETURN,OTHER')
  if (view.value === 'movements') {
    if (from.value) params.set('from', from.value)
    if (to.value) params.set('to', to.value)
    if (typeFilter.value) params.set('type', typeFilter.value)
    if (originFilter.value) params.set('origin', originFilter.value)
    if (productFilter.value) params.set('productId', productFilter.value)
    if (userFilter.value) params.set('userId', userFilter.value)
    if (locationId.value) params.set('locationId', locationId.value)
  }
  return params.toString()
}
async function loadLocations(): Promise<void> {
  locations.value = await api.request<StockLocation[]>('/stock/locations')
  if (!locationId.value && !['dashboard', 'movements'].includes(view.value)) {
    locationId.value = locations.value.find((item) => item.isDefault)?.id ?? locations.value[0]?.id ?? ''
  }
}
async function loadProducts(): Promise<void> {
  products.value = await api.request<Product[]>('/products')
  products.value = products.value.filter((product) => product.isActive && product.isStockTracked)
}
async function loadSuppliers(): Promise<void> {
  suppliers.value = await api.request<StockSupplier[]>('/suppliers?includeInactive=true')
}
async function loadSupplierReturnSources(): Promise<void> {
  if (!supplierId.value) {
    supplierReturnSources.value = []
    purchaseReceiptId.value = ''
    return
  }
  const params = new URLSearchParams({ supplierId: supplierId.value })
  supplierReturnSources.value = await api.request<SupplierReturnSource[]>(
    `/stock/supplier-return-sources?${params.toString()}`,
  )
  if (!supplierReturnSources.value.some((source) => source.id === purchaseReceiptId.value)) {
    purchaseReceiptId.value = ''
  }
}
async function loadExitDrafts(): Promise<void> {
  draftsLoading.value = true
  try {
    exitDrafts.value = await api.request<StockPage<ExitDraftRow>>(
      `/stock/exits?page=${draftPage.value}&pageSize=20`,
    )
  } finally {
    draftsLoading.value = false
  }
}
async function loadDashboard(): Promise<void> {
  if (!locations.value.length) await loadLocations()
  const params = new URLSearchParams({ from: from.value, to: to.value })
  if (locationId.value) params.set('locationId', locationId.value)
  dashboard.value = await api.request<Dashboard>(`/stock/dashboard?${params.toString()}`)
}
async function loadState(): Promise<void> {
  if (!locations.value.length) await loadLocations()
  const params = new URLSearchParams({ page: String(page.value), pageSize: String(pageSize), sort: sort.value, direction: direction.value })
  if (locationId.value) params.set('locationId', locationId.value)
  if (search.value) params.set('search', search.value)
  if (category.value) params.set('category', category.value)
  if (view.value === 'alerts') {
    const alerts = await api.request<StockPage<StockItem>>(`/stock/alerts?${params.toString()}`)
    result.value = alerts
  } else {
    if (status.value) params.set('status', status.value)
    result.value = await api.request<StockPage<StockItem>>(`/stock/state?${params.toString()}`)
  }
}
async function loadMovements(): Promise<void> {
  if (!locations.value.length) await loadLocations()
  const query = movementQuery()
  result.value = await api.request<StockPage<StockMovementRow>>(`/stock/movements?${query}`)
}
async function loadTransfers(): Promise<void> {
  if (!locations.value.length) await loadLocations()
  result.value = await api.request<StockPage<TransferRow>>(`/stock/transfers?page=${page.value}&pageSize=${pageSize}`)
}
async function loadCounts(): Promise<void> {
  if (!locations.value.length) await loadLocations()
  result.value = await api.request<StockPage<StockCountRow>>(`/stock/counts?page=${page.value}&pageSize=${pageSize}`)
}
async function loadStockBalances(): Promise<void> {
  const allItems: StockItem[] = []
  let currentPage = 1
  let total = 0
  do {
    const params = new URLSearchParams({ page: String(currentPage), pageSize: '100' })
    if (sourceLocationId.value) params.set('locationId', sourceLocationId.value)
    const stock = await api.request<StockPage<StockItem>>(`/stock/state?${params.toString()}`)
    allItems.push(...stock.items)
    total = stock.total
    currentPage += 1
  } while (allItems.length < total)
  stockBalances.value = allItems.map((item) => ({ productId: item.id, quantity: item.quantity }))
}
async function loadPage(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    if (view.value === 'dashboard') {
      await Promise.all([loadLocations(), loadDashboard()])
      return
    }
    async function fetchAllPages<T>(urlForPage: (pageNumber: number) => string): Promise<T[]> {
      const allItems: T[] = []
      let currentPage = 1
      let total = 0
      do {
        const response = await api.request<StockPage<T>>(urlForPage(currentPage))
        allItems.push(...response.items)
        total = response.total
        currentPage += 1
      } while (allItems.length < total)
      return allItems
    }
    async function exportStockState(): Promise<void> {
      exporting.value = true
      errorMessage.value = ''
      try {
        const pageUrl = (pageNumber: number) => {
          const params = new URLSearchParams({ page: String(pageNumber), pageSize: '100', sort: sort.value, direction: direction.value })
          if (locationId.value) params.set('locationId', locationId.value)
          if (search.value) params.set('search', search.value)
          if (category.value) params.set('category', category.value)
          if (view.value === 'alerts') return `/stock/alerts?${params.toString()}`
          if (status.value) params.set('status', status.value)
          return `/stock/state?${params.toString()}`
        }
        const items = await fetchAllPages<StockItem>(pageUrl)
        await exportExcelFile('printflow-etat-des-stocks', [{
          name: 'État des stocks',
          columns: [
            { header: 'Référence', key: 'sku' }, { header: 'Produit', key: 'name', width: 30 },
            { header: 'Catégorie', key: 'category' }, { header: 'Dépôt', key: 'location' },
            { header: 'Quantité disponible', key: 'quantity' }, { header: 'Unité', key: 'unit' },
            { header: 'Seuil d’alerte', key: 'minimum' }, { header: 'Coût moyen', key: 'unitCost' },
            { header: 'Valeur du stock', key: 'stockValue' }, { header: 'État', key: 'status' },
          ],
          rows: items.map((item) => ({
            sku: item.sku, name: item.name, category: item.category ?? '',
            location: selectedLocationName.value, quantity: item.quantity, unit: item.unitCode,
            minimum: item.minimumStock, unitCost: item.unitCost ?? '',
            stockValue: item.stockValue ?? '',
            status: item.status === 'out' ? 'Rupture' : item.status === 'low' ? 'Stock faible' : 'Disponible',
          })),
        }])
      } catch (error) {
        errorMessage.value = getApiErrorMessage(error)
      } finally {
        exporting.value = false
      }
    }
    async function exportMovements(): Promise<void> {
      exporting.value = true
      errorMessage.value = ''
      try {
        const items = await fetchAllPages<StockMovementRow>((pageNumber) => {
          const params = new URLSearchParams(movementQuery())
          params.set('page', String(pageNumber))
          params.set('pageSize', '100')
          return `/stock/movements?${params.toString()}`
        })
        await exportExcelFile('printflow-mouvements-de-stock', [{
          name: 'Mouvements de stock',
          columns: [
            { header: 'Date', key: 'date' }, { header: 'Référence', key: 'reference' },
            { header: 'Produit', key: 'product', width: 28 }, { header: 'Type', key: 'type' },
            { header: 'Quantité', key: 'quantity' }, { header: 'Dépôt', key: 'location' },
            { header: 'Coût unitaire', key: 'unitCost' }, { header: 'Utilisateur', key: 'user' },
            { header: 'Origine', key: 'origin' }, { header: 'Statut', key: 'status' },
          ],
          rows: items.map((movement) => ({
            date: formatDate(movement.createdAt, { dateStyle: 'short', timeStyle: 'short' }),
            reference: movement.reference ?? '', product: movement.product?.name ?? '',
            type: movementLabels[movement.type] ?? movement.type,
            quantity: movement.quantityChange, location: movement.location?.name ?? '',
            unitCost: movement.unitCost ?? '',
            user: movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '',
            origin: movement.operation?.sourceReference || sourceLabels[movement.operation?.sourceType ?? ''] || movement.operation?.sourceType || '',
            status: movement.operation?.status === 'REVERSED' ? 'Contre-passé' : 'Validé',
          })),
        }])
      } catch (error) {
        errorMessage.value = getApiErrorMessage(error)
      } finally {
        exporting.value = false
      }
    }
    if (view.value === 'state' || view.value === 'alerts') {
      await Promise.all([loadLocations(), loadState()])
      return
    }
    if (['movements', 'entries', 'exits'].includes(view.value)) {
      await Promise.all([loadLocations(), loadMovements()])
      if (view.value === 'movements') {
        const [loadedProducts, loadedUsers] = await Promise.all([
          api.request<Product[]>('/products'),
          api.request<MovementUser[]>('/stock/movement-users'),
        ])
        products.value = loadedProducts
        movementUsers.value = loadedUsers
      }
      if (view.value === 'entries' || view.value === 'exits') {
        await loadProducts()
        if (view.value === 'exits' && canManage.value) {
          await loadExitDrafts()
          if (exitType.value === 'PRODUCTION_CONSUMPTION') await loadPrintingJobs()
          if (exitType.value === 'SUPPLIER_RETURN') {
            await loadSuppliers()
            if (supplierId.value) await loadSupplierReturnSources()
          }
        }
      }
      return
    }
    if (view.value === 'transfers') {
      await Promise.all([loadLocations(), loadProducts(), loadTransfers()])
      await loadStockBalances()
      return
    }
    await Promise.all([loadLocations(), loadCounts()])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}
function debouncedLoad(): void {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { page.value = 1; void loadPage() }, 300)
}
function setPage(nextPage: number): void {
  page.value = nextPage
  void loadPage()
}
function sortBy(column: string): void {
  if (sort.value === column) direction.value = direction.value === 'asc' ? 'desc' : 'asc'
  else { sort.value = column; direction.value = 'asc' }
  void loadPage()
}
function sortIndicator(column: string): string {
  return sort.value === column ? direction.value === 'asc' ? '↑' : '↓' : ''
}
async function openMovement(id: string): Promise<void> {
  try {
    selectedMovement.value = await api.request<StockMovementRow>(`/stock/movements/${id}`)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}
function operationIdempotencyKey(payload: object): string {
  const nextFingerprint = JSON.stringify(payload)
  if (!idempotencyKey.value || idempotencyFingerprint.value !== nextFingerprint) {
    idempotencyKey.value = crypto.randomUUID()
    idempotencyFingerprint.value = nextFingerprint
  }
  return idempotencyKey.value
}
function toggleForm(): void {
  if (showForm.value) {
    closeForm()
    return
  }
  if (view.value === 'exits') resetForm()
  showForm.value = true
}
function closeForm(): void {
  showForm.value = false
  if (view.value === 'exits') resetForm()
}
function resetForm(): void {
  reason.value = ''
  reference.value = ''
  destination.value = ''
  sourceId.value = ''
  supplierId.value = ''
  purchaseReceiptId.value = ''
  supplierReturnSources.value = []
  comment.value = ''
  lines.value = [{ productId: '', quantity: 1 }]
  editingDraft.value = null
  idempotencyKey.value = ''
  idempotencyFingerprint.value = ''
}
async function submitManualOperation(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const isEntry = view.value === 'entries'
    const payload = isEntry
      ? {
          locationId: locationId.value, type: entryType.value, reason: reason.value,
          reference: reference.value || undefined, comment: comment.value || undefined,
          items: lines.value.map((line) => ({
            productId: line.productId, quantity: line.quantity,
            ...(line.unitCost === undefined ? {} : { unitCost: line.unitCost }),
          })),
        }
      : {
          locationId: locationId.value, type: exitType.value, reason: reason.value,
          destination: destination.value || undefined, reference: reference.value || undefined,
          sourceId: sourceId.value || undefined,
          supplierId: supplierId.value || undefined,
          purchaseReceiptId: purchaseReceiptId.value || undefined,
          comment: comment.value || undefined,
          items: lines.value.map(({ productId, quantity }) => ({ productId, quantity })),
        }
    if (isEntry) {
      const body = { ...payload, idempotencyKey: operationIdempotencyKey(payload) }
      await api.request('/stock/entries', { method: 'POST', body })
      notice.value = 'L’entrée de stock a été validée.'
    } else {
      const key = editingDraft.value?.idempotencyKey ?? operationIdempotencyKey(payload)
      const path = editingDraft.value ? `/stock/exits/${editingDraft.value.id}` : '/stock/exits'
      await api.request(path, {
        method: editingDraft.value ? 'PATCH' : 'POST',
        body: { ...payload, idempotencyKey: key },
      })
      notice.value = editingDraft.value
        ? 'Le brouillon de sortie a été mis à jour. Le stock reste inchangé.'
        : 'Le brouillon a été enregistré. Le stock reste inchangé jusqu’à sa validation.'
    }
    resetForm()
    showForm.value = false
    await loadPage()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
async function onExitTypeChange(): Promise<void> {
  destination.value = ''
  sourceId.value = ''
  supplierId.value = ''
  purchaseReceiptId.value = ''
  supplierReturnSources.value = []
  lines.value = [{ productId: '', quantity: 1 }]
  if (exitType.value === 'PRODUCTION_CONSUMPTION') await loadPrintingJobs()
  if (exitType.value === 'SUPPLIER_RETURN') await loadSuppliers()
}
async function onSupplierChange(): Promise<void> {
  purchaseReceiptId.value = ''
  supplierReturnSources.value = []
  lines.value = [{ productId: '', quantity: 1 }]
  try {
    await loadSupplierReturnSources()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}
function onReceiptChange(): void {
  lines.value = [{ productId: '', quantity: 1 }]
}
function remainingReturnQuantity(productId: string): number | undefined {
  return selectedReturnSource.value?.items.find((item) => item.productId === productId)?.remainingQuantity
}
function draftLinesSummary(draft: ExitDraftRow): string {
  return draft.lines.map((line) => `${line.product?.name ?? 'Produit'} : ${quantity(line.quantity)}`).join(' · ')
}
function setDraftPage(nextPage: number): void {
  draftPage.value = nextPage
  void loadExitDrafts().catch((error) => { errorMessage.value = getApiErrorMessage(error) })
}
async function editExitDraft(draft: ExitDraftRow): Promise<void> {
  editingDraft.value = draft
  exitType.value = draft.type
  locationId.value = draft.locationId
  reason.value = draft.reason
  reference.value = draft.sourceReference ?? ''
  destination.value = draft.destination ?? ''
  sourceId.value = draft.type === 'PRODUCTION_CONSUMPTION' ? draft.sourceId ?? '' : ''
  supplierId.value = draft.supplierId ?? ''
  purchaseReceiptId.value = draft.purchaseReceiptId ?? ''
  comment.value = draft.comment ?? ''
  lines.value = draft.lines.map((line) => ({ productId: line.productId, quantity: line.quantity }))
  idempotencyKey.value = draft.idempotencyKey
  showForm.value = true
  errorMessage.value = ''
  try {
    if (draft.type === 'PRODUCTION_CONSUMPTION') await loadPrintingJobs()
    if (draft.type === 'SUPPLIER_RETURN') {
      await loadSuppliers()
      await loadSupplierReturnSources()
    }
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}
async function validateExitDraft(draft: ExitDraftRow): Promise<void> {
  if (!window.confirm(`Valider ${draft.reference} et retirer les quantités indiquées du dépôt ?\n\n${draftLinesSummary(draft)}`)) return
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/stock/exits/${draft.id}/validate`, { method: 'POST' })
    notice.value = `La sortie ${draft.reference} a été validée et enregistrée dans l’historique.`
    if (editingDraft.value?.id === draft.id) closeForm()
    await loadPage()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
async function cancelExitDraft(draft: ExitDraftRow): Promise<void> {
  if (!window.confirm(`Abandonner le brouillon ${draft.reference} ? Le stock n’a pas encore été modifié.`)) return
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/stock/exits/${draft.id}/cancel`, { method: 'POST' })
    notice.value = `Le brouillon ${draft.reference} a été abandonné sans mouvement de stock.`
    if (editingDraft.value?.id === draft.id) closeForm()
    await loadPage()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
function isManualExit(type: string): boolean {
  return ['INTERNAL_CONSUMPTION', 'PRODUCTION_CONSUMPTION', 'LOSS', 'EXPIRY', 'SUPPLIER_RETURN', 'OTHER'].includes(type)
}
async function reverseMovement(): Promise<void> {
  const movement = selectedMovement.value
  if (!movement?.operation || !reverseReason.value) return
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/stock/exits/${movement.operation.id}/reverse`, {
      method: 'POST',
      body: { reason: reverseReason.value, comment: reverseComment.value || undefined },
    })
    notice.value = 'La sortie a été corrigée par une contre-passation traçable.'
    showReverseForm.value = false
    reverseReason.value = ''
    reverseComment.value = ''
    await loadPage()
    await openMovement(movement.id)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
async function loadPrintingJobs(): Promise<void> {
  try {
    printingJobs.value = await api.request<PrintingJobOption[]>('/printing-jobs')
  } catch (error) {
    printingJobs.value = []
    errorMessage.value = `Impossible de charger les commandes d’impression : ${getApiErrorMessage(error)}`
  }
}
async function submitTransfer(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const payload = {
      sourceLocationId: sourceLocationId.value,
      destinationLocationId: destinationLocationId.value,
      comment: comment.value || undefined,
      items: lines.value.map(({ productId, quantity }) => ({ productId, quantity })),
    }
    async function createLocation(): Promise<void> {
      saving.value = true
      errorMessage.value = ''
      notice.value = ''
      try {
        const location = await api.request<StockLocation>('/stock/locations', {
          method: 'POST',
          body: { name: newLocationName.value },
        })
        await loadLocations()
        destinationLocationId.value = location.id
        newLocationName.value = ''
        showLocationForm.value = false
        notice.value = `Le dépôt « ${location.name} » a été créé.`
      } catch (error) {
        errorMessage.value = getApiErrorMessage(error)
      } finally {
        saving.value = false
      }
    }
    await api.request('/stock/transfers', {
      method: 'POST',
      body: {
        ...payload,
        idempotencyKey: operationIdempotencyKey(payload),
      },
    })
    notice.value = 'Le transfert a été validé.'
    resetForm()
    showForm.value = false
    await loadPage()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
function availableQuantity(productId: string): string {
  return quantity(stockBalances.value.find((item) => item.productId === productId)?.quantity ?? 0)
}
async function startCount(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  try {
    const count = await api.request<StockCountRow>('/stock/counts', {
      method: 'POST', body: { locationId: locationId.value, comment: comment.value || undefined },
    })
    selectedCount.value = await api.request<StockCountRow>(`/stock/counts/${count.id}`)
    showForm.value = false
    comment.value = ''
    await loadCounts()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
async function openCount(id: string): Promise<void> {
  try {
    selectedCount.value = await api.request<StockCountRow>(`/stock/counts/${id}`)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}
function countDelta(item: CountItem): number {
  return item.countedQuantity === null ? 0 : Number(item.countedQuantity) - Number(item.expectedQuantity)
}
async function saveCount(): Promise<boolean> {
  if (!selectedCount.value) return false
  saving.value = true
  errorMessage.value = ''
  try {
    selectedCount.value = await api.request<StockCountRow>(`/stock/counts/${selectedCount.value.id}/items`, {
      method: 'PATCH',
      body: { items: selectedCount.value.items?.filter((item) => item.countedQuantity !== null).map((item) => ({ productId: item.productId, countedQuantity: Number(item.countedQuantity) })) ?? [] },
    })
    notice.value = 'Le comptage a été enregistré.'
    return true
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
    return false
  } finally {
    saving.value = false
  }
}
async function validateCount(): Promise<void> {
  if (!selectedCount.value || !window.confirm('Valider les écarts et créer les mouvements de régularisation ?')) return
  saving.value = true
  errorMessage.value = ''
  try {
    if (!(await saveCount())) return
    selectedCount.value = await api.request<StockCountRow>(`/stock/counts/${selectedCount.value.id}/validate`, { method: 'POST' })
    notice.value = 'L’inventaire a été validé et les régularisations sont tracées.'
    await loadCounts()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
async function cancelCount(): Promise<void> {
  if (!selectedCount.value || !window.confirm('Annuler cet inventaire en brouillon ?')) return
  saving.value = true
  try {
    await api.request(`/stock/counts/${selectedCount.value.id}/cancel`, { method: 'POST' })
    selectedCount.value = null
    notice.value = 'L’inventaire a été annulé.'
    await loadCounts()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}
watch(sourceLocationId, async (id) => {
  if (id && view.value === 'transfers') {
    destinationLocationId.value = locations.value.find((item) => item.id !== id)?.id ?? ''
    try { await loadStockBalances() } catch (error) { errorMessage.value = getApiErrorMessage(error) }
  }
})
watch(locationId, async (id) => {
  if (id && view.value === 'transfers' && !sourceLocationId.value) {
    sourceLocationId.value = id
  }
})
onMounted(() => { void loadPage() })
onUnmounted(() => { if (searchTimer) clearTimeout(searchTimer) })
</script>

<style scoped>
.stock-workspace { display: grid; gap: 14px; --stock-surface: #fff; --stock-border: var(--line); --stock-muted-surface: #f5f7fa; }
.movement-actions { display: flex; flex-wrap: wrap; gap: 7px; }
.movement-actions a { border: 1px solid var(--stock-border); border-radius: 8px; padding: 8px 11px; color: var(--muted); font-size: 11px; text-decoration: none; }
.movement-actions a:hover, .movement-actions a.active { border-color: #b7c9e8; background: #f0f5ff; color: #29569c; }
.stock-period-filters { display: flex; align-items: end; gap: 12px; padding: 14px; }
.stock-period-filters label, .stock-filters > label { display: grid; gap: 5px; color: var(--muted); font-size: 10px; }
.stock-period-filters input, .stock-period-filters select, .stock-filters input, .stock-filters select { min-width: 150px; height: 34px; border: 1px solid var(--stock-border); border-radius: 7px; padding: 0 9px; background: var(--stock-surface); color: var(--text); font: inherit; }
.stock-metric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.stock-metric { display: grid; gap: 9px; min-height: 92px; padding: 15px; color: var(--text); text-decoration: none; }
.stock-metric > span { color: var(--muted); font-size: 11px; font-weight: 600; }
.stock-metric strong { font-size: 22px; letter-spacing: -.5px; }
.stock-metric small { color: var(--muted); font-size: 10px; }
.metric-warning { background: #fff3f1; color: #a63c34; }.metric-caution { background: #fff8e9; color: #9b681c; }
.stock-chart-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.stock-chart { min-width: 0; padding: 16px; }
.stock-chart .panel-heading h2, .data-panel .panel-heading h2 { margin: 0; font-size: 14px; }
.stock-chart .panel-heading p, .data-panel .panel-heading p { margin: 5px 0 0; color: var(--muted); font-size: 10px; }
.value-chart { grid-column: 1 / -1; }
.flow-chart, .value-trend { display: flex; align-items: end; gap: 7px; height: 145px; overflow-x: auto; padding: 14px 0 0; }
.flow-day, .value-point { display: flex; flex: 1 0 22px; flex-direction: column; align-items: center; justify-content: end; gap: 6px; height: 100%; }
.flow-day small, .value-point small { color: var(--muted); font-size: 8px; white-space: nowrap; }
.flow-bars { display: flex; align-items: end; justify-content: center; gap: 3px; width: 100%; height: 100%; }
.flow-entry, .flow-exit { display: block; width: 7px; min-height: 2px; border-radius: 3px 3px 0 0; background: #45a97c; }
.flow-exit { background: #e58b63; }
.chart-legend { display: flex; gap: 14px; margin-top: 10px; color: var(--muted); font-size: 9px; }
.chart-legend span { display: flex; align-items: center; gap: 5px; }.chart-legend i { width: 8px; height: 8px; border-radius: 2px; background: #45a97c; }.chart-legend i.flow-exit { background: #e58b63; }
.stock-breakdown { display: grid; gap: 13px; padding-top: 18px; }
.breakdown-row { display: grid; grid-template-columns: 1fr auto; gap: 5px 10px; color: var(--text); font-size: 10px; }
.breakdown-row i { grid-column: 1 / -1; height: 5px; border-radius: 4px; background: var(--stock-muted-surface); overflow: hidden; }
.breakdown-row i b { display: block; height: 100%; border-radius: inherit; background: #e58b63; }
.value-point span { width: 10px; min-height: 2px; border-radius: 3px 3px 0 0; background: #517cc7; }
.stock-empty { padding: 24px 8px; color: var(--muted); font-size: 11px; text-align: center; }
.stock-filters { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
.stock-sort { border: 0; padding: 0; background: none; color: inherit; font: inherit; font-weight: 600; cursor: pointer; white-space: nowrap; }
.stock-product-link { color: var(--text); font-weight: 600; text-decoration: none; }.stock-product-link:hover { color: #386db5; }
.stock-detail { padding: 16px; }.stock-detail dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 16px 0 0; }
.stock-location-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 9px; margin-top: 14px; }
.stock-location-cards article { display: grid; gap: 5px; padding: 11px; border: 1px solid var(--stock-border); border-radius: 8px; }
.stock-location-cards span, .stock-location-cards small { color: var(--muted); font-size: 10px; }.stock-location-cards strong { font-size: 14px; }
.stock-product-link { border: 0; padding: 0; background: none; font: inherit; text-align: left; cursor: pointer; }
.stock-detail dl > div { display: grid; gap: 4px; }.stock-detail dt { color: var(--muted); font-size: 10px; }.stock-detail dd { margin: 0; font-size: 11px; }
.stock-line-list { display: grid; gap: 10px; }.stock-line { display: grid; grid-template-columns: minmax(150px, 2fr) minmax(100px, 1fr) minmax(100px, 1fr) auto; align-items: end; gap: 10px; }
.stock-line > label { display: grid; gap: 5px; color: var(--muted); font-size: 10px; }
.stock-line select, .stock-line input { width: 100%; height: 35px; border: 1px solid var(--stock-border); border-radius: 7px; padding: 0 9px; background: var(--stock-surface); color: var(--text); font: inherit; }
.stock-confirmation { display: grid; gap: 4px; padding: 11px 12px; border-radius: 8px; background: var(--stock-muted-surface); font-size: 11px; }
.stock-confirmation span { color: var(--muted); font-size: 10px; }
.stock-draft-actions { display: flex; flex-wrap: wrap; gap: 5px; }.stock-draft-actions .table-action { white-space: nowrap; }
.stock-reversal-form { margin-top: 16px; padding: 12px; border: 1px solid var(--stock-border); border-radius: 8px; }
.stock-count-input { width: 115px; height: 32px; border: 1px solid var(--stock-border); border-radius: 6px; padding: 0 8px; background: var(--stock-surface); color: var(--text); }
.stock-count-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }.negative-value { color: #b5473e; }.positive-value { color: #25875c; }.danger-text { color: #b5473e; }
@media (max-width: 760px) {
  .stock-metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .stock-chart-grid { grid-template-columns: 1fr; }
  .value-chart { grid-column: auto; }
  .stock-period-filters { flex-wrap: wrap; }
  .stock-period-filters label { flex: 1 1 145px; }
  .stock-line { grid-template-columns: 1fr 1fr; }
  .stock-line > label:first-child { grid-column: 1 / -1; }
  .stock-detail dl { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 450px) { .stock-metric-grid { grid-template-columns: 1fr 1fr; }.stock-metric { padding: 11px; }.stock-metric strong { font-size: 18px; } }
:global([data-theme="dark"]) .stock-workspace { --stock-surface: #121e2e; --stock-border: #2a384c; --stock-muted-surface: #172438; }
</style>
