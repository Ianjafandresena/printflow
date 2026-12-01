<template>
  <div>
    <PageHeading :title="view === 'history' ? 'Mouvements de stock' : 'Catalogue des produits'" subtitle="Gestion des produits et suivi des niveaux de stock">
      <template v-if="canManage && view === 'operations'" #actions>
        <button class="primary-button" data-tour="product-create-button" @click="toggleForm">
          <Plus :size="17" /> {{ formOpen ? 'Fermer' : 'Nouveau produit' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="view === 'operations' && formOpen && canManage" class="panel form-panel" data-tour-scope="product-form">
      <h2 data-tour="product-form">{{ editingId ? 'Modifier le produit' : 'Ajouter un produit' }}</h2>
      <form class="business-form" @submit.prevent="saveProduct">
        <div class="product-identity-fields" data-tour="product-identity-fields">
          <label>Référence / SKU<input v-model.trim="form.sku" maxlength="60" required /></label>
          <label>Nom du produit<input v-model.trim="form.name" maxlength="160" required /></label>
        </div>
        <label data-tour="product-category">
          Catégorie
          <SearchSelect
            v-model="form.category"
            :options="categoryOptions"
            aria-label="Catégorie du produit"
            placeholder="Sans catégorie"
            search-placeholder="Rechercher une catégorie…"
            empty-message="Aucune catégorie trouvée."
            :disabled="loadingCategories || categoriesLoadFailed"
          />
          <NuxtLink v-if="canManage" class="category-manager-link" to="/categories">
            Gérer les catégories
          </NuxtLink>
        </label>
        <label data-tour="product-unit">
          Unité de base
          <SearchSelect
            v-model="form.unitCode"
            :options="unitOptions"
            aria-label="Unité de base du produit"
            :searchable="false"
          />
        </label>
        <label data-tour="product-unit-price">Prix par {{ productUnitLabels[form.unitCode] }} (Ar)<input v-model.number="form.unitPrice" type="number" min="0.01" step="0.01" required /></label>
        <label class="form-wide stock-tracking-toggle">
          <input v-model="form.isStockTracked" type="checkbox" :disabled="Boolean(editingId && products.find((product) => product.id === editingId)?.stockQuantity)" @change="handleStockTrackingChange" />
          <span><strong>Suivre les quantités en stock</strong><small>Désactivez pour une prestation ou un article non stocké. Les ventes ne modifieront pas son stock.</small></span>
        </label>
        <label v-if="!editingId && form.isStockTracked" data-tour="product-stock-initial">Stock initial ({{ productUnitLabels[form.unitCode] }})<input v-model.number="form.stockQuantity" type="number" min="0" step="0.001" /></label>
        <label v-if="canSetInitialCost" data-tour="product-average-cost">
          Coût moyen par {{ productUnitLabels[form.unitCode] }} (Ar)
          <input v-model.number="form.averageCost" type="number" min="0" step="0.01" :required="Number(form.stockQuantity) > 0" />
          <small class="form-hint">Il s’agit du coût d’achat d’une seule {{ productUnitLabels[form.unitCode] }}, pas du montant total du stock.</small>
        </label>
        <label data-tour="product-stock-minimum">Seuil d’alerte ({{ productUnitLabels[form.unitCode] }})<input v-model.number="form.minimumStock" type="number" min="0" step="0.001" /></label>
        <label data-tour="product-stock-maximum">Stock maximum souhaité ({{ productUnitLabels[form.unitCode] }})<input v-model.number="form.maximumStock" type="number" min="0" step="0.001" placeholder="Non défini" /></label>
        <label class="form-wide package-toggle" data-tour="product-package-toggle" :class="{ 'is-enabled': form.packageEnabled }">
          <input
            v-model="form.packageEnabled"
            class="package-toggle-input"
            type="checkbox"
            role="switch"
            :aria-checked="form.packageEnabled"
          />
          <span class="package-switch-track" aria-hidden="true"><span class="package-switch-thumb" /></span>
          <span class="package-toggle-copy">
            <strong>Créer un conditionnement / une offre en gros</strong>
            <small>Proposez aussi ce produit en pack, boîte ou lot, avec son propre prix.</small>
          </span>
          <span class="package-toggle-state">{{ form.packageEnabled ? 'Activé' : 'Désactivé' }}</span>
        </label>
        <div v-if="form.packageEnabled" class="form-wide package-fields" data-tour="product-package-fields">
          <div class="package-fields-heading">
            <PackageOpen :size="18" />
            <div><h3>Offre en gros</h3><p>Le stock reste suivi dans l’unité de base, quel que soit le conditionnement vendu.</p></div>
          </div>
          <div class="package-fields-grid">
            <label>Nom du conditionnement<input v-model.trim="form.packageName" maxlength="40" placeholder="Ex. Pack, boîte, lot" required /></label>
            <label>
              Quantité par {{ form.packageName || 'conditionnement' }} ({{ productUnitLabels[form.unitCode] }})
              <input v-model.number="form.packageQuantity" type="number" min="0.001" step="0.001" required />
            </label>
            <label class="package-price-field">
              Prix de vente du {{ form.packageName || 'conditionnement' }} (Ar)
              <input v-model.number="form.packagePrice" type="number" min="0.01" step="0.01" required @input="packagePriceManuallyEdited = true" />
              <small class="form-hint">Calculé initialement à partir du prix unitaire et de la quantité; vous pouvez le modifier.</small>
            </label>
          </div>
        </div>
        <div class="form-wide product-image-editor" data-tour="product-image-editor">
          <div class="product-image-preview">
            <img v-if="form.imageDataUrl" :src="form.imageDataUrl" alt="Aperçu de l’image du produit" />
            <PackageOpen v-else :size="26" />
          </div>
          <div class="product-image-controls">
            <strong>Image du produit</strong>
            <small>PNG, JPEG ou WebP, 1 Mo maximum.</small>
            <label class="logo-file-label">
              Choisir une image
              <input
                ref="productImageInput"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                @change="handleProductImageSelection"
              />
            </label>
            <button
              v-if="form.imageDataUrl"
              class="secondary-button"
              type="button"
              @click="form.imageDataUrl = null"
            >
              Supprimer l’image
            </button>
          </div>
        </div>
        <label class="form-wide" data-tour="product-description">Description<textarea v-model.trim="form.description" maxlength="2000" rows="2" /></label>
        <div class="form-actions">
          <button class="primary-button" data-tour="product-save-button" type="submit" :disabled="saving">{{ saving ? 'Enregistrement…' : editingId ? 'Enregistrer' : 'Créer le produit' }}</button>
          <button class="secondary-button" type="button" @click="resetForm">Annuler</button>
        </div>
      </form>
    </section>

    <section v-if="view === 'operations' && canManage" class="metrics-grid">
      <article class="metric-card"><p>Marge estimée sur le stock disponible</p><strong>{{ formatMoney(estimatedInventoryProfit) }}</strong><span class="metric-note">Calculée avec le coût moyen connu et le prix de vente actuel.</span></article>
    </section>

    <section v-if="view === 'operations'" class="panel data-panel" data-tour-scope="product-stock-panel">
      <div class="panel-heading">
        <div><h2 data-tour="product-stock-overview">Catalogue des produits</h2><p>{{ filteredProducts.length }} produit(s) affiché(s) sur {{ products.length }} chargé(s)</p></div>
        <div class="panel-actions">
          <button class="filter-button" :disabled="loading" @click="loadProducts"><RefreshCw :size="15" /> Actualiser</button>
          <button class="secondary-button" :disabled="exportingProducts || !filteredProducts.length" @click="exportProducts"><Download :size="15" /> {{ exportingProducts ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
      </div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="productSearch" type="search" placeholder="Nom, référence, catégorie…" /></label>
        <label data-tour="product-stock-filter">État du stock<SearchSelect v-model="stockFilter" :options="stockFilterOptions" aria-label="Filtrer par état du stock" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement du catalogue…</div>
      <div v-else-if="filteredProducts.length === 0" class="empty-state">
        <PackageOpen :size="28" />
        <strong>Le catalogue est vide</strong>
        <span>{{ canManage ? 'Ajoutez vos produits pour pouvoir enregistrer les ventes.' : 'Demandez à un responsable d’ajouter les produits.' }}</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix de vente</th><th v-if="canManage">Coût moyen / marge</th><th>Stock</th><th>État du stock</th><th v-if="canManage">Actions</th></tr></thead>
          <tbody>
            <tr v-for="product in filteredProducts" :key="product.id">
              <td>
                <div class="product-identity">
                  <div class="product-image-thumbnail">
                    <img v-if="product.imageDataUrl" :src="product.imageDataUrl" :alt="`Image de ${product.name}`" />
                    <PackageOpen v-else :size="16" />
                  </div>
                  <div><strong>{{ product.name }}</strong><span>{{ product.sku }}</span></div>
                </div>
              </td>
              <td>{{ product.category || '—' }}</td>
              <td><strong>{{ formatMoney(product.unitPrice) }} / {{ productUnitLabels[product.unitCode] }}</strong><span v-if="product.packageName">{{ product.packageName }} ({{ product.packageQuantity }} {{ productUnitLabels[product.unitCode] }}) : {{ formatMoney(product.packagePrice) }}</span></td>
              <td v-if="canManage">
                <span v-if="product.averageCost !== null">Coût {{ formatMoney(product.averageCost) }} / {{ productUnitLabels[product.unitCode] }} · marge {{ formatMoney(productMargin(product)) }} / {{ productUnitLabels[product.unitCode] }}</span>
                <span v-else class="muted-text">Coût initial requis</span>
              </td>
              <td>{{ product.isStockTracked ? `${product.stockQuantity} ${productUnitLabels[product.unitCode]}` : 'Non suivi' }}<span v-if="product.isStockTracked">Min. {{ product.minimumStock }} · Max. {{ product.maximumStock ?? 'Non défini' }}</span></td>
              <td><span class="badge" :data-tour="product.id === filteredProducts[0]?.id ? 'product-stock-status' : undefined" :class="!product.isActive ? 'neutral' : stockStateClass(product)">{{ !product.isActive ? 'Archivé' : stockStateLabel(product) }}</span></td>
              <td v-if="canManage" class="row-actions">
                <button class="table-action" @click="editProduct(product)">Modifier</button>
                <button class="table-action" @click="openAdjustment(product)">Ajuster le stock</button>
                <button class="table-action" :class="{ danger: product.isActive }" @click="archiveProduct(product)">{{ product.isActive ? 'Archiver' : 'Réactiver' }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="view === 'operations' && adjustmentProduct && canManage" class="panel form-panel">
      <h2>Ajuster le stock — {{ adjustmentProduct.name }}</h2>
      <p class="subtitle">Utilisez un nombre positif pour une entrée et négatif pour une sortie/correction.</p>
      <form class="business-form" @submit.prevent="adjustStock">
        <label>Variation de quantité ({{ productUnitLabels[adjustmentProduct.unitCode] }})<input v-model.number="adjustment.quantityChange" type="number" step="0.001" required /></label>
        <label class="form-wide">Motif<input v-model.trim="adjustment.reason" maxlength="1000" required /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Enregistrer</button><button class="secondary-button" type="button" @click="adjustmentProduct = null">Annuler</button></div>
      </form>
    </section>

    <section v-if="view === 'history' && canManage" class="panel data-panel" data-tour="product-movement-history">
      <div class="panel-heading"><div><h2>Historique des mouvements de stock</h2><p>{{ filteredMovements.length }} mouvement(s) affiché(s) sur {{ stockMovements.length }} chargé(s)</p></div><div class="panel-actions"><button class="filter-button" :disabled="loadingMovements" @click="loadMovements"><RefreshCw :size="15" /> Actualiser</button><button class="secondary-button" :disabled="exportingMovements || !filteredMovements.length" @click="exportStockMovements"><Download :size="15" /> {{ exportingMovements ? 'Préparation…' : 'Exporter Excel' }}</button></div></div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="movementSearch" type="search" placeholder="Produit, référence, employé…" /></label>
        <label>Du<input v-model="movementFrom" type="date" /></label>
        <label>Au<input v-model="movementTo" type="date" /></label>
        <label>Type<SearchSelect v-model="movementType" :options="movementTypeOptions" aria-label="Filtrer par type de mouvement" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loadingMovements" class="data-message">Chargement de l’historique…</div>
      <div v-else-if="filteredMovements.length === 0" class="empty-state"><PackageOpen :size="28" /><strong>Aucun mouvement de stock</strong><span>Les ventes, réceptions et corrections apparaîtront ici.</span></div>
      <div v-else class="table-wrap"><table><thead><tr><th>Date</th><th>Produit</th><th>Type</th><th>Variation</th><th>Stock après</th><th>Référence / motif</th><th>Employé</th></tr></thead><tbody>
        <tr v-for="entry in filteredMovements" :key="entry.id"><td>{{ formatDate(entry.createdAt) }}</td><td>{{ entry.product.name }}</td><td>{{ movementLabels[entry.type] }}</td><td>{{ entry.quantityChange > 0 ? '+' : '' }}{{ entry.quantityChange }}</td><td>{{ entry.stockAfter }}</td><td>{{ entry.reference ?? entry.reason ?? '—' }}</td><td>{{ entry.createdBy ? `${entry.createdBy.firstName} ${entry.createdBy.lastName}` : '—' }}</td></tr>
      </tbody></table></div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Download, PackageOpen, Plus, RefreshCw } from 'lucide-vue-next'
import { productUnitLabels, type Product, type ProductCategory, type ProductUnit, type StockMovement } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'

useHead({ title: 'Produits | PrintFlow' })

const auth = useAuth()
const route = useRoute()
const api = useApi()
const { completeCurrentStep } = useGuidedTour()
const { role: workspaceRole } = useWorkspaceRole()
const canManage = computed(() => {
  return ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(
    workspaceRole.value ?? '',
  )
})
const view = computed(() => route.query.view === 'history' ? 'history' : 'operations')
const products = ref<Product[]>([])
const categories = ref<ProductCategory[]>([])
const stockMovements = ref<StockMovement[]>([])
const loading = ref(true)
const loadingCategories = ref(false)
const categoriesLoadFailed = ref(false)
const saving = ref(false)
const loadingMovements = ref(false)
const formOpen = ref(false)
const editingId = ref('')
const errorMessage = ref('')
const notice = ref('')
const productSearch = ref('')
const stockFilter = ref('')
const movementSearch = ref('')
const movementFrom = ref('')
const movementTo = ref('')
const movementType = ref('')
const exportingProducts = ref(false)
const exportingMovements = ref(false)
const adjustmentProduct = ref<Product | null>(null)
const adjustment = reactive({ quantityChange: 0, reason: '' })
const packagePriceManuallyEdited = ref(false)
const productImageInput = ref<HTMLInputElement | null>(null)
let historyAccessHandled = false
const canSetInitialCost = computed(() => {
  const product = products.value.find((item) => item.id === editingId.value)
  return !editingId.value
    ? form.isStockTracked && Number(form.stockQuantity) > 0
    : product?.averageCost === null
})
const estimatedInventoryProfit = computed(() =>
  products.value.reduce((total, product) => {
    if (product.averageCost === null) return total
    return total + (Number(product.unitPrice) - Number(product.averageCost)) * product.stockQuantity
  }, 0),
)
const movementLabels: Record<StockMovement['type'], string> = {
  SALE: 'Vente',
  REFUND: 'Remboursement',
  RECEIPT: 'Réception',
  ADJUSTMENT: 'Ajustement',
}
const stockFilterOptions = [
  { value: '', label: 'Tous' },
  { value: 'alerts', label: 'À réapprovisionner' },
  { value: 'out', label: 'En rupture' },
  { value: 'low', label: 'Stock bas' },
  { value: 'available', label: 'Disponible' },
]
watch(
  () => route.query.stock,
  (stock) => {
    stockFilter.value = typeof stock === 'string' &&
      ['alerts', 'out', 'low', 'available'].includes(stock)
      ? stock
      : ''
  },
  { immediate: true },
)
watch(canManage, (canManageProducts, previouslyAllowed) => {
  if (canManageProducts && !previouslyAllowed) void loadProducts()
})
watch([view, workspaceRole], resolveHistoryAccess)
watch(
  () => route.query.search,
  (search) => {
    productSearch.value = typeof search === 'string' ? search : ''
  },
  { immediate: true },
)
watch(
  [() => route.query.guideProductForm, canManage],
  ([guideProductForm, canManageProduct]) => {
    if (guideProductForm === '1' && canManageProduct) formOpen.value = true
  },
  { immediate: true },
)
const categoryOptions = computed(() => [
  { value: '', label: 'Sans catégorie' },
  ...categories.value.map((category) => ({
    value: category.name,
    label: category.name,
  })),
])
const movementTypeOptions = [
  { value: '', label: 'Tous' },
  ...Object.entries(movementLabels).map(([value, label]) => ({ value, label })),
]
const unitDescriptions: Record<ProductUnit, string> = {
  PCE: 'pièce',
  CL: 'centilitre',
  ML: 'millilitre',
  L: 'litre',
  G: 'gramme',
  KG: 'kilogramme',
  CM: 'centimètre',
  M: 'mètre',
}
const unitOptions = Object.entries(productUnitLabels).map(([value, label]) => ({
  value,
  label: `${label} (${unitDescriptions[value as ProductUnit]})`,
}))
function productMargin(product: Product): number {
  return Number(product.unitPrice) - Number(product.averageCost)
}
function stockState(product: Product): 'out' | 'low' | 'available' | 'not-tracked' {
  if (!product.isStockTracked) return 'not-tracked'
  if (product.stockQuantity <= 0) return 'out'
  return product.stockQuantity <= product.minimumStock ? 'low' : 'available'
}
function stockStateLabel(product: Product): string {
  const state = stockState(product)
  return state === 'out' ? 'Rupture' : state === 'low' ? 'Stock bas' : state === 'not-tracked' ? 'Non suivi' : 'Disponible'
}
function stockStateClass(product: Product): string {
  const state = stockState(product)
  return state === 'out' ? 'critical' : state === 'low' ? 'progress' : state === 'not-tracked' ? 'neutral' : 'paid'
}
const form = reactive({
  sku: '',
  name: '',
  category: '',
  unitCode: 'PCE' as ProductUnit,
  description: '',
  unitPrice: 0,
  isStockTracked: true,
  stockQuantity: 0,
  averageCost: undefined as number | undefined,
  minimumStock: 0,
  maximumStock: null as number | null,
  packageEnabled: false,
  packageName: 'Pack',
  packageQuantity: 1,
  packagePrice: 0,
  imageDataUrl: null as string | null,
})
watch(
  () => [form.unitPrice, form.packageQuantity, form.packageEnabled],
  () => {
    if (
      form.packageEnabled &&
      !packagePriceManuallyEdited.value &&
      Number(form.unitPrice) > 0 &&
      Number(form.packageQuantity) > 0
    ) {
      form.packagePrice = Math.round(
        Number(form.unitPrice) * Number(form.packageQuantity) * 100,
      ) / 100
    }
  },
)
const filteredProducts = computed(() => {
  const term = productSearch.value.toLocaleLowerCase()
  return products.value.filter((product) => {
    const matchesText = !term || [product.sku, product.name, product.category ?? '']
      .some((value) => value.toLocaleLowerCase().includes(term))
    const state = stockState(product)
    return matchesText
      && (
        !stockFilter.value ||
        (product.isActive &&
          (stockFilter.value === 'alerts' ? state !== 'available' : state === stockFilter.value))
      )
  })
})
const filteredMovements = computed(() => {
  const term = movementSearch.value.toLocaleLowerCase()
  return stockMovements.value.filter((entry) => {
    const day = entry.createdAt.slice(0, 10)
    const matchesText = !term || [
      entry.product.name,
      entry.reference ?? '',
      entry.reason ?? '',
      entry.createdBy ? `${entry.createdBy.firstName} ${entry.createdBy.lastName}` : '',
    ].some((value) => value.toLocaleLowerCase().includes(term))
    return matchesText
      && (!movementFrom.value || day >= movementFrom.value)
      && (!movementTo.value || day <= movementTo.value)
      && (!movementType.value || entry.type === movementType.value)
  })
})

async function exportProducts(): Promise<void> {
  exportingProducts.value = true
  try {
    await exportExcelFile('printflow-produits', [{
      name: 'Produits',
      columns: [
        { header: 'Référence', key: 'Référence' },
        { header: 'Produit', key: 'Produit', width: 30 },
        { header: 'Catégorie', key: 'Catégorie' },
        { header: 'Prix de vente', key: 'Prix de vente' },
        ...(canManage.value ? [{ header: 'Coût moyen', key: 'Coût moyen' }] : []),
        { header: 'Stock', key: 'Stock' },
        { header: 'Seuil d’alerte', key: 'Seuil d’alerte' },
        { header: 'Stock maximum', key: 'Stock maximum' },
        { header: 'État', key: 'État' },
      ],
      rows: filteredProducts.value.map((product) => ({
        Référence: product.sku,
        Produit: product.name,
        Catégorie: product.category ?? '',
        'Prix de vente': Number(product.unitPrice),
        ...(canManage.value ? { 'Coût moyen': product.averageCost === null ? '' : Number(product.averageCost) } : {}),
        Stock: product.stockQuantity,
        'Seuil d’alerte': product.minimumStock,
        'Stock maximum': product.maximumStock ?? '',
        État: stockStateLabel(product),
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingProducts.value = false
  }
}

async function exportStockMovements(): Promise<void> {
  if (movementFrom.value && movementTo.value && movementFrom.value > movementTo.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exportingMovements.value = true
  try {
    await exportExcelFile('printflow-mouvements-stock', [{
      name: 'Mouvements',
      columns: [
        { header: 'Date', key: 'Date', width: 22 },
        { header: 'Produit', key: 'Produit', width: 28 },
        { header: 'Type', key: 'Type' },
        { header: 'Variation', key: 'Variation' },
        { header: 'Stock après', key: 'Stock après' },
        { header: 'Employé', key: 'Employé', width: 24 },
        { header: 'Référence / motif', key: 'Référence / motif', width: 34 },
      ],
      rows: filteredMovements.value.map((entry) => ({
        Date: entry.createdAt,
        Produit: entry.product.name,
        Type: movementLabels[entry.type],
        Variation: entry.quantityChange,
        'Stock après': entry.stockAfter,
        Employé: entry.createdBy ? `${entry.createdBy.firstName} ${entry.createdBy.lastName}` : '',
        'Référence / motif': entry.reference ?? entry.reason ?? '',
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingMovements.value = false
  }
}

async function loadProducts(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    products.value = await api.request<Product[]>(
      canManage.value ? '/products?includeInactive=true' : '/products',
    )
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function loadCategories(): Promise<void> {
  loadingCategories.value = true
  categoriesLoadFailed.value = false
  try {
    categories.value = await api.request<ProductCategory[]>('/product-categories')
  } catch (error) {
    categories.value = []
    categoriesLoadFailed.value = true
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingCategories.value = false
  }
}

function resetForm(): void {
  editingId.value = ''
  formOpen.value = false
  Object.assign(form, { sku: '', name: '', category: '', unitCode: 'PCE', description: '', unitPrice: 0, isStockTracked: true, stockQuantity: 0, averageCost: undefined, minimumStock: 0, maximumStock: null, packageEnabled: false, packageName: 'Pack', packageQuantity: 1, packagePrice: 0, imageDataUrl: null })
  packagePriceManuallyEdited.value = false
  if (productImageInput.value) productImageInput.value.value = ''
  adjustmentProduct.value = null
}

function toggleForm(): void {
  if (formOpen.value) resetForm()
  else formOpen.value = true
}

function resolveHistoryAccess(): void {
  if (view.value !== 'history' || workspaceRole.value === null) return
  if (!canManage.value) {
    void navigateTo('/produits?view=operations')
    return
  }
  if (historyAccessHandled) return
  historyAccessHandled = true
  void loadMovements()
}

function editProduct(product: Product): void {
  editingId.value = product.id
  formOpen.value = true
  Object.assign(form, {
    sku: product.sku,
    name: product.name,
    category: product.category ?? '',
    unitCode: product.unitCode,
    description: product.description ?? '',
    unitPrice: Number(product.unitPrice),
    isStockTracked: product.isStockTracked,
    stockQuantity: product.stockQuantity,
    averageCost: product.averageCost === null ? undefined : Number(product.averageCost),
    minimumStock: product.minimumStock,
    maximumStock: product.maximumStock,
    packageEnabled: Boolean(product.packageName),
    packageName: product.packageName ?? 'Pack',
    packageQuantity: product.packageQuantity ?? 1,
    packagePrice: Number(product.packagePrice ?? 0),
    imageDataUrl: product.imageDataUrl,
  })
  packagePriceManuallyEdited.value = Boolean(product.packageName)
}

function handleStockTrackingChange(): void {
  if (!form.isStockTracked) {
    form.stockQuantity = 0
    form.averageCost = undefined
  }
}

async function handleProductImageSelection(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    errorMessage.value = 'Choisissez une image PNG, JPEG ou WebP.'
    input.value = ''
    return
  }
  if (file.size > 1024 * 1024) {
    errorMessage.value = 'L’image du produit ne doit pas dépasser 1 Mo.'
    input.value = ''
    return
  }

  errorMessage.value = ''
  try {
    form.imageDataUrl = await readImageAsDataUrl(file)
    completeCurrentStep(undefined, 'product-image-editor')
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : getApiErrorMessage(error)
  } finally {
    input.value = ''
  }
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Impossible de lire le fichier image.'))
    }
    reader.onerror = () => reject(reader.error ?? new Error('Impossible de lire le fichier image.'))
    reader.readAsDataURL(file)
  })
}

async function saveProduct(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  const { packageEnabled, ...productForm } = form
  const body = {
    ...productForm,
    packageName: form.packageEnabled ? form.packageName : null,
    packageQuantity: form.packageEnabled ? form.packageQuantity : null,
    packagePrice: form.packageEnabled ? form.packagePrice : null,
    averageCost: canSetInitialCost.value ? form.averageCost : undefined,
    category: form.category || null,
    description: form.description || null,
  }
  try {
    if (editingId.value) {
      const { stockQuantity: _stockQuantity, ...update } = body
      await api.request(`/products/${editingId.value}`, { method: 'PATCH', body: update })
      notice.value = 'Le produit a été mis à jour.'
    } else {
      await api.request('/products', { method: 'POST', body })
      notice.value = 'Le produit a été ajouté au catalogue.'
      completeCurrentStep('product-saved')
    }
    resetForm()
    await loadProducts()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

function openAdjustment(product: Product): void {
  adjustmentProduct.value = product
  Object.assign(adjustment, { quantityChange: 0, reason: '' })
}

async function adjustStock(): Promise<void> {
  if (!adjustmentProduct.value || adjustment.quantityChange === 0) return
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/products/${adjustmentProduct.value.id}/stock-adjustments`, {
      method: 'POST',
      body: adjustment,
    })
    notice.value = 'Le stock a été ajusté et le mouvement enregistré.'
    adjustmentProduct.value = null
    await Promise.all([loadProducts(), loadMovements()])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function loadMovements(): Promise<void> {
  if (!canManage.value) return
  loadingMovements.value = true
  try {
    stockMovements.value = await api.request<StockMovement[]>('/products/stock-movements')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingMovements.value = false
  }
}

async function archiveProduct(product: Product): Promise<void> {
  const isActive = !product.isActive
  if (!isActive && !window.confirm(`Archiver ${product.name} ? Il ne sera plus proposé à la vente ni à l’achat.`)) {
    return
  }
  errorMessage.value = ''
  try {
    await api.request(`/products/${product.id}`, {
      method: 'PATCH',
      body: { isActive },
    })
    notice.value = isActive
      ? `${product.name} a été réactivé.`
      : `${product.name} a été archivé.`
    await loadProducts()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}

onMounted(() => {
  void loadProducts()
  if (view.value === 'operations') void loadCategories()
  resolveHistoryAccess()
})
</script>
