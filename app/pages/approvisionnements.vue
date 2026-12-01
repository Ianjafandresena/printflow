<template>
  <div>
    <PageHeading :title="view === 'history' ? 'Commandes fournisseurs' : 'Besoins de réapprovisionnement'" subtitle="Planifiez les achats à partir du stock et des commandes en cours">
      <template #actions>
        <button v-if="view === 'operations' && canManageOrders" class="primary-button" @click="toggleForm">
          <Plus :size="17" /> {{ showForm ? 'Fermer' : 'Nouvelle commande' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="view === 'operations'" class="panel data-panel procurement-needs-panel" data-tour-scope="procurement-needs-panel">
      <div class="panel-heading">
        <div><h2 data-tour="procurement-needs-panel">Comparateur de fournisseurs</h2><p>Choisissez les produits à réapprovisionner. Les prix sont ramenés à l’unité de stock.</p></div>
        <div class="panel-actions">
          <button class="filter-button" :disabled="loadingQuotes || !suppliers.length" @click="loadQuotes"><RefreshCw :size="15" /> {{ loadingQuotes ? 'Comparaison…' : 'Comparer les tarifs' }}</button>
          <button class="secondary-button" data-tour="procurement-proforma-button" :disabled="!proFormaGroups.length" title="Sélectionnez un produit et une offre fournisseur pour préparer le PDF." @click="printProFormas"><Download :size="15" /> Imprimer le préformat PDF</button>
        </div>
      </div>
      <p class="procurement-proforma-hint" data-tour="proforma-how-to">
        Préformat = document indicatif imprimable en PDF. Il se prépare après sélection d’un produit et d’une offre; créer un brouillon fournisseur est une étape distincte.
      </p>
      <div v-if="loadingProducts" class="data-message">Chargement des produits…</div>
      <div v-else-if="products.length === 0" class="empty-state" data-tour="procurement-need-row">
        <Truck :size="28" />
        <strong>{{ productsLoadFailed ? 'Impossible de charger les produits' : inactiveProductCount ? 'Aucun produit actif' : 'Aucun produit enregistré dans cette base' }}</strong>
        <span v-if="productsLoadFailed">Vérifiez la connexion à l’API.</span>
        <span v-else-if="inactiveProductCount">{{ inactiveProductCount }} produit(s) sont archivés. Réactivez-les depuis le catalogue pour les commander.</span>
        <span v-else>Si tes produits existent ailleurs, vérifie que le front et l’API utilisent la même base de données.</span>
        <NuxtLink v-if="!productsLoadFailed" class="secondary-button link-button" to="/produits">Ouvrir le catalogue</NuxtLink>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>À commander</th><th>Produit</th><th>Stock prévisionnel</th><th>Quantité à acheter</th><th>Comparaison fournisseurs</th></tr></thead>
          <tbody>
            <tr v-for="(line, index) in planLines" :key="line.product.id" :data-tour="index === 0 ? 'procurement-need-row' : undefined">
              <td><input v-model="line.selected" type="checkbox" :data-tour="index === 0 ? 'procurement-need-select' : undefined" :aria-label="`Sélectionner ${line.product.name}`" @change="handlePlanSelection(line)" /></td>
              <td><strong>{{ line.product.name }}</strong><span>{{ line.product.sku }} · Seuil min. : {{ line.product.minimumStock }} · Cible : {{ line.product.maximumStock ?? line.product.minimumStock }} {{ productUnitLabels[line.product.unitCode] }}</span></td>
              <td>{{ line.product.stockQuantity }} {{ productUnitLabels[line.product.unitCode] }}<span>En commande : {{ incomingQuantity(line.product.id) }}</span><span>Prévision : {{ forecastStock(line.product) }} {{ productUnitLabels[line.product.unitCode] }}</span></td>
              <td><input v-model.number="line.targetQuantity" type="number" min="0.001" step="0.001" :data-tour="index === 0 ? 'procurement-need-quantity' : undefined" :aria-label="`Quantité à acheter pour ${line.product.name}`" @change="refreshLineOffer(line)" /></td>
              <td>
                <div v-if="line.selected" class="offer-choices">
                  <label
                    v-for="offer in offersFor(line)"
                    :key="offer.key"
                    class="offer-choice"
                    :class="{ 'is-best': offer.key === bestOfferKey(line), 'is-unavailable': !offer.selectable }"
                  >
                    <input v-model="line.offerKey" type="radio" :name="`offer-${line.product.id}`" :value="offer.key" :disabled="!offer.selectable" :data-tour="offer.key === guidedOfferKey(line) ? 'procurement-need-offer' : undefined" />
                    <span class="offer-choice-info">
                      <strong>{{ offer.supplier.name }} <small v-if="offer.key === bestOfferKey(line)">Meilleur prix disponible</small></strong>
                      <span>{{ formatMoney(offer.baseUnitPrice) }} / {{ productUnitLabels[line.product.unitCode] }} · Total {{ formatMoney(effectiveOfferTotal(line, offer)) }}</span>
                      <span>{{ offerStatusLabel(line, offer) }} · Minimum {{ offer.catalogItem.minimumOrderQuantity ?? 'aucun' }} {{ productUnitLabels[line.product.unitCode] }} · Délai {{ offer.supplier.usualLeadTimeDays ?? 'à confirmer' }} j · Tarif du {{ formatDate(offer.catalogItem.updatedAt, { dateStyle: 'short' }) }}</span>
                    </span>
                  </label>
                  <p v-if="offersFor(line).length === 0" class="muted-text">
                    Aucune offre enregistrée pour ce produit.
                    <NuxtLink to="/fournisseurs">Ajouter les tarifs fournisseur</NuxtLink>
                  </p>
                  <label v-if="chosenOffer(line)" class="offer-price-override">
                    Prix de commande par {{ chosenOffer(line)?.unitType === 'PACK' ? chosenOffer(line)?.catalogItem.packageName : productUnitLabels[line.product.unitCode] }} (Ar)
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      :value="line.unitPriceOverride ?? ''"
                      :placeholder="String(chosenOffer(line)?.unitPrice ?? '')"
                      @input="updateLinePrice(line, $event)"
                    />
                    <small>Facultatif : vide pour conserver le tarif fournisseur enregistré.</small>
                  </label>
                </div>
                <span v-else class="muted-text">Sélectionnez ce produit pour comparer les offres.</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="quoteError" class="empty-select" role="status">{{ quoteError }}</p>
      <div v-if="proFormaGroups.length" class="quote-summary">
        <h3>Récapitulatif recommandé</h3>
        <div v-for="group in proFormaGroups" :key="group.supplier.id" class="quote-summary-row">
          <span><strong>{{ group.supplier.name }}</strong> · {{ group.lines.length }} produit(s)</span>
          <strong>{{ formatMoney(group.total) }}</strong>
        </div>
        <label class="quote-delivery-date" data-tour="procurement-delivery-date">Date de livraison prévue<input v-model="expectedDeliveryDate" type="date" /></label>
        <p>Chaque fournisseur recevra son propre brouillon. Le stock reste inchangé tant que la réception n’est pas validée.</p>
        <button v-if="canManageOrders" class="primary-button" data-tour="procurement-order-draft-button" type="button" :disabled="saving" @click="createGroupedOrders">
          {{ saving ? 'Création des brouillons…' : `Créer ${proFormaGroups.length} brouillon(s) fournisseur` }}
        </button>
      </div>
    </section>

    <section v-if="view === 'operations' && showForm && canManageOrders" class="panel form-panel">
      <div class="panel-heading"><div><h2>Créer un bon de commande</h2><p>La commande est d’abord créée en brouillon. Elle ne modifie jamais le stock.</p></div></div>
      <form class="business-form" @submit.prevent="createOrder">
        <label v-if="loadingSuppliers" class="form-wide">Fournisseur
          <span class="empty-select">Chargement des fournisseurs…</span>
        </label>
        <label v-else-if="suppliers.length" class="form-wide">Fournisseur
          <SearchSelect
            v-model="supplierId"
            :options="supplierOptions"
            aria-label="Fournisseur de la commande"
            placeholder="Choisir un fournisseur"
            search-placeholder="Rechercher un fournisseur…"
            empty-message="Aucun fournisseur trouvé."
            @update:model-value="onSupplierChange"
          />
        </label>
        <p v-else-if="supplierLoadFailed" class="empty-select form-wide" role="status">Impossible de charger les fournisseurs.</p>
        <p v-else class="empty-select form-wide" role="status">Aucun fournisseur disponible.</p>
        <label v-if="supplierId">Date de livraison prévue<input v-model="expectedDeliveryDate" type="date" /></label>

        <div v-if="supplierId" class="form-wide purchase-lines">
          <p v-if="loadingCatalog" class="data-message">Chargement du catalogue fournisseur…</p>
          <template v-else-if="selectableCatalog.length">
            <div v-for="(line, index) in lines" :key="index" class="purchase-line">
              <label>Article du catalogue
                <SearchSelect
                  v-model="line.catalogItemId"
                  :options="catalogOptions"
                  aria-label="Article de la commande"
                  placeholder="Choisir un article"
                  search-placeholder="Rechercher un article…"
                  empty-message="Aucun article trouvé."
                  @update:model-value="line.unitType = selectedCatalogItem(line.catalogItemId)?.unitPrice ? 'BASE' : 'PACK'"
                />
              </label>
              <label v-if="selectedCatalogItem(line.catalogItemId)?.packageName">Conditionnement
                <SearchSelect v-model="line.unitType" :options="purchaseUnitOptions(selectedCatalogItem(line.catalogItemId)!)" aria-label="Conditionnement d’achat" :searchable="false" />
              </label>
              <label>Quantité<input v-model.number="line.quantity" type="number" min="0.001" :step="line.unitType === 'PACK' ? 1 : 0.001" required /></label>
              <button v-if="lines.length > 1" class="icon-button remove-line" type="button" aria-label="Retirer la ligne" @click="lines.splice(index, 1)"><X :size="17" /></button>
            </div>
            <button class="text-button add-line" type="button" @click="lines.push({ catalogItemId: '', quantity: 1, unitType: 'BASE' })"><Plus :size="15" /> Ajouter un article</button>
          </template>
          <p v-else-if="catalogLoadFailed" class="empty-select" role="status">Impossible de charger les articles du fournisseur.</p>
          <p v-else class="empty-select" role="status">Aucun article disponible pour ce fournisseur.</p>
        </div>

        <div class="form-actions form-wide">
          <button class="primary-button" type="submit" :disabled="saving || !selectableCatalog.length">{{ saving ? 'Enregistrement…' : 'Créer le brouillon' }}</button>
          <button class="secondary-button" type="button" @click="closeForm">Annuler</button>
        </div>
      </form>
    </section>

    <section v-if="view === 'history'" class="panel data-panel" data-tour="purchase-order-history" data-tour-scope="purchase-order-panel">
      <div class="panel-heading">
        <div><h2>Commandes fournisseurs</h2><p>{{ filteredOrders.length }} commande(s) affichée(s) sur {{ orders.length }} chargée(s)</p></div>
        <div class="panel-actions">
          <button class="filter-button" :disabled="loadingOrders" @click="loadOrders"><RefreshCw :size="15" /> Actualiser</button>
          <button class="secondary-button" :disabled="exporting || !filteredOrders.length" @click="exportOrders"><Download :size="15" /> {{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
      </div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="search" type="search" placeholder="Référence, fournisseur, article…" /></label>
        <label>Du<input v-model="from" type="date" /></label>
        <label>Au<input v-model="to" type="date" /></label>
        <label>Fournisseur
          <SearchSelect
            v-model="supplierFilter"
            :options="supplierFilterOptions"
            aria-label="Filtrer par fournisseur"
            placeholder="Tous les fournisseurs"
            search-placeholder="Rechercher un fournisseur…"
            empty-message="Aucun fournisseur trouvé."
          />
        </label>
        <label>Statut<SearchSelect v-model="statusFilter" :options="statusFilterOptions" aria-label="Filtrer par statut de commande" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loadingOrders" class="data-message">Chargement des commandes…</div>
      <div v-else-if="filteredOrders.length === 0" class="empty-state">
        <Truck :size="28" /><strong>Aucune commande fournisseur</strong><span>Créez une commande pour réapprovisionner le stock.</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Référence</th><th>Fournisseur</th><th>Articles</th><th>Montant total</th><th>Livraison prévue</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="order in filteredOrders" :key="order.id">
              <td><strong>{{ order.reference }}</strong><span>{{ order.createdBy ? `${order.createdBy.firstName} ${order.createdBy.lastName}` : '—' }}</span></td>
              <td>{{ order.supplier.name }}</td>
              <td>
                <details class="line-details">
                  <summary>{{ order.items.length }} article(s)</summary>
                  <div v-for="item in order.items" :key="item.id">{{ item.quantity }} {{ item.unitLabel }} × {{ item.productName }} · {{ formatMoney(item.subtotal) }}</div>
                </details>
              </td>
              <td><strong>{{ formatMoney(order.total) }}</strong></td>
              <td>{{ order.expectedDeliveryDate ? formatDate(order.expectedDeliveryDate, { dateStyle: 'short' }) : '—' }}<span>Créée le {{ formatDate(order.createdAt, { dateStyle: 'short' }) }}</span></td>
              <td><span class="badge" data-tour="purchase-order-status" :class="statusClass[order.status]">{{ statusLabels[order.status] }}</span></td>
              <td>
                <button v-if="canManageOrders && order.status === 'DRAFT'" class="table-action" type="button" @click="editDraft(order)">Modifier</button>
                <button v-if="canManageOrders && order.status === 'DRAFT'" class="table-action danger" type="button" :disabled="savingId === order.id" @click="deleteDraft(order)">Supprimer</button>
                <SearchSelect
                  v-if="canUpdate(order) && nextStatuses[order.status].length"
                  class="inline-select"
                  :model-value="order.status"
                  :options="nextStatuses[order.status].map((status) => ({ value: status, label: statusLabels[status] }))"
                  :disabled="savingId === order.id"
                  aria-label="Mettre à jour la commande"
                  :searchable="false"
                  @update:model-value="updateStatus(order.id, $event as PurchaseOrderStatus)"
                />
                <NuxtLink v-if="['SENT', 'PARTIALLY_RECEIVED'].includes(order.status)" class="table-action" to="/receptions">Réceptionner</NuxtLink>
                <NuxtLink v-if="!['DRAFT', 'PENDING_VALIDATION', 'CANCELLED'].includes(order.status)" class="table-action" to="/factures-fournisseurs">Factures</NuxtLink>
                <span v-if="!canUpdate(order) || !nextStatuses[order.status].length" class="muted-text">{{ terminalLabels[order.status] || 'Lecture seule' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="view === 'history' && draftOrder" class="panel form-panel">
      <div class="panel-heading">
        <div><h2>Modifier le brouillon {{ draftOrder.reference }}</h2><p>{{ draftOrder.supplier.name }} · le stock ne change pas</p></div>
        <button class="secondary-button" type="button" @click="closeDraftEditor">Fermer</button>
      </div>
      <form class="purchase-form form-grid" @submit.prevent="saveDraft">
        <label class="form-wide">Date de livraison prévue<input v-model="expectedDeliveryDate" type="date" /></label>
        <div class="form-wide">
          <div v-if="draftLines.length" class="purchase-lines">
            <div v-for="(line, index) in draftLines" :key="index" class="line-entry">
              <label>Article
                <SearchSelect v-model="line.catalogItemId" :options="draftCatalogOptions" aria-label="Article du brouillon" placeholder="Choisir un article" @update:model-value="updateDraftLine(line)" />
              </label>
              <label v-if="catalogItemById(line.catalogItemId)">Conditionnement
                <SearchSelect v-model="line.unitType" :options="purchaseUnitOptions(catalogItemById(line.catalogItemId)!)" aria-label="Conditionnement du brouillon" :searchable="false" @update:model-value="updateDraftUnitType(line)" />
              </label>
              <label>Quantité<input v-model.number="line.quantity" type="number" min="0.001" :step="line.unitType === 'PACK' ? 1 : 0.001" required /></label>
              <label>Prix unitaire<input v-model.number="line.unitPrice" type="number" min="0.01" step="0.01" required /></label>
              <button v-if="draftLines.length > 1" class="icon-button remove-line" type="button" aria-label="Retirer la ligne" @click="draftLines.splice(index, 1)"><X :size="17" /></button>
            </div>
          </div>
          <p v-else class="empty-select">Aucun article dans le catalogue de ce fournisseur.</p>
          <button class="text-button add-line" type="button" :disabled="!draftCatalogOptions.length" @click="addDraftLine"><Plus :size="15" /> Ajouter un article</button>
        </div>
        <div class="form-actions form-wide">
          <button class="primary-button" type="submit" :disabled="saving || !draftLines.length">{{ saving ? 'Enregistrement…' : 'Enregistrer le brouillon' }}</button>
          <button class="secondary-button" type="button" @click="closeDraftEditor">Annuler</button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Download, Plus, RefreshCw, Truck, X } from 'lucide-vue-next'
import { productUnitLabels, type Product, type PurchaseOrder, type PurchaseOrderStatus, type Supplier, type SupplierCatalogItem } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'
import { useGuidedTour } from '~/composables/useGuidedTour'

useHead({ title: 'Approvisionnements | PrintFlow' })

const route = useRoute()
const api = useApi()
const { completeCurrentStep } = useGuidedTour()
const suppliers = ref<Supplier[]>([])
const catalog = ref<SupplierCatalogItem[]>([])
const quoteCatalog = ref<SupplierCatalogItem[]>([])
const products = ref<Product[]>([])
const inactiveProductCount = ref(0)
const orders = ref<PurchaseOrder[]>([])
const draftOrder = ref<PurchaseOrder | null>(null)
const draftLines = ref<Array<{ catalogItemId: string; quantity: number; unitType: 'BASE' | 'PACK'; unitPrice: number }>>([])
const productsLoadFailed = ref(false)
type PlanLine = {
  product: Product
  selected: boolean
  targetQuantity: number
  offerKey: string
  unitPriceOverride: number | null
}
const planLines = ref<PlanLine[]>([])
const loadingSuppliers = ref(true)
const loadingProducts = ref(true)
const loadingQuotes = ref(false)
const quoteError = ref('')
const supplierLoadFailed = ref(false)
const supplierId = ref('')
const expectedDeliveryDate = ref('')
const lines = ref<Array<{ catalogItemId: string; quantity: number; unitType: 'BASE' | 'PACK' }>>([
  { catalogItemId: '', quantity: 1, unitType: 'BASE' },
])
const showForm = ref(true)
const loadingCatalog = ref(false)
const catalogLoadFailed = ref(false)
const loadingOrders = ref(true)
const saving = ref(false)
const savingId = ref('')
const errorMessage = ref('')
const notice = ref('')
const search = ref('')
const from = ref('')
const to = ref('')
const supplierFilter = ref('')
const statusFilter = ref('')
const exporting = ref(false)
const view = computed(() => route.query.view === 'history' ? 'history' : 'operations')
const selectableCatalog = computed(() =>
  catalog.value.filter((item) =>
    (item.unitPrice || item.packagePrice) &&
    item.availabilityStatus !== 'OUT_OF_STOCK' &&
    (
      item.availabilityStatus === 'ON_ORDER' ||
      item.availableQuantity === null ||
      item.availableQuantity > 0
    ),
  ),
)
const supplierOptions = computed(() => suppliers.value.map((supplier) => ({
  value: supplier.id,
  label: supplier.name,
  secondary: supplier.email ?? supplier.phone ?? undefined,
})))
const supplierFilterOptions = computed(() => [
  { value: '', label: 'Tous les fournisseurs' },
  ...supplierOptions.value,
])
const catalogOptions = computed(() => selectableCatalog.value.map((item) => ({
  value: item.id,
  label: item.product.name,
  secondary: `${item.unitPrice ? `${formatMoney(item.unitPrice)} / ${productUnitLabels[item.product.unitCode]}` : `${item.packageName} · ${formatMoney(item.packagePrice)}`} · ${
    item.availableQuantity === null
      ? 'disponibilité à confirmer'
      : `${item.availableQuantity} ${productUnitLabels[item.product.unitCode]} disponible(s)`
  }`,
})))
const draftCatalogOptions = computed(() => catalog.value.map((item) => ({
  value: item.id,
  label: item.product.name,
  secondary: `${item.availabilityStatus === 'AVAILABLE' ? 'Disponible' : item.availabilityStatus === 'ON_ORDER' ? 'Sur commande' : 'En rupture'} · ${item.unitPrice ? `${formatMoney(item.unitPrice)} / ${productUnitLabels[item.product.unitCode]}` : `${item.packageName ?? 'Conditionnement'} · ${formatMoney(item.packagePrice ?? 0)}`}`,
})))
type SupplierOffer = {
  catalogItem: SupplierCatalogItem
  supplier: Supplier
  unitType: 'BASE' | 'PACK'
  unitPrice: number
  baseUnitPrice: number
  totalCost: number
  purchaseQuantity: number
  receivedQuantity: number
  selectable: boolean
  key: string
}
function purchaseQuantityFor(
  line: PlanLine,
  catalogItem: SupplierCatalogItem,
  unitType: 'BASE' | 'PACK',
): number {
  const minimum = catalogItem.minimumOrderQuantity ?? 0
  if (unitType === 'PACK') {
    const packSize = catalogItem.packageQuantity!
    return Math.max(
      Math.ceil(line.targetQuantity / packSize),
      Math.ceil(minimum / packSize),
    )
  }
  return Math.round(Math.max(line.targetQuantity, minimum) * 1000) / 1000
}
function makeOffer(
  line: PlanLine,
  catalogItem: SupplierCatalogItem,
  supplier: Supplier,
  unitType: 'BASE' | 'PACK',
  unitPrice: number,
): SupplierOffer {
  const purchaseQuantity = purchaseQuantityFor(line, catalogItem, unitType)
  const receivedQuantity = unitType === 'PACK'
    ? purchaseQuantity * catalogItem.packageQuantity!
    : purchaseQuantity
  const status = catalogItem.availabilityStatus
  const enoughStock = catalogItem.availableQuantity === null ||
    catalogItem.availableQuantity >= receivedQuantity
  const selectable = status === 'ON_ORDER' ||
    (status === 'AVAILABLE' && enoughStock)
  return {
    catalogItem,
    supplier,
    unitType,
    unitPrice,
    baseUnitPrice: unitType === 'PACK'
      ? unitPrice / catalogItem.packageQuantity!
      : unitPrice,
    totalCost: unitPrice * purchaseQuantity,
    purchaseQuantity,
    receivedQuantity,
    selectable,
    key: `${catalogItem.id}:${unitType}`,
  }
}
function offersFor(line: PlanLine): SupplierOffer[] {
  const offers: SupplierOffer[] = []
  for (const catalogItem of quoteCatalog.value) {
    if (catalogItem.productId !== line.product.id) continue
    const supplier = suppliers.value.find((item) => item.id === catalogItem.supplierId)
    if (!supplier) continue
    if (catalogItem.unitPrice) {
      offers.push(makeOffer(
        line,
        catalogItem,
        supplier,
        'BASE',
        Number(catalogItem.unitPrice),
      ))
    }
    function guidedOfferKey(line: PlanLine): string | null {
      return offersFor(line).find((offer) => offer.selectable)?.key ?? null
    }
    if (catalogItem.packageName && catalogItem.packageQuantity && catalogItem.packagePrice) {
      offers.push(makeOffer(
        line,
        catalogItem,
        supplier,
        'PACK',
        Number(catalogItem.packagePrice),
      ))
    }
  }
  return offers.sort((left, right) => {
    const priority = (offer: SupplierOffer): number => {
      if (offer.selectable && offer.catalogItem.availabilityStatus === 'AVAILABLE') return 0
      if (offer.selectable) return 1
      if (offer.catalogItem.availabilityStatus === 'AVAILABLE') return 2
      return 3
    }
    return priority(left) - priority(right) ||
      left.baseUnitPrice - right.baseUnitPrice ||
      left.totalCost - right.totalCost
  })
}
function bestOfferKey(line: PlanLine): string {
  return offersFor(line).find((offer) =>
    offer.selectable && offer.catalogItem.availabilityStatus === 'AVAILABLE',
  )?.key ?? ''
}
function chosenOffer(line: PlanLine): SupplierOffer | null {
  const offers = offersFor(line)
  return offers.find((offer) => offer.key === line.offerKey && offer.selectable) ??
    offers.find((offer) => offer.selectable) ??
    null
}
function offerStatusLabel(line: PlanLine, offer: SupplierOffer): string {
  if (offer.catalogItem.availabilityStatus === 'OUT_OF_STOCK') return 'En rupture'
  if (offer.catalogItem.availabilityStatus === 'ON_ORDER') return 'Sur commande'
  if (!offer.selectable) {
    return `Disponible : ${offer.catalogItem.availableQuantity} ${productUnitLabels[line.product.unitCode]} · quantité insuffisante`
  }
  return offer.catalogItem.availableQuantity === null
    ? 'Disponible · quantité à confirmer'
    : `Disponible : ${offer.catalogItem.availableQuantity} ${productUnitLabels[line.product.unitCode]}`
}
function effectiveOfferTotal(line: PlanLine, offer: SupplierOffer): number {
  return (line.unitPriceOverride ?? offer.unitPrice) * offer.purchaseQuantity
}
function updateLinePrice(line: PlanLine, event: Event): void {
  const value = (event.target as HTMLInputElement).value.trim()
  line.unitPriceOverride = value ? Number(value) : null
}
function refreshLineOffer(line: PlanLine): void {
  if (!offersFor(line).some((offer) => offer.key === line.offerKey && offer.selectable)) {
    line.offerKey = offersFor(line).find((offer) => offer.selectable)?.key ?? ''
  }
}
function handlePlanSelection(line: PlanLine): void {
  if (line.selected && line.targetQuantity <= 0) {
    const target = line.product.maximumStock ?? line.product.minimumStock
    line.targetQuantity = Math.max(
      0.001,
      Math.round((target - forecastStock(line.product)) * 1000) / 1000,
    )
  }
  refreshLineOffer(line)
}
function selectedCatalogItem(catalogItemId: string): SupplierCatalogItem | undefined {
  return selectableCatalog.value.find((item) => item.id === catalogItemId)
}
function catalogItemById(catalogItemId: string): SupplierCatalogItem | undefined {
  return catalog.value.find((item) => item.id === catalogItemId)
}
function purchaseUnitOptions(item: SupplierCatalogItem): Array<{ value: 'BASE' | 'PACK'; label: string }> {
  const options: Array<{ value: 'BASE' | 'PACK'; label: string }> = []
  if (item.unitPrice) {
    options.push({
      value: 'BASE',
      label: `${productUnitLabels[item.product.unitCode]} · ${formatMoney(item.unitPrice)}`,
    })
  }
  if (item.packageName && item.packagePrice) {
    options.push({
      value: 'PACK',
      label: `${item.packageName} (${item.packageQuantity} ${productUnitLabels[item.product.unitCode]}) · ${formatMoney(item.packagePrice)}`,
    })
  }
  return options
}
const proFormaGroups = computed(() => {
  const groups = new Map<string, {
    supplier: Supplier
    lines: Array<{
      product: Product
      offer: SupplierOffer
      targetQuantity: number
      purchaseQuantity: number
      receivedQuantity: number
      unitPrice: number
      subtotal: number
    }>
    total: number
  }>()
  for (const line of planLines.value.filter((item) => item.selected && item.targetQuantity > 0)) {
    const offer = chosenOffer(line)
    if (!offer) continue
    const purchaseQuantity = offer.purchaseQuantity
    const receivedQuantity = offer.receivedQuantity
    const unitPrice = line.unitPriceOverride ?? offer.unitPrice
    const subtotal = effectiveOfferTotal(line, offer)
    const existing = groups.get(offer.supplier.id) ?? {
      supplier: offer.supplier,
      lines: [],
      total: 0,
    }
    existing.lines.push({
      product: line.product,
      offer,
      targetQuantity: line.targetQuantity,
      purchaseQuantity,
      receivedQuantity,
      unitPrice,
      subtotal,
    })
    existing.total += subtotal
    groups.set(offer.supplier.id, existing)
  }
  return [...groups.values()].sort((left, right) =>
    left.supplier.name.localeCompare(right.supplier.name),
  )
})

const statusLabels: Record<PurchaseOrderStatus, string> = {
  DRAFT: 'Brouillon',
  PENDING_VALIDATION: 'À valider',
  VALIDATED: 'Validée',
  SENT: 'Envoyée',
  PARTIALLY_RECEIVED: 'Partiellement reçue',
  SUBMITTED: 'Envoyée',
  CONFIRMED: 'Confirmée',
  RECEIVED: 'Réceptionnée',
  CANCELLED: 'Annulée',
}
const statusFilterOptions = [
  { value: '', label: 'Tous' },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
]
const statusClass: Record<PurchaseOrderStatus, string> = {
  DRAFT: 'neutral',
  PENDING_VALIDATION: 'progress',
  VALIDATED: 'progress',
  SENT: 'progress',
  PARTIALLY_RECEIVED: 'progress',
  SUBMITTED: 'progress',
  CONFIRMED: 'progress',
  RECEIVED: 'paid',
  CANCELLED: 'neutral',
}
const terminalLabels: Partial<Record<PurchaseOrderStatus, string>> = {
  DRAFT: 'À valider',
  PENDING_VALIDATION: 'À valider',
  VALIDATED: 'À envoyer',
  SENT: 'En cours',
  PARTIALLY_RECEIVED: 'Réception partielle',
  RECEIVED: 'Stock mis à jour',
  CANCELLED: 'Clôturée',
}
const nextStatuses: Record<PurchaseOrderStatus, PurchaseOrderStatus[]> = {
  DRAFT: ['PENDING_VALIDATION', 'CANCELLED'],
  PENDING_VALIDATION: ['DRAFT', 'VALIDATED', 'CANCELLED'],
  VALIDATED: ['SENT', 'CANCELLED'],
  SENT: ['CANCELLED'],
  PARTIALLY_RECEIVED: [],
  SUBMITTED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CANCELLED'],
  RECEIVED: [],
  CANCELLED: [],
}
const { role: workspaceRole } = useWorkspaceRole()
const canManageOrders = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(
    workspaceRole.value ?? '',
  ),
)
const filteredOrders = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return orders.value.filter((order) => {
    const day = order.createdAt.slice(0, 10)
    const matchesText = !term || [
      order.reference,
      order.supplier.name,
      ...order.items.map((item) => item.productName),
    ].some((value) => value.toLocaleLowerCase().includes(term))
    return matchesText
      && (!from.value || day >= from.value)
      && (!to.value || day <= to.value)
      && (!supplierFilter.value || order.supplierId === supplierFilter.value)
      && (!statusFilter.value || order.status === statusFilter.value)
  })
})

async function exportOrders(): Promise<void> {
  if (from.value && to.value && from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exporting.value = true
  try {
    await exportExcelFile('printflow-historique-approvisionnements', [{
      name: 'Commandes',
      columns: [
        { header: 'Référence', key: 'Référence', width: 20 },
        { header: 'Date', key: 'Date', width: 22 },
        { header: 'Fournisseur', key: 'Fournisseur', width: 28 },
        { header: 'Créée par', key: 'Créée par', width: 24 },
        { header: 'Articles', key: 'Articles', width: 48 },
        { header: 'Montant total', key: 'Montant total' },
        { header: 'Statut', key: 'Statut' },
      ],
      rows: filteredOrders.value.map((order) => ({
        Référence: order.reference,
        Date: order.createdAt,
        Fournisseur: order.supplier.name,
        'Créée par': order.createdBy ? `${order.createdBy.firstName} ${order.createdBy.lastName}` : '',
        Articles: order.items.map((item) => `${item.quantity} × ${item.productName}`).join(', '),
        'Montant total': Number(order.total),
        Statut: statusLabels[order.status],
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exporting.value = false
  }
}

function canUpdate(order: PurchaseOrder): boolean {
  return canManageOrders.value
}

function incomingQuantity(productId: string): number {
  return orders.value
    .filter((order) => ['VALIDATED', 'SENT', 'PARTIALLY_RECEIVED'].includes(order.status))
    .reduce((sum, order) => {
      const receivedByItem = new Map<string, number>()
      for (const receipt of order.receipts ?? []) {
        if (receipt.status !== 'VALIDATED') continue
        for (const line of receipt.items) {
          receivedByItem.set(
            line.purchaseOrderItemId,
            (receivedByItem.get(line.purchaseOrderItemId) ?? 0) +
              line.acceptedQuantity,
          )
        }
      }
      return sum + order.items
        .filter((item) => item.productId === productId)
        .reduce(
          (itemSum, item) =>
            itemSum +
            Math.max(0, item.baseQuantity - (receivedByItem.get(item.id) ?? 0)),
          0,
        )
    }, 0)
}

function forecastStock(product: Product): number {
  return product.stockQuantity + incomingQuantity(product.id)
}

function initializePlanLines(): void {
  planLines.value = products.value.map((product) => {
    const stockTarget = product.maximumStock ?? product.minimumStock
    const forecast = forecastStock(product)
    const targetQuantity = Math.max(
      0,
      Math.round((stockTarget - forecast) * 1000) / 1000,
    )
    return {
      product,
      selected: forecast <= product.minimumStock && targetQuantity > 0,
      targetQuantity,
      offerKey: '',
      unitPriceOverride: null,
    }
  })
}

async function loadOrders(): Promise<void> {
  loadingOrders.value = true
  try {
    orders.value = await api.request<PurchaseOrder[]>('/purchase-orders')
    if (products.value.length) initializePlanLines()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingOrders.value = false
  }
}

async function loadProducts(): Promise<void> {
  loadingProducts.value = true
  productsLoadFailed.value = false
  try {
    const allProducts = await api.request<Product[]>('/products?includeInactive=true')
    products.value = allProducts.filter((product) => product.isActive)
    inactiveProductCount.value = allProducts.length - products.value.length
    if (!loadingOrders.value) initializePlanLines()
  } catch (error) {
    products.value = []
    inactiveProductCount.value = 0
    productsLoadFailed.value = true
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingProducts.value = false
  }
}

async function loadQuotes(): Promise<void> {
  if (!suppliers.value.length) {
    quoteCatalog.value = []
    return
  }
  loadingQuotes.value = true
  quoteError.value = ''
  try {
    const results = await Promise.allSettled(
      suppliers.value.map((supplier) =>
        api.request<SupplierCatalogItem[]>(`/suppliers/${supplier.id}/catalog`),
      ),
    )
    const failed = results.filter((result) => result.status === 'rejected')
    quoteCatalog.value = results.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : [],
    )
    for (const line of planLines.value) {
      refreshLineOffer(line)
    }
    if (failed.length) {
      quoteError.value = `Les tarifs de ${failed.length} fournisseur(s) n’ont pas pu être chargés. Vérifiez la connexion puis relancez la comparaison.`
    }
  } finally {
    loadingQuotes.value = false
  }
}

async function createGroupedOrders(): Promise<void> {
  if (!canManageOrders.value || proFormaGroups.value.length === 0) return
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const created = await api.request<PurchaseOrder[]>('/purchase-orders/batch', {
      method: 'POST',
      body: {
        groups: proFormaGroups.value.map((group) => ({
          supplierId: group.supplier.id,
          expectedDeliveryDate: expectedDeliveryDate.value || null,
          items: group.lines.map((line) => ({
            catalogItemId: line.offer.catalogItem.id,
            quantity: line.purchaseQuantity,
            unitType: line.offer.unitType,
            unitPrice: line.unitPriceOverride ?? line.offer.unitPrice,
          })),
        })),
      },
    })
    notice.value = `${created.length} brouillon(s) de commande créé(s), regroupé(s) par fournisseur. Le stock reste inchangé.`
    completeCurrentStep('purchase-drafts-created')
    expectedDeliveryDate.value = ''
    await Promise.all([loadOrders(), loadProducts()])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function loadSuppliers(): Promise<void> {
  loadingSuppliers.value = true
  supplierLoadFailed.value = false
  try {
    suppliers.value = await api.request<Supplier[]>('/suppliers')
  } catch (error) {
    suppliers.value = []
    supplierLoadFailed.value = true
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingSuppliers.value = false
  }
}

async function onSupplierChange(): Promise<void> {
  catalog.value = []
  lines.value = [{ catalogItemId: '', quantity: 1, unitType: 'BASE' }]
  if (!supplierId.value) return
  loadingCatalog.value = true
  catalogLoadFailed.value = false
  errorMessage.value = ''
  try {
    catalog.value = await api.request<SupplierCatalogItem[]>(`/suppliers/${supplierId.value}/catalog`)
  } catch (error) {
    catalog.value = []
    catalogLoadFailed.value = true
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingCatalog.value = false
  }
}

async function editDraft(order: PurchaseOrder): Promise<void> {
  if (!canManageOrders.value || order.status !== 'DRAFT') return
  draftOrder.value = order
  expectedDeliveryDate.value = order.expectedDeliveryDate?.slice(0, 10) ?? ''
  supplierId.value = order.supplierId
  draftLines.value = order.items.map((item) => ({
    catalogItemId: item.catalogItemId,
    quantity: Number(item.quantity),
    unitType: item.unitType,
    unitPrice: Number(item.unitPrice),
  }))
  await onSupplierChange()
}

function updateDraftLine(line: { catalogItemId: string; quantity: number; unitType: 'BASE' | 'PACK'; unitPrice: number }): void {
  const item = catalogItemById(line.catalogItemId)
  if (!item) return
  const preferredType = item.unitPrice ? 'BASE' : 'PACK'
  line.unitType = preferredType
  line.unitPrice = Number(preferredType === 'PACK' ? item.packagePrice : item.unitPrice)
}

function updateDraftUnitType(line: { catalogItemId: string; unitType: 'BASE' | 'PACK'; unitPrice: number }): void {
  const item = catalogItemById(line.catalogItemId)
  if (!item) return
  const price = line.unitType === 'PACK' ? item.packagePrice : item.unitPrice
  if (price) line.unitPrice = Number(price)
}

function addDraftLine(): void {
  const item = catalog.value.find((candidate) =>
    candidate.availabilityStatus !== 'OUT_OF_STOCK' &&
    (candidate.unitPrice || candidate.packagePrice),
  )
  if (!item) return
  const line = {
    catalogItemId: item.id,
    quantity: 1,
    unitType: item.unitPrice ? 'BASE' as const : 'PACK' as const,
    unitPrice: Number(item.unitPrice || item.packagePrice),
  }
  draftLines.value.push(line)
}

function closeDraftEditor(): void {
  draftOrder.value = null
  draftLines.value = []
  expectedDeliveryDate.value = ''
  supplierId.value = ''
  catalog.value = []
}

async function saveDraft(): Promise<void> {
  const order = draftOrder.value
  if (!order) return
  if (draftLines.value.some((line) =>
    !line.catalogItemId ||
    !Number.isFinite(line.quantity) ||
    line.quantity < 0.001 ||
    (line.unitType === 'PACK' && !Number.isInteger(line.quantity)) ||
    !Number.isFinite(line.unitPrice) ||
    line.unitPrice < 0.01,
  )) {
    errorMessage.value = 'Vérifiez les articles, quantités et prix du brouillon.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request<PurchaseOrder>(`/purchase-orders/${order.id}`, {
      method: 'PATCH',
      body: {
        expectedDeliveryDate: expectedDeliveryDate.value || null,
        items: draftLines.value,
      },
    })
    notice.value = `Le brouillon ${order.reference} a été mis à jour. Le stock reste inchangé.`
    closeDraftEditor()
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function deleteDraft(order: PurchaseOrder): Promise<void> {
  if (!canManageOrders.value || order.status !== 'DRAFT') return
  if (!window.confirm(`Supprimer le brouillon ${order.reference} ?`)) return
  savingId.value = order.id
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/${order.id}`, { method: 'DELETE' })
    if (draftOrder.value?.id === order.id) closeDraftEditor()
    notice.value = `Le brouillon ${order.reference} a été supprimé.`
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

function toggleForm(): void {
  showForm.value = !showForm.value
  if (!showForm.value) closeForm()
}

function closeForm(): void {
  showForm.value = false
  supplierId.value = ''
  expectedDeliveryDate.value = ''
  catalog.value = []
  lines.value = [{ catalogItemId: '', quantity: 1, unitType: 'BASE' }]
}

async function createOrder(): Promise<void> {
  if (!supplierId.value || lines.value.some((line) =>
    !line.catalogItemId ||
    line.quantity < 0.001 ||
    (line.unitType === 'PACK' && !Number.isInteger(line.quantity)),
  )) {
    errorMessage.value = 'Sélectionnez un fournisseur, un article et une quantité valide pour chaque ligne.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request('/purchase-orders', {
      method: 'POST',
      body: {
        supplierId: supplierId.value,
        expectedDeliveryDate: expectedDeliveryDate.value || null,
        items: lines.value,
      },
    })
    notice.value = 'Le bon de commande a été créé en brouillon. Le stock reste inchangé.'
    closeForm()
    await Promise.all([loadOrders(), onSupplierChange()])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function updateStatus(id: string, status: PurchaseOrderStatus): Promise<void> {
  savingId.value = id
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/${id}/status`, {
      method: 'PATCH',
      body: { status },
    })
    notice.value = status === 'CANCELLED'
      ? 'La commande a été annulée avec sa trace conservée.'
      : 'Statut mis à jour. Le stock ne change qu’à la validation d’une réception.'
    await Promise.all([loadOrders(), loadSuppliers(), loadProducts(), loadQuotes()])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!)
}

function printProFormas(): void {
  if (!proFormaGroups.value.length) return
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    errorMessage.value = 'Autorisez les fenêtres contextuelles pour imprimer les préformats.'
    return
  }
  const pages = proFormaGroups.value.map((group) => `
    <section class="supplier-page">
      <h1>Préformat de commande</h1>
      <h2>${escapeHtml(group.supplier.name)}</h2>
      <p>${escapeHtml([group.supplier.email, group.supplier.phone, group.supplier.address].filter(Boolean).join(' · '))}</p>
      <p>Date : ${new Date().toLocaleDateString('fr-FR')}</p>
      <table>
        <thead><tr><th>Produit</th><th>Quantité demandée</th><th>Conditionnement</th><th>Quantité à livrer</th><th>Prix</th><th>Total</th></tr></thead>
        <tbody>${group.lines.map((line) => `
          <tr>
            <td>${escapeHtml(line.product.name)} (${escapeHtml(line.product.sku)})</td>
            <td>${line.targetQuantity} ${escapeHtml(productUnitLabels[line.product.unitCode])}</td>
            <td>${line.offer.unitType === 'PACK' ? escapeHtml(line.offer.catalogItem.packageName ?? '') : escapeHtml(productUnitLabels[line.product.unitCode])}</td>
            <td>${line.purchaseQuantity} ${line.offer.unitType === 'PACK' ? 'conditionnement(s)' : escapeHtml(productUnitLabels[line.product.unitCode])} · ${line.receivedQuantity} ${escapeHtml(productUnitLabels[line.product.unitCode])}</td>
            <td>${formatMoney(line.unitPrice)}</td>
            <td>${formatMoney(line.subtotal)}</td>
          </tr>`).join('')}</tbody>
      </table>
      <h3>Total estimatif : ${formatMoney(group.total)}</h3>
      <p class="note">Document indicatif, non contractuel. Aucune commande n’a été transmise au fournisseur.</p>
    </section>
  `).join('')
  printWindow.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Préformats fournisseurs</title>
    <style>
      body{font:14px Arial,sans-serif;color:#1b2430;margin:32px}
      .supplier-page{page-break-after:always}.supplier-page:last-child{page-break-after:auto}
      h1{font-size:24px}h2{font-size:20px;margin-bottom:4px}p{color:#4b5563}
      table{border-collapse:collapse;width:100%;margin-top:24px}
      th,td{border:1px solid #d1d5db;padding:10px;text-align:left}
      th{background:#f3f4f6}.note{margin-top:32px;font-size:12px}
      @media print{body{margin:0}.supplier-page{min-height:90vh}}
    </style></head><body>${pages}</body></html>`)
  printWindow.document.close()
  printWindow.focus()
  window.setTimeout(() => {
    printWindow.print()
    completeCurrentStep('proforma-printed')
    printWindow.close()
  }, 250)
}

onMounted(() => {
  void Promise.all([loadOrders(), loadSuppliers(), loadProducts()]).then(() => {
    initializePlanLines()
    return loadQuotes()
  })
})
</script>
