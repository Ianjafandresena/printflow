<template>
  <div>
    <PageHeading :title="view === 'history' ? 'Historique des ventes' : 'Opérations de vente'" subtitle="Enregistrez les ventes et consultez les opérations enregistrées">
      <template #actions>
        <button v-if="view === 'operations'" class="primary-button" @click="showForm = !showForm">
          <Plus :size="17" /> {{ showForm ? 'Fermer' : 'Nouvelle vente' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="view === 'operations' && showForm" class="panel form-panel">
      <div class="panel-heading">
        <div><h2>Enregistrer une vente</h2><p>Le stock sera mis à jour à la validation.</p></div>
      </div>
      <form class="business-form" @submit.prevent="createSale">
        <label class="form-wide">Client (facultatif)<input v-model.trim="customerName" maxlength="160" placeholder="Nom du client" /></label>
        <div class="form-wide sale-lines">
          <template v-if="availableProducts.length">
            <div v-for="(line, index) in lines" :key="index" class="sale-line">
              <label>Produit
                <SearchSelect
                  v-model="line.productId"
                  :options="productOptions"
                  aria-label="Choisir un produit pour la vente"
                  placeholder="Choisir un produit"
                  search-placeholder="Rechercher un produit…"
                  empty-message="Aucun produit trouvé."
                  @update:model-value="line.quantity = 1; line.unitType = 'BASE'"
                />
              </label>
              <label v-if="selectedProduct(line.productId)?.packageName">Conditionnement
                <SearchSelect
                  v-model="line.unitType"
                  :options="saleUnitOptions(selectedProduct(line.productId)!)"
                  aria-label="Conditionnement de vente"
                  :searchable="false"
                  @update:model-value="line.quantity = 1"
                />
              </label>
              <label>Quantité<input v-model.number="line.quantity" type="number" min="0.001" :step="line.unitType === 'PACK' ? 1 : 0.001" required /></label>
              <button v-if="lines.length > 1" class="icon-button remove-line" type="button" aria-label="Retirer la ligne" @click="lines.splice(index, 1)"><X :size="17" /></button>
            </div>
            <button class="text-button add-line" type="button" @click="lines.push({ productId: '', quantity: 1, unitType: 'BASE' })"><Plus :size="15" /> Ajouter un article</button>
          </template>
          <p v-else class="empty-select" role="status">{{ loading ? 'Chargement des produits…' : productsLoadFailed ? 'Impossible de charger les produits.' : 'Aucun produit disponible.' }}</p>
        </div>
        <label>Mode de paiement<SearchSelect v-model="paymentMethod" :options="paymentOptions" aria-label="Mode de paiement" :searchable="false" /></label>
        <div class="sale-total"><span>Total estimé</span><strong>{{ formatMoney(estimatedTotal) }}</strong></div>
        <div class="form-actions form-wide">
          <button class="primary-button" type="submit" :disabled="saving || !availableProducts.length">{{ saving ? 'Enregistrement…' : 'Valider la vente' }}</button>
          <button class="secondary-button" type="button" @click="closeForm">Annuler</button>
        </div>
      </form>
    </section>

    <section v-if="view === 'history'" class="panel data-panel">
      <div class="panel-heading">
        <div><h2>Historique des ventes</h2><p>{{ filteredSales.length }} vente(s) affichée(s) sur {{ sales.length }} chargée(s)</p></div>
        <div class="panel-actions">
          <button class="filter-button" :disabled="loading" @click="loadData"><RefreshCw :size="15" /> Actualiser</button>
          <button class="secondary-button" :disabled="exporting || !filteredSales.length" @click="exportSales"><Download :size="15" /> {{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
      </div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="search" type="search" placeholder="Référence, client, produit…" /></label>
        <label>Du<input v-model="from" type="date" /></label>
        <label>Au<input v-model="to" type="date" /></label>
        <label>Paiement<SearchSelect v-model="paymentFilter" :options="paymentFilterOptions" aria-label="Filtrer par paiement" placeholder="Tous" :searchable="false" /></label>
        <label>Statut<SearchSelect v-model="statusFilter" :options="statusOptions" aria-label="Filtrer par statut" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement des ventes…</div>
      <div v-else-if="filteredSales.length === 0" class="empty-state">
        <ShoppingCart :size="28" /><strong>Aucune vente enregistrée</strong><span>Les ventes apparaîtront ici une fois saisies.</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Référence</th><th>Date</th><th>Employé</th><th>Articles</th><th>Paiement</th><th>Total</th><th>Statut</th></tr></thead>
          <tbody>
            <tr v-for="sale in filteredSales" :key="sale.id">
              <td><strong>{{ sale.reference }}</strong><span>{{ sale.customerName || 'Client comptoir' }}</span></td>
              <td>{{ formatDate(sale.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
              <td>{{ sale.employee ? `${sale.employee.firstName} ${sale.employee.lastName}` : 'Vous' }}</td>
              <td>
                <details class="line-details">
                  <summary>{{ sale.items.length }} article(s)</summary>
                  <div v-for="item in sale.items" :key="item.id">{{ item.quantity }} {{ item.unitLabel }} × {{ item.productName }} · {{ formatMoney(item.subtotal) }}</div>
                </details>
              </td>
              <td>{{ paymentLabels[sale.paymentMethod] }}</td>
              <td><strong>{{ formatMoney(sale.total) }}</strong></td>
              <td>
                <span class="badge" :class="sale.status === 'PAID' ? 'paid' : sale.status === 'REFUNDED' ? 'neutral' : 'progress'">{{ sale.status === 'PAID' ? 'Payée' : sale.status === 'REFUNDED' ? 'Remboursée' : 'À payer' }}</span>
                <span v-if="sale.refunds?.length" class="muted-text">{{ sale.refunds[0]?.reason }} · {{ formatDate(sale.refunds[0]?.refundedAt ?? sale.createdAt) }}</span>
              </td>
              <td class="row-actions">
                <button class="table-action" @click="printSaleReceipt(sale)">Reçu</button>
                <button v-if="sale.status === 'PENDING'" class="table-action" @click="paymentSale = sale">Encaisser</button>
                <button v-if="isAdmin && sale.status === 'PAID'" class="table-action danger" @click="refundSale(sale)">Rembourser</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="paymentSale" class="panel form-panel">
      <h2>Encaisser {{ paymentSale.reference }} · {{ formatMoney(paymentSale.total) }}</h2>
      <form class="business-form" @submit.prevent="collectPayment">
        <label>Mode de paiement reçu<SearchSelect v-model="collectMethod" :options="collectPaymentOptions" aria-label="Mode de paiement reçu" :searchable="false" /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Confirmer le paiement</button><button class="secondary-button" type="button" @click="paymentSale = null">Annuler</button></div>
      </form>
    </section>

    <section v-if="receiptSale" class="receipt-panel" aria-label="Reçu de vente">
      <div class="receipt-brand"><ShoppingCart :size="20" /><strong>PrintFlow</strong></div>
      <h2>Reçu de vente</h2><p>N° {{ receiptSale.reference }}</p>
      <div class="receipt-row"><span>Client</span><strong>{{ receiptSale.customerName || 'Client comptoir' }}</strong></div>
      <div class="receipt-row"><span>Date</span><strong>{{ formatDate(receiptSale.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</strong></div>
      <div v-for="item in receiptSale.items" :key="item.id" class="receipt-row"><span>{{ item.quantity }} {{ item.unitLabel }} × {{ item.productName }}</span><strong>{{ formatMoney(item.subtotal) }}</strong></div>
      <div class="receipt-row"><span>Paiement</span><strong>{{ receiptSale.status === 'PENDING' ? 'Crédit · à payer' : paymentLabels[receiptSale.paymentMethod] }}</strong></div>
      <div class="receipt-total"><span>Total</span><strong>{{ formatMoney(receiptSale.total) }}</strong></div>
      <button class="primary-button no-print" @click="printReceipt">Imprimer le reçu</button>
      <button class="secondary-button no-print" @click="receiptSale = null">Fermer</button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Download, Plus, RefreshCw, ShoppingCart, X } from 'lucide-vue-next'
import { productUnitLabels, type Product, type Sale } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'

useHead({ title: 'Ventes | PrintFlow' })

const api = useApi()
const auth = useAuth()
const { role: workspaceRole } = useWorkspaceRole()
const route = useRoute()
const products = ref<Product[]>([])
const sales = ref<Sale[]>([])
const lines = ref<Array<{ productId: string; quantity: number; unitType: 'BASE' | 'PACK' }>>([
  { productId: '', quantity: 1, unitType: 'BASE' },
])
const customerName = ref('')
const paymentMethod = ref<Sale['paymentMethod']>('CASH')
const showForm = ref(true)
const paymentSale = ref<Sale | null>(null)
const receiptSale = ref<Sale | null>(null)
const collectMethod = ref<Exclude<Sale['paymentMethod'], 'CREDIT'>>('CASH')
const idempotencyKey = ref('')
let submissionFingerprint = ''
const loading = ref(true)
const productsLoadFailed = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const notice = ref('')
const search = ref('')
const from = ref('')
const to = ref('')
const paymentFilter = ref('')
const statusFilter = ref('')
const exporting = ref(false)
const view = computed(() => route.query.view === 'history' ? 'history' : 'operations')
const paymentLabels: Record<Sale['paymentMethod'], string> = {
  CASH: 'Espèces',
  MOBILE_MONEY: 'Mobile money',
  BANK_TRANSFER: 'Virement',
  CREDIT: 'Crédit',
}
const paymentOptions = Object.entries(paymentLabels).map(([value, label]) => ({ value, label }))
const paymentFilterOptions = [
  { value: '', label: 'Tous' },
  ...paymentOptions,
]
const collectPaymentOptions = paymentOptions.filter((option) => option.value !== 'CREDIT')
const statusOptions = [
  { value: '', label: 'Tous' },
  { value: 'PAID', label: 'Payée' },
  { value: 'PENDING', label: 'À payer' },
  { value: 'REFUNDED', label: 'Remboursée' },
]
const availableProducts = computed(() =>
  products.value.filter((product) => product.stockQuantity > 0),
)
function selectedProduct(productId: string): Product | undefined {
  return products.value.find((product) => product.id === productId)
}
function saleUnitOptions(product: Product): Array<{ value: 'BASE' | 'PACK'; label: string }> {
  const options: Array<{ value: 'BASE' | 'PACK'; label: string }> = [
    { value: 'BASE', label: `${productUnitLabels[product.unitCode]} · ${formatMoney(product.unitPrice)}` },
  ]
  if (product.packageName && product.packagePrice) {
    options.push({
      value: 'PACK',
      label: `${product.packageName} (${product.packageQuantity} ${productUnitLabels[product.unitCode]}) · ${formatMoney(product.packagePrice)}`,
    })
  }
  return options
}
const productOptions = computed(() => availableProducts.value.map((product) => ({
  value: product.id,
  label: product.name,
  secondary: `${formatMoney(product.unitPrice)} / ${productUnitLabels[product.unitCode]} · stock ${product.stockQuantity}`,
})))
const estimatedTotal = computed(() =>
  lines.value.reduce((total, line) => {
    const product = selectedProduct(line.productId)
    const price = line.unitType === 'PACK' ? product?.packagePrice : product?.unitPrice
    return total + (price ? Number(price) * line.quantity : 0)
  }, 0),
)
const isAdmin = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'ADMIN'].includes(workspaceRole.value ?? ''),
)
const filteredSales = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return sales.value.filter((sale) => {
    const day = sale.createdAt.slice(0, 10)
    const matchesText = !term || [
      sale.reference,
      sale.customerName ?? '',
      ...sale.items.map((item) => item.productName),
    ].some((value) => value.toLocaleLowerCase().includes(term))
    return matchesText
      && (!from.value || day >= from.value)
      && (!to.value || day <= to.value)
      && (!paymentFilter.value || sale.paymentMethod === paymentFilter.value)
      && (!statusFilter.value || sale.status === statusFilter.value)
  })
})

async function exportSales(): Promise<void> {
  if (from.value && to.value && from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exporting.value = true
  try {
    await exportExcelFile('printflow-historique-ventes', [{
      name: 'Ventes',
      columns: [
        { header: 'Référence', key: 'Référence', width: 20 },
        { header: 'Date', key: 'Date', width: 22 },
        { header: 'Employé', key: 'Employé', width: 24 },
        { header: 'Client', key: 'Client', width: 24 },
        { header: 'Articles', key: 'Articles', width: 48 },
        { header: 'Paiement', key: 'Paiement', width: 20 },
        { header: 'Total', key: 'Total' },
        { header: 'Statut', key: 'Statut' },
      ],
      rows: filteredSales.value.map((sale) => ({
        Référence: sale.reference,
        Date: sale.createdAt,
        Employé: sale.employee ? `${sale.employee.firstName} ${sale.employee.lastName}` : 'Vous',
        Client: sale.customerName ?? 'Client comptoir',
        Articles: sale.items.map((item) => `${item.quantity} × ${item.productName}`).join(', '),
        Paiement: paymentLabels[sale.paymentMethod],
        Total: Number(sale.total),
        Statut: sale.status,
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exporting.value = false
  }
}

async function loadData(): Promise<void> {
  loading.value = true
  productsLoadFailed.value = false
  errorMessage.value = ''
  try {
    const [productResult, saleResult] = await Promise.allSettled([
      api.request<Product[]>('/products'),
      api.request<Sale[]>('/sales'),
    ])
    if (productResult.status === 'fulfilled') {
      products.value = productResult.value
    } else {
      products.value = []
      productsLoadFailed.value = true
      errorMessage.value = getApiErrorMessage(productResult.reason)
    }
    if (saleResult.status === 'fulfilled') {
      sales.value = saleResult.value
    } else {
      sales.value = []
      errorMessage.value = getApiErrorMessage(saleResult.reason)
    }
  } finally {
    loading.value = false
  }
}

function closeForm(): void {
  showForm.value = false
  lines.value = [{ productId: '', quantity: 1, unitType: 'BASE' }]
  customerName.value = ''
  paymentMethod.value = 'CASH'
  idempotencyKey.value = ''
  submissionFingerprint = ''
}

async function createSale(): Promise<void> {
  if (lines.value.some((line) =>
    !line.productId ||
    line.quantity < 0.001 ||
    (line.unitType === 'PACK' && !Number.isInteger(line.quantity)),
  )) {
    errorMessage.value = 'Choisissez un produit et une quantité valide pour chaque ligne.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    const payload = {
      items: lines.value,
      paymentMethod: paymentMethod.value,
      customerName: customerName.value || null,
    }
    const fingerprint = JSON.stringify(payload)
    if (!idempotencyKey.value || fingerprint !== submissionFingerprint) {
      idempotencyKey.value = crypto.randomUUID()
      submissionFingerprint = fingerprint
    }
    await api.request('/sales', {
      method: 'POST',
      body: { ...payload, idempotencyKey: idempotencyKey.value },
    })
    notice.value = 'La vente a été enregistrée et le stock a été actualisé.'
    closeForm()
    await loadData()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function collectPayment(): Promise<void> {
  if (!paymentSale.value) return
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/sales/${paymentSale.value.id}/payment`, {
      method: 'PATCH',
      body: { paymentMethod: collectMethod.value },
    })
    notice.value = 'Le paiement de la vente a été enregistré.'
    paymentSale.value = null
    await loadData()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function refundSale(sale: Sale): Promise<void> {
  const reason = window.prompt(`Motif du remboursement intégral de ${sale.reference} :`)?.trim()
  if (!reason) return
  if (!window.confirm(`Confirmer le remboursement intégral de ${formatMoney(sale.total)} ? Les articles seront remis en stock.`)) return
  errorMessage.value = ''
  try {
    await api.request(`/sales/${sale.id}/refund`, { method: 'POST', body: { reason } })
    notice.value = 'Le remboursement complet a été enregistré et les articles remis en stock.'
    await loadData()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}

function printSaleReceipt(sale: Sale): void {
  receiptSale.value = sale
  setTimeout(printReceipt, 50)
}

function printReceipt(): void {
  document.body.classList.add('printing-receipt-mode')
  window.print()
  document.body.classList.remove('printing-receipt-mode')
}

onMounted(loadData)
</script>
