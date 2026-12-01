<template>
  <div>
    <PageHeading title="Fournisseurs" subtitle="Contacts et catalogues fournisseurs">
      <template #actions>
        <button v-if="isAdmin" class="primary-button" @click="showForm = !showForm">
          <Plus :size="17" /> {{ showForm ? 'Fermer' : 'Ajouter un fournisseur' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="showForm && isAdmin" class="panel form-panel">
      <h2>Nouveau fournisseur</h2>
      <form class="business-form" @submit.prevent="createSupplier">
        <label>Nom du fournisseur<input v-model.trim="supplierForm.name" maxlength="160" required /></label>
        <label>E-mail<input v-model.trim="supplierForm.email" type="email" maxlength="254" /></label>
        <label>Téléphone<input v-model.trim="supplierForm.phone" maxlength="40" /></label>
        <label>Adresse<input v-model.trim="supplierForm.address" maxlength="2000" /></label>
        <label>Numéro fiscal / statistique<input v-model.trim="supplierForm.fiscalNumber" maxlength="80" /></label>
        <label>Conditions de paiement<input v-model.trim="supplierForm.paymentTerms" maxlength="160" placeholder="Ex. comptant, 30 jours" /></label>
        <label>Délai habituel de livraison (jours)<input v-model.number="supplierForm.usualLeadTimeDays" type="number" min="0" max="3650" step="1" /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Enregistrer le fournisseur</button></div>
      </form>
    </section>

    <div class="supplier-layout">
      <section class="panel data-panel supplier-list-panel">
        <div class="panel-heading">
          <div><h2>Répertoire fournisseurs</h2><p>{{ filteredSuppliers.length }} fournisseur(s) affiché(s) sur {{ suppliers.length }}</p></div>
          <button class="secondary-button" :disabled="exportingSuppliers || !filteredSuppliers.length" @click="exportSuppliers"><Download :size="15" /> {{ exportingSuppliers ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
        <div class="table-filters"><label>Rechercher<input v-model.trim="supplierSearch" type="search" placeholder="Nom, e-mail, téléphone…" /></label></div>
        <div v-if="loadingSuppliers" class="data-message">Chargement…</div>
        <div v-else-if="filteredSuppliers.length === 0" class="data-message">Aucun fournisseur enregistré.</div>
        <button
          v-for="supplier in filteredSuppliers"
          :key="supplier.id"
          class="supplier-option"
          :class="{ selected: selectedSupplier?.id === supplier.id }"
          @click="selectSupplier(supplier)"
        >
          <span class="supplier-avatar"><Building2 :size="18" /></span>
          <span class="supplier-option-text"><strong>{{ supplier.name }} <span class="badge" :class="supplier.isActive ? 'paid' : 'neutral'">{{ supplier.isActive ? 'Actif' : 'Inactif' }}</span></strong><small>{{ supplier.email || supplier.phone || 'Coordonnées non renseignées' }}</small></span>
          <ChevronRight :size="17" />
        </button>
      </section>

      <section class="panel data-panel catalog-panel">
        <div class="panel-heading">
          <div>
            <h2>{{ selectedSupplier?.name || 'Catalogue fournisseur' }}</h2>
            <p>{{ selectedSupplier ? 'Produits, prix et disponibilités' : 'Sélectionnez un fournisseur pour consulter son catalogue' }}</p>
            <p v-if="selectedSupplier">
              <span v-if="selectedSupplier.fiscalNumber">N° fiscal : {{ selectedSupplier.fiscalNumber }} · </span>
              <span v-if="selectedSupplier.paymentTerms">Paiement : {{ selectedSupplier.paymentTerms }} · </span>
              <span v-if="selectedSupplier.usualLeadTimeDays !== null">Délai : {{ selectedSupplier.usualLeadTimeDays }} jour(s)</span>
            </p>
          </div>
          <button v-if="selectedSupplier && isAdmin" class="filter-button" :disabled="saving" @click="toggleSupplierStatus">
            {{ selectedSupplier.isActive ? 'Désactiver' : 'Réactiver' }}
          </button>
          <button v-if="selectedSupplier" class="filter-button" :disabled="loadingCatalog" @click="loadCatalog"><RefreshCw :size="15" /> Actualiser</button>
          <button v-if="selectedSupplier" class="secondary-button" :disabled="exportingCatalog || !filteredCatalog.length" @click="exportCatalog"><Download :size="15" /> {{ exportingCatalog ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
        <div v-if="selectedSupplier" class="table-filters"><label>Rechercher dans le catalogue<input v-model.trim="catalogSearch" type="search" placeholder="Produit, référence…" /></label></div>

        <form v-if="selectedSupplier?.isActive && isAdmin" class="catalog-form" @submit.prevent="addCatalogItem">
          <label>Produit
            <SearchSelect
              v-if="products.length"
              v-model="catalogForm.productId"
              :options="productOptions"
              aria-label="Produit du catalogue fournisseur"
              placeholder="Choisir un produit"
              search-placeholder="Rechercher un produit…"
              empty-message="Aucun produit trouvé."
            />
            <span v-else class="empty-select">
              {{ loadingProducts ? 'Chargement des produits…' : productsLoadFailed ? 'Impossible de charger les produits.' : inactiveProductCount ? `${inactiveProductCount} produit(s) archivé(s), aucun produit actif.` : 'Aucun produit actif dans cette base.' }}
              <NuxtLink v-if="!loadingProducts && !productsLoadFailed" to="/produits">Ouvrir le catalogue</NuxtLink>
            </span>
          </label>
          <label>Prix par {{ productUnitLabel(catalogForm.productId) }} (Ar)<input v-model.number="catalogForm.unitPrice" type="number" min="0.01" step="0.01" placeholder="Facultatif si prix pack" /></label>
          <label>Conditionnement fournisseur<input v-model.trim="catalogForm.packageName" maxlength="40" placeholder="Ex. carton de 12" /></label>
          <label>Quantité par conditionnement ({{ productUnitLabel(catalogForm.productId) }})<input v-model.number="catalogForm.packageQuantity" type="number" min="0.001" step="0.001" /></label>
          <label>Prix du conditionnement (Ar)<input v-model.number="catalogForm.packagePrice" type="number" min="0.01" step="0.01" /></label>
          <label>Disponibilité ({{ productUnitLabel(catalogForm.productId) }})<input v-model.number="catalogForm.availableQuantity" type="number" min="0" step="0.001" placeholder="Vide = non précisée" /></label>
          <label>Quantité minimale d’achat ({{ productUnitLabel(catalogForm.productId) }})<input v-model.number="catalogForm.minimumOrderQuantity" type="number" min="0.001" step="0.001" placeholder="Aucune" /></label>
          <label>État de disponibilité
            <select v-model="catalogForm.availabilityStatus">
              <option value="AVAILABLE">Disponible</option>
              <option value="ON_ORDER">Sur commande</option>
              <option value="OUT_OF_STOCK">En rupture</option>
            </select>
          </label>
          <button class="primary-button" type="submit" :disabled="saving || !products.length"><Plus :size="16" /> Ajouter au catalogue</button>
        </form>

        <div v-if="loadingCatalog" class="data-message">Chargement du catalogue…</div>
        <div v-else-if="catalogLoadFailed" class="data-message">Impossible de charger le catalogue fournisseur.</div>
        <div v-else-if="selectedSupplier && filteredCatalog.length === 0" class="data-message">Aucun produit au catalogue de ce fournisseur.</div>
        <div v-else-if="filteredCatalog.length" class="table-wrap">
          <table>
            <thead><tr><th>Produit</th><th>Référence</th><th>Prix d’achat</th><th>Disponibilité</th><th>Minimum</th><th>Tarif actualisé</th><th>Action</th></tr></thead>
            <tbody>
              <tr v-for="item in filteredCatalog" :key="item.id">
                <td><strong>{{ item.product.name }}</strong></td>
                <td>{{ item.product.sku }}</td>
                <td>
                  <span v-if="item.unitPrice">{{ formatMoney(item.unitPrice) }} / {{ productUnitLabels[item.product.unitCode] }}</span>
                  <span v-if="item.packagePrice">{{ item.packageName }} ({{ item.packageQuantity }} {{ productUnitLabels[item.product.unitCode] }}) · {{ formatMoney(item.packagePrice) }}</span>
                </td>
                <td>
                  {{ availabilityLabels[item.availabilityStatus] }}
                  <span v-if="item.availableQuantity !== null">{{ item.availableQuantity }} {{ productUnitLabels[item.product.unitCode] }}</span>
                  <span v-else>Quantité à confirmer</span>
                </td>
                <td>{{ item.minimumOrderQuantity ?? 'Aucune' }}<span v-if="item.minimumOrderQuantity !== null">{{ productUnitLabels[item.product.unitCode] }}</span></td>
                <td>{{ formatDate(item.updatedAt, { dateStyle: 'short' }) }}</td>
                <td><button v-if="selectedSupplier?.isActive && isAdmin" class="table-action" @click="editCatalogItem(item)">Modifier</button><span v-else class="muted-text">{{ selectedSupplier?.isActive ? 'Lecture seule' : 'Fournisseur inactif' }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Building2, ChevronRight, Download, Plus, RefreshCw } from 'lucide-vue-next'
import { productUnitLabels, type Product, type Supplier, type SupplierAvailabilityStatus, type SupplierCatalogItem } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'

useHead({ title: 'Fournisseurs | PrintFlow' })

const api = useApi()
const route = useRoute()
const { role: workspaceRole } = useWorkspaceRole()
const isAdmin = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'ADMIN'].includes(workspaceRole.value ?? ''),
)
const suppliers = ref<Supplier[]>([])
const products = ref<Product[]>([])
const inactiveProductCount = ref(0)
const catalog = ref<SupplierCatalogItem[]>([])
const selectedSupplier = ref<Supplier | null>(null)
const loadingSuppliers = ref(true)
const loadingProducts = ref(true)
const loadingCatalog = ref(false)
const productsLoadFailed = ref(false)
const catalogLoadFailed = ref(false)
const saving = ref(false)
const showForm = ref(false)
const supplierSearch = ref('')
const catalogSearch = ref('')
const exportingSuppliers = ref(false)
const exportingCatalog = ref(false)
const errorMessage = ref('')
const notice = ref('')
watch(
  () => route.query.search,
  (search) => {
    supplierSearch.value = typeof search === 'string' ? search : ''
  },
  { immediate: true },
)
const supplierForm = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  fiscalNumber: '',
  paymentTerms: '',
  usualLeadTimeDays: null as number | null,
})
const catalogForm = reactive({
  productId: '',
  unitPrice: null as number | null,
  packageName: '',
  packageQuantity: null as number | null,
  packagePrice: null as number | null,
  availableQuantity: null as number | null,
  minimumOrderQuantity: null as number | null,
  availabilityStatus: 'AVAILABLE' as SupplierAvailabilityStatus,
})
const availabilityLabels: Record<SupplierAvailabilityStatus, string> = {
  AVAILABLE: 'Disponible',
  ON_ORDER: 'Sur commande',
  OUT_OF_STOCK: 'En rupture',
}
function productUnitLabel(productId: string): string {
  const product = products.value.find((item) => item.id === productId)
  return product ? productUnitLabels[product.unitCode] : 'unité'
}
const filteredSuppliers = computed(() => {
  const term = supplierSearch.value.toLocaleLowerCase()
  return suppliers.value.filter((supplier) =>
    [supplier.name, supplier.email ?? '', supplier.phone ?? '']
      .some((value) => value.toLocaleLowerCase().includes(term)),
  )
})
const filteredCatalog = computed(() => {
  const term = catalogSearch.value.toLocaleLowerCase()
  return catalog.value.filter((item) =>
    [item.product.name, item.product.sku]
      .some((value) => value.toLocaleLowerCase().includes(term)),
  )
})
const productOptions = computed(() => products.value.map((product) => ({
  value: product.id,
  label: product.name,
  secondary: product.sku,
})))

async function exportSuppliers(): Promise<void> {
  exportingSuppliers.value = true
  try {
    await exportExcelFile('printflow-fournisseurs', [{
      name: 'Fournisseurs',
      columns: [
        { header: 'Nom', key: 'Nom', width: 30 },
        { header: 'E-mail', key: 'E-mail', width: 32 },
        { header: 'Téléphone', key: 'Téléphone', width: 20 },
        { header: 'Adresse', key: 'Adresse', width: 40 },
        { header: 'Créé le', key: 'Créé le', width: 22 },
      ],
      rows: filteredSuppliers.value.map((supplier) => ({
        Nom: supplier.name,
        'E-mail': supplier.email ?? '',
        Téléphone: supplier.phone ?? '',
        Adresse: supplier.address ?? '',
        'Créé le': supplier.createdAt,
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingSuppliers.value = false
  }
}

async function exportCatalog(): Promise<void> {
  if (!selectedSupplier.value) return
  exportingCatalog.value = true
  try {
    await exportExcelFile('printflow-catalogue-fournisseur', [{
      name: 'Catalogue',
      columns: [
        { header: 'Fournisseur', key: 'Fournisseur', width: 28 },
        { header: 'Produit', key: 'Produit', width: 30 },
        { header: 'Référence', key: 'Référence' },
        { header: 'Prix d’achat', key: 'Prix d’achat' },
        { header: 'Disponibilité', key: 'Disponibilité' },
      ],
      rows: filteredCatalog.value.map((item) => ({
        Fournisseur: selectedSupplier.value!.name,
        Produit: item.product.name,
        Référence: item.product.sku,
        'Prix d’achat': item.unitPrice ? Number(item.unitPrice) : '',
        'Conditionnement': item.packageName ?? '',
        'Prix du conditionnement': item.packagePrice ? Number(item.packagePrice) : '',
        Disponibilité: item.availableQuantity === null ? 'À confirmer' : item.availableQuantity,
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingCatalog.value = false
  }
}

async function loadSuppliers(): Promise<void> {
  loadingSuppliers.value = true
  productsLoadFailed.value = false
  loadingProducts.value = true
  errorMessage.value = ''
  try {
    const [supplierResult, productResult] = await Promise.allSettled([
      api.request<Supplier[]>('/suppliers?includeInactive=true'),
      api.request<Product[]>('/products?includeInactive=true'),
    ])
    if (supplierResult.status === 'fulfilled') {
      suppliers.value = supplierResult.value
    } else {
      suppliers.value = []
      errorMessage.value = getApiErrorMessage(supplierResult.reason)
    }
    if (productResult.status === 'fulfilled') {
      products.value = productResult.value.filter((product) => product.isActive)
      inactiveProductCount.value = productResult.value.length - products.value.length
    } else {
      products.value = []
      inactiveProductCount.value = 0
      productsLoadFailed.value = true
      errorMessage.value = getApiErrorMessage(productResult.reason)
    }
  } finally {
    loadingSuppliers.value = false
    loadingProducts.value = false
  }
}

async function selectSupplier(supplier: Supplier): Promise<void> {
  selectedSupplier.value = supplier
  await loadCatalog()
}

async function toggleSupplierStatus(): Promise<void> {
  const supplier = selectedSupplier.value
  if (!supplier) return
  saving.value = true
  errorMessage.value = ''
  try {
    selectedSupplier.value = await api.request<Supplier>(`/suppliers/${supplier.id}`, {
      method: 'PATCH',
      body: { isActive: !supplier.isActive },
    })
    notice.value = selectedSupplier.value.isActive
      ? 'Fournisseur réactivé.'
      : 'Fournisseur désactivé.'
    await loadSuppliers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function loadCatalog(): Promise<void> {
  if (!selectedSupplier.value) return
  loadingCatalog.value = true
  catalogLoadFailed.value = false
  try {
    catalog.value = await api.request<SupplierCatalogItem[]>(
      `/suppliers/${selectedSupplier.value.id}/catalog`,
    )
  } catch (error) {
    catalog.value = []
    catalogLoadFailed.value = true
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingCatalog.value = false
  }
}

async function createSupplier(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request('/suppliers', {
      method: 'POST',
      body: {
        ...supplierForm,
        email: supplierForm.email || null,
        phone: supplierForm.phone || null,
        address: supplierForm.address || null,
        fiscalNumber: supplierForm.fiscalNumber || null,
        paymentTerms: supplierForm.paymentTerms || null,
        usualLeadTimeDays: supplierForm.usualLeadTimeDays,
      },
    })
    Object.assign(supplierForm, {
      name: '',
      email: '',
      phone: '',
      address: '',
      fiscalNumber: '',
      paymentTerms: '',
      usualLeadTimeDays: null,
    })
    notice.value = 'Le fournisseur a été ajouté.'
    showForm.value = false
    await loadSuppliers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function addCatalogItem(): Promise<void> {
  if (!selectedSupplier.value) return
  if (!catalogForm.productId) {
    errorMessage.value = 'Choisissez un produit avant de l’ajouter au catalogue.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/suppliers/${selectedSupplier.value.id}/catalog`, {
      method: 'POST',
      body: {
        productId: catalogForm.productId,
        unitPrice: catalogForm.unitPrice,
        packageName: catalogForm.packageName || null,
        packageQuantity: catalogForm.packageQuantity,
        packagePrice: catalogForm.packagePrice,
        availableQuantity: catalogForm.availableQuantity,
        minimumOrderQuantity: catalogForm.minimumOrderQuantity,
        availabilityStatus: catalogForm.availabilityStatus,
      },
    })
    Object.assign(catalogForm, { productId: '', unitPrice: null, packageName: '', packageQuantity: null, packagePrice: null, availableQuantity: null, minimumOrderQuantity: null, availabilityStatus: 'AVAILABLE' })
    notice.value = 'Le produit a été ajouté au catalogue fournisseur.'
    await loadCatalog()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function editCatalogItem(item: SupplierCatalogItem): Promise<void> {
  const rawPrice = window.prompt('Nouveau prix par unité de base (Ar), vide pour utiliser uniquement le prix du conditionnement :', item.unitPrice ?? '')
  if (rawPrice === null) return
  const unitPrice = rawPrice.trim() ? Number(rawPrice) : null
  if (unitPrice !== null && (!Number.isFinite(unitPrice) || unitPrice <= 0)) {
    errorMessage.value = 'Le prix par unité doit être supérieur à zéro.'
    return
  }
  const rawAvailability = window.prompt(
    'Quantité disponible (laisser vide si inconnue) :',
    item.availableQuantity?.toString() ?? '',
  )
  if (rawAvailability === null) return
  const availableQuantity = rawAvailability.trim() === '' ? null : Number(rawAvailability)
  if (availableQuantity !== null && (!Number.isFinite(availableQuantity) || availableQuantity < 0)) {
    errorMessage.value = 'La disponibilité doit être positive.'
    return
  }
  const rawMinimum = window.prompt(
    `Quantité minimale d’achat en ${productUnitLabels[item.product.unitCode]} (laisser vide pour aucune) :`,
    item.minimumOrderQuantity?.toString() ?? '',
  )
  if (rawMinimum === null) return
  const minimumOrderQuantity = rawMinimum.trim() ? Number(rawMinimum) : null
  if (minimumOrderQuantity !== null && (!Number.isFinite(minimumOrderQuantity) || minimumOrderQuantity <= 0)) {
    errorMessage.value = 'La quantité minimale doit être supérieure à zéro.'
    return
  }
  const statusText = window.prompt(
    'Disponibilité : AVAILABLE (disponible), ON_ORDER (sur commande), OUT_OF_STOCK (en rupture).',
    item.availabilityStatus,
  )
  if (statusText === null) return
  if (!Object.hasOwn(availabilityLabels, statusText as SupplierAvailabilityStatus)) {
    errorMessage.value = 'Choisissez AVAILABLE, ON_ORDER ou OUT_OF_STOCK.'
    return
  }
  const packageName = window.prompt('Nom du conditionnement (laisser vide pour le supprimer) :', item.packageName ?? '')
  if (packageName === null) return
  const packageQuantityText = window.prompt(`Quantité par conditionnement en ${productUnitLabels[item.product.unitCode]} :`, item.packageQuantity?.toString() ?? '')
  if (packageQuantityText === null) return
  const packagePriceText = window.prompt('Prix du conditionnement (laisser vide pour le supprimer) :', item.packagePrice ?? '')
  if (packagePriceText === null) return
  const packageQuantity = packageQuantityText.trim() ? Number(packageQuantityText) : null
  const packagePrice = packagePriceText.trim() ? Number(packagePriceText) : null
  try {
    await api.request(`/suppliers/${item.supplierId}/catalog/${item.id}`, {
      method: 'PATCH',
      body: { unitPrice, packageName: packageName || null, packageQuantity, packagePrice, availableQuantity, minimumOrderQuantity, availabilityStatus: statusText },
    })
    notice.value = 'Le tarif et les conditions fournisseur ont été mis à jour.'
    await loadCatalog()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}

onMounted(loadSuppliers)
</script>
