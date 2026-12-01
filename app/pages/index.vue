<template>
  <div>
    <PageHeading
      title="Tableau de bord"
      :subtitle="isCompanyWorkspace ? `Activité de ${companyContext.current.value?.company.name ?? 'votre entreprise'}` : 'Suivez les performances et l’activité de l’entreprise.'"
    >
      <template #actions>
        <button v-if="!isCompanyWorkspace" class="secondary-button" :disabled="exporting" @click="exportDashboard">
          <Download :size="16" /> {{ exporting ? 'Préparation…' : 'Exporter le tableau de bord' }}
        </button>
        <NuxtLink class="primary-button link-button" to="/ventes"><Plus :size="17" /> Nouvelle vente</NuxtLink>
      </template>
    </PageHeading>

    <InlineNotice :message="errorMessage" kind="error" />
    <section class="panel statistics-filter">
      <div class="period-presets">
        <button class="filter-button" @click="setPeriod('day')">Jour</button>
        <button class="filter-button" @click="setPeriod('week')">Semaine</button>
        <button class="filter-button" @click="setPeriod('month')">Mois</button>
      </div>
      <label>Du<input v-model="from" type="date" /></label>
      <label>Au<input v-model="to" type="date" /></label>
      <label v-if="canViewTeam">Employé
        <SearchSelect
          v-model="employeeId"
          :options="employeeOptions"
          aria-label="Filtrer par employé"
          placeholder="Tous les employés"
          search-placeholder="Rechercher un employé…"
          empty-message="Aucun employé trouvé."
        />
      </label>
      <label v-if="!isCompanyWorkspace">Type d’opération
        <SearchSelect
          v-model="operationType"
          :options="operationOptions"
          aria-label="Filtrer par type d’opération"
          placeholder="Toutes"
          :searchable="false"
        />
      </label>
      <button class="primary-button" :disabled="loading" @click="loadDashboard">
        <RefreshCw :size="16" /> {{ loading ? 'Chargement…' : 'Appliquer' }}
      </button>
    </section>

    <div v-if="loading && !statistics" class="panel data-message dashboard-loading">
      Chargement des données du tableau de bord…
    </div>
    <template v-else-if="statistics && summary">
      <section class="metrics-grid" :class="{ 'employee-dashboard-metrics': !isAdmin }">
        <article v-if="isAdmin" class="metric-card">
          <div class="metric-top"><div class="metric-icon blue"><WalletCards :size="20" /></div></div>
          <p>Chiffre d’affaires total</p>
          <strong>{{ formatMoney(totalRevenue) }}</strong>
          <span class="metric-note">Ventes payées et prestations terminées sur la période</span>
        </article>
        <article class="metric-card">
          <div class="metric-top"><div class="metric-icon violet"><ShoppingCart :size="20" /></div></div>
          <p>Ventes payées</p>
          <strong>{{ statistics.sales.count }}</strong>
          <span class="metric-note">{{ isAdmin ? formatMoney(statistics.sales.revenue ?? 0) : 'Sur la période sélectionnée' }}</span>
        </article>
        <article class="metric-card">
          <div class="metric-top"><div class="metric-icon orange"><Printer :size="20" /></div></div>
          <p>Prestations terminées</p>
          <strong>{{ statistics.printing.count }}</strong>
          <span class="metric-note">{{ isAdmin ? formatMoney(statistics.printing.revenue ?? 0) : 'Sur la période sélectionnée' }}</span>
        </article>
        <article class="metric-card">
          <div class="metric-top"><div class="metric-icon green"><Printer :size="20" /></div></div>
          <p>Prestations en cours</p>
          <strong>{{ statistics.printing.openCount }}</strong>
          <span class="metric-note">Créées sur la période sélectionnée</span>
        </article>
      </section>

      <section class="panel stock-overview-panel" data-tour-scope="dashboard-stock-panel">
        <div class="panel-heading">
          <div><h2 data-tour="dashboard-stock-overview">État du stock</h2><p>Ruptures et alertes à surveiller</p></div>
          <div class="panel-actions">
            <button class="filter-button" :disabled="loadingStock" @click="loadStockOverview">
              <RefreshCw :size="15" /> {{ loadingStock ? 'Actualisation…' : 'Actualiser' }}
            </button>
            <NuxtLink class="text-button" data-tour="dashboard-stock-alerts-link" to="/produits?view=operations&stock=alerts">Voir les alertes</NuxtLink>
          </div>
        </div>
        <div v-if="loadingStock" class="data-message">Chargement de l’état du stock…</div>
        <div v-else-if="stockError" class="stock-overview-error" role="status">{{ stockError }}</div>
        <template v-else>
          <div class="stock-summary-grid">
            <NuxtLink class="stock-summary-card critical" to="/produits?view=operations&stock=out">
              <span>En rupture</span><strong>{{ stockCounts.out }}</strong>
            </NuxtLink>
            <NuxtLink class="stock-summary-card warning" to="/produits?view=operations&stock=alerts">
              <span>À réapprovisionner</span><strong>{{ stockCounts.low + stockCounts.out }}</strong>
            </NuxtLink>
            <NuxtLink class="stock-summary-card healthy" to="/produits?view=operations&stock=available">
              <span>Disponibles</span><strong>{{ stockCounts.available }}</strong>
            </NuxtLink>
          </div>
          <div v-if="stockAlerts.length" class="table-wrap">
            <table>
              <thead><tr><th>Produit</th><th>Stock actuel</th><th>Seuil minimum</th><th>État</th></tr></thead>
              <tbody>
                <tr v-for="product in stockAlerts" :key="product.id">
                  <td><strong>{{ product.name }}</strong><span>{{ product.sku }}</span></td>
                  <td>{{ product.stockQuantity }} {{ productUnitLabels[product.unitCode] }}</td>
                  <td>{{ product.minimumStock }} {{ productUnitLabels[product.unitCode] }}</td>
                  <td><span class="badge" :class="dashboardStockClass(product)">{{ dashboardStockLabel(product) }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="stock-overview-empty">
            <strong>Aucune alerte de stock</strong>
            <span>{{ stockProducts.length ? 'Tous les produits sont au-dessus de leur seuil minimum.' : 'Aucun produit actif n’est enregistré.' }}</span>
          </div>
        </template>
      </section>

      <section class="dashboard-grid">
        <article class="panel chart-panel statistics-chart">
          <div class="panel-heading">
            <div>
              <h2>{{ isAdmin ? 'Chiffre d’affaires par jour' : 'Ventes payées par jour' }}</h2>
              <p>{{ formatDate(statistics.from) }} – {{ formatDate(statistics.to) }}</p>
            </div>
          </div>
          <div v-if="dailyBars.length" class="bar-chart" aria-label="Activité des ventes payées par jour">
            <div v-for="bar in dailyBars" :key="bar.date" class="bar-column">
              <div class="bar-track">
                <div
                  class="bar-fill"
                  :style="{ height: `${bar.height}%` }"
                  :title="`${bar.date} : ${isAdmin ? formatMoney(bar.amount ?? 0) : `${bar.salesCount} vente(s)`}`"
                />
              </div>
              <span>{{ bar.label }}</span>
            </div>
          </div>
          <div v-else class="empty-chart">Aucune vente payée dans la période sélectionnée.</div>
        </article>

        <article class="panel performance-panel statistics-performance">
          <div class="panel-heading">
            <div><h2>Activité par employé</h2><p>{{ statistics.employees.length }} membre(s) actif(s) sur la période</p></div>
          </div>
          <div v-if="statistics.employees.length" class="employee-list">
            <div v-for="employee in statistics.employees" :key="employee.id" class="employee-row">
              <div class="employee-info">
                <div class="employee-avatar blue">{{ initials(employee.name) }}</div>
                <div>
                  <strong>{{ employee.name }}</strong>
                  <span>{{ employee.salesCount }} vente(s)<template v-if="!isCompanyWorkspace"> · {{ employee.printingJobs }} prestation(s)</template></span>
                </div>
              </div>
              <strong v-if="isAdmin">{{ formatMoney(employee.salesRevenue ?? 0) }}</strong>
            </div>
          </div>
          <div v-else class="empty-chart">Aucune activité enregistrée pour la période choisie.</div>
        </article>
      </section>

      <section class="bottom-grid">
        <article class="panel recent-panel">
          <div class="panel-heading">
            <div><h2>Activités récentes</h2><p>{{ isCompanyWorkspace ? 'Dernières ventes et prestations enregistrées dans cette entreprise' : 'Dernières ventes et prestations enregistrées' }}</p></div>
            <NuxtLink class="text-button" to="/ventes">Voir les ventes</NuxtLink>
          </div>
          <div v-if="summary.recentOperations.length" class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Référence</th><th>Type</th><th>Employé</th>
                  <th v-if="isAdmin">Montant</th><th>Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="operation in summary.recentOperations" :key="operation.reference">
                  <td><strong>{{ operation.reference }}</strong><span>{{ formatDate(operation.timestamp, { dateStyle: 'short', timeStyle: 'short' }) }}</span></td>
                  <td><span class="type-icon" :class="operation.type === 'Prestation' ? 'orange' : 'blue'"><Printer v-if="operation.type === 'Prestation'" :size="16" /><ShoppingCart v-else :size="16" /></span>{{ operation.type }}</td>
                  <td>{{ operation.employee }}</td>
                  <td v-if="isAdmin"><strong>{{ formatMoney(operation.amount ?? 0) }}</strong></td>
                  <td><span class="badge" :class="operationStatusClass(operation.status)">{{ operationStatusLabel(operation.status) }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-chart">Aucune activité enregistrée pour le moment.</div>
        </article>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Download, Printer, Plus, RefreshCw, ShoppingCart, WalletCards } from 'lucide-vue-next'
import type {
  BusinessStatistics,
  CashMovement,
  CashSession,
  DashboardSummary,
  Product,
  PrintingJob,
  PurchaseOrder,
  Sale,
  StockMovement,
} from '~/types/domain'
import type { UserAccount } from '~/types/domain'
import type { CompanyRole } from '~/composables/useCompanyContext'
import { productUnitLabels } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'
import type { ExcelSheet } from '~/utils/export-excel'

useHead({ title: 'Tableau de bord | PrintFlow' })

const auth = useAuth()
const companyContext = useCompanyContext()
const api = useApi()
const { role: workspaceRole } = useWorkspaceRole()
const isCompanyWorkspace = computed(() =>
  auth.user.value?.requiresCompanyContext === true
  && companyContext.current.value !== null,
)
const isAdmin = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'ADMIN'].includes(workspaceRole.value ?? ''),
)
const canViewTeam = computed(() =>
  isCompanyWorkspace.value
    ? ['OWNER', 'COMPANY_ADMIN', 'MANAGER'].includes(workspaceRole.value ?? '')
    : workspaceRole.value === 'ADMIN',
)
const statistics = ref<BusinessStatistics | null>(null)
const summary = ref<DashboardSummary | null>(null)
const employees = ref<Array<Pick<UserAccount, 'id' | 'firstName' | 'lastName' | 'email'>>>([])
const stockProducts = ref<Product[]>([])
const loading = ref(false)
const loadingStock = ref(true)
const exporting = ref(false)
const errorMessage = ref('')
const stockError = ref('')
const now = new Date()
const from = ref(new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString('sv-SE'))
const to = ref(now.toLocaleDateString('sv-SE'))
const employeeId = ref('')
const operationType = ref<'' | 'SALE' | 'PRINTING'>('')
const operationOptions = [
  { value: '', label: 'Toutes' },
  { value: 'SALE', label: 'Ventes' },
  { value: 'PRINTING', label: 'Prestations' },
]
const employeeOptions = computed(() => [
  { value: '', label: 'Tous les employés' },
  ...employees.value.map((employee) => ({
    value: employee.id,
    label: `${employee.firstName} ${employee.lastName}`,
    secondary: employee.email,
  })),
])
const totalRevenue = computed(() =>
  Number(statistics.value?.sales.revenue ?? 0) + Number(statistics.value?.printing.revenue ?? 0),
)
const dailyBars = computed(() => {
  const rows = statistics.value?.revenueByDay ?? []
  const visible = rows.slice(-14)
  const maxAmount = Math.max(
    0,
    ...visible.map((row) => isAdmin.value ? Number(row.amount ?? 0) : row.salesCount),
  )
  return visible.map((row) => {
    const value = isAdmin.value ? Number(row.amount ?? 0) : row.salesCount
    return {
      ...row,
      label: row.date.slice(-2),
      height: maxAmount > 0 ? Math.max(4, value / maxAmount * 100) : 0,
    }
  })
})
const stockCounts = computed(() => ({
  out: stockProducts.value.filter((product) => product.stockQuantity <= 0).length,
  low: stockProducts.value.filter((product) =>
    product.stockQuantity > 0 && product.stockQuantity <= product.minimumStock,
  ).length,
  available: stockProducts.value.filter((product) =>
    product.stockQuantity > product.minimumStock,
  ).length,
}))
const stockAlerts = computed(() => stockProducts.value
  .filter((product) => product.stockQuantity <= product.minimumStock)
  .sort((left, right) => left.stockQuantity - right.stockQuantity || left.name.localeCompare(right.name))
  .slice(0, 5))

function dashboardStockLabel(product: Product): string {
  if (product.stockQuantity <= 0) return 'Rupture'
  return product.stockQuantity <= product.minimumStock ? 'Stock bas' : 'Disponible'
}

function dashboardStockClass(product: Product): string {
  if (product.stockQuantity <= 0) return 'critical'
  return product.stockQuantity <= product.minimumStock ? 'progress' : 'paid'
}

async function loadStockOverview(): Promise<void> {
  loadingStock.value = true
  stockError.value = ''
  try {
    stockProducts.value = await api.request<Product[]>('/products')
  } catch (error) {
    stockError.value = getApiErrorMessage(error)
  } finally {
    loadingStock.value = false
  }
}

function initials(name: string): string {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()
}

function operationStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PAID: 'Payée',
    PENDING: 'À payer',
    PENDING_PRINT: 'En attente',
    IN_PROGRESS: 'En cours',
    COMPLETED: 'Terminée',
    DELIVERED: 'Livrée',
    CANCELLED: 'Annulée',
    REFUNDED: 'Remboursée',
  }
  return labels[status] ?? status
}

function operationStatusClass(status: string): string {
  if (status === 'PAID' || status === 'COMPLETED' || status === 'DELIVERED') return 'paid'
  if (status === 'CANCELLED' || status === 'REFUNDED') return 'neutral'
  return 'progress'
}

async function loadDashboard(): Promise<void> {
  if (!from.value || !to.value || from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  loading.value = true
  errorMessage.value = ''
  try {
    const filterParams = new URLSearchParams({ from: from.value, to: to.value })
    if (employeeId.value && canViewTeam.value) filterParams.set('employeeId', employeeId.value)
    if (operationType.value) filterParams.set('type', operationType.value)
    const query = filterParams.toString()
    const [nextStatistics, nextSummary] = await Promise.all([
      api.request<BusinessStatistics>(
        `/dashboard/statistics?${query}`,
      ),
      api.request<DashboardSummary>(`/dashboard/summary?${query}`),
    ])
    statistics.value = nextStatistics
    summary.value = nextSummary
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function exportDashboard(): Promise<void> {
  if (!from.value || !to.value || from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exporting.value = true
  errorMessage.value = ''
  try {
    const requests: Array<Promise<unknown>> = [
      api.request<Sale[]>('/sales'),
      api.request<PrintingJob[]>('/printing-jobs'),
      api.request<Product[]>('/products'),
    ]
    if (isAdmin.value || workspaceRole.value === 'MANAGER') {
      requests.push(
        api.request<StockMovement[]>('/products/stock-movements'),
        api.request<PurchaseOrder[]>('/purchase-orders'),
        api.request<CashSession[]>('/cash/sessions'),
        api.request<CashMovement[]>('/cash/movements'),
      )
    }
    const [sales, jobs, products, ...managementData] = await Promise.all(requests) as [
      Sale[],
      PrintingJob[],
      Product[],
      ...unknown[],
    ]
    const matchesDate = (date: string) => {
      const day = date.slice(0, 10)
      return day >= from.value && day <= to.value
    }
    const matchesEmployee = (id: string) => !employeeId.value || !canViewTeam.value || id === employeeId.value
    const filteredSales = operationType.value === 'PRINTING' ? [] : sales.filter((sale) =>
      matchesDate(sale.createdAt) && matchesEmployee(sale.employeeId),
    )
    const filteredJobs = operationType.value === 'SALE' ? [] : jobs.filter((job) =>
      matchesDate(job.createdAt) && matchesEmployee(job.employeeId),
    )
    const rows: ExcelSheet['rows'] = [
      ...filteredSales.map((sale) => ({
        Date: sale.createdAt,
        Référence: sale.reference,
        Type: 'Vente',
        Employé: sale.employee ? `${sale.employee.firstName} ${sale.employee.lastName}` : '',
        Statut: sale.status,
        Paiement: sale.paymentMethod,
        Détails: sale.items.map((item) => `${item.quantity} × ${item.productName}`).join(', '),
        ...(isAdmin.value ? { Montant: Number(sale.total) } : {}),
      })),
      ...filteredJobs.map((job) => ({
        Date: job.createdAt,
        Référence: job.reference,
        Type: 'Prestation',
        Employé: job.employee ? `${job.employee.firstName} ${job.employee.lastName}` : '',
        Statut: job.status,
        Paiement: job.paymentMethod,
        Détails: `${job.title} · ${job.pageCount} page(s) × ${job.copies} copie(s)`,
        ...(isAdmin.value ? { Montant: Number(job.price) } : {}),
      })),
    ].sort((left, right) => String(right.Date).localeCompare(String(left.Date)))
    const sheets: ExcelSheet[] = [
      {
        name: 'Tableau de bord',
        columns: [
          { header: 'Indicateur', key: 'Indicateur', width: 32 },
          { header: 'Valeur', key: 'Valeur', width: 24 },
        ],
        rows: [
          { Indicateur: 'Période', Valeur: `${from.value} - ${to.value}` },
          { Indicateur: 'Employé', Valeur: employeeId.value ? employees.value.find((employee) => employee.id === employeeId.value)?.firstName + ' ' + employees.value.find((employee) => employee.id === employeeId.value)?.lastName : 'Tous' },
          { Indicateur: 'Type d’opération', Valeur: operationType.value || 'Tous' },
          { Indicateur: 'Ventes', Valeur: statistics.value?.sales.count ?? 0 },
          { Indicateur: 'Prestations terminées', Valeur: statistics.value?.printing.count ?? 0 },
          ...(isAdmin.value ? [{ Indicateur: 'Chiffre d’affaires total', Valeur: totalRevenue.value }] : []),
        ],
      },
      {
        name: 'Opérations',
        columns: [
          { header: 'Date', key: 'Date', width: 22 },
          { header: 'Référence', key: 'Référence', width: 18 },
          { header: 'Type', key: 'Type', width: 16 },
          { header: 'Employé', key: 'Employé', width: 24 },
          { header: 'Statut', key: 'Statut', width: 18 },
          { header: 'Paiement', key: 'Paiement', width: 18 },
          { header: 'Détails', key: 'Détails', width: 48 },
          ...(isAdmin.value ? [{ header: 'Montant', key: 'Montant', width: 18 }] : []),
        ],
        rows,
      },
      {
        name: 'Produits',
        columns: [
          { header: 'Référence', key: 'Référence' },
          { header: 'Produit', key: 'Produit', width: 30 },
          { header: 'Catégorie', key: 'Catégorie' },
          { header: 'Prix de vente', key: 'Prix de vente' },
          { header: 'Stock', key: 'Stock' },
          { header: 'Seuil d’alerte', key: 'Seuil d’alerte' },
        ],
        rows: products.map((product) => ({
          Référence: product.sku,
          Produit: product.name,
          Catégorie: product.category ?? '',
          'Prix de vente': Number(product.unitPrice),
          Stock: product.stockQuantity,
          'Seuil d’alerte': product.minimumStock,
        })),
      },
    ]
    if (managementData.length) {
      const [stockMovements, purchaseOrders, cashSessions, cashMovements] = managementData as [
        StockMovement[],
        PurchaseOrder[],
        CashSession[],
        CashMovement[],
      ]
      sheets.push(
        {
          name: 'Mouvements de stock',
          columns: [
            { header: 'Date', key: 'Date', width: 22 },
            { header: 'Produit', key: 'Produit', width: 28 },
            { header: 'Type', key: 'Type' },
            { header: 'Variation', key: 'Variation' },
            { header: 'Stock après', key: 'Stock après' },
            { header: 'Employé', key: 'Employé', width: 24 },
            { header: 'Motif', key: 'Motif', width: 32 },
          ],
          rows: stockMovements
            .filter((movement) => matchesDate(movement.createdAt) && matchesEmployee(movement.createdById))
            .map((movement) => ({
              Date: movement.createdAt,
              Produit: movement.product.name,
              Type: movement.type,
              Variation: movement.quantityChange,
              'Stock après': movement.stockAfter,
              Employé: movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '',
              Motif: movement.reference ?? movement.reason ?? '',
            })),
        },
        {
          name: 'Approvisionnements',
          columns: [
            { header: 'Date', key: 'Date', width: 22 },
            { header: 'Référence', key: 'Référence', width: 20 },
            { header: 'Fournisseur', key: 'Fournisseur', width: 28 },
            { header: 'Statut', key: 'Statut' },
            { header: 'Articles', key: 'Articles', width: 42 },
            { header: 'Montant', key: 'Montant' },
          ],
          rows: purchaseOrders
            .filter((order) => matchesDate(order.createdAt) && matchesEmployee(order.createdById))
            .map((order) => ({
              Date: order.createdAt,
              Référence: order.reference,
              Fournisseur: order.supplier.name,
              Statut: order.status,
              Articles: order.items.map((item) => `${item.quantity} × ${item.productName}`).join(', '),
              Montant: Number(order.total),
            })),
        },
        {
          name: 'Sessions de caisse',
          columns: [
            { header: 'Ouverture', key: 'Ouverture', width: 22 },
            { header: 'Employé', key: 'Employé', width: 24 },
            { header: 'Fonds initial', key: 'Fonds initial' },
            { header: 'Clôture', key: 'Clôture', width: 22 },
            { header: 'Solde théorique', key: 'Solde théorique' },
            { header: 'Solde compté', key: 'Solde compté' },
            { header: 'Écart', key: 'Écart' },
          ],
          rows: cashSessions
            .filter((session) => matchesDate(session.openedAt) && matchesEmployee(session.openedById))
            .map((session) => ({
              Ouverture: session.openedAt,
              Employé: session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : '',
              'Fonds initial': Number(session.openingBalance),
              Clôture: session.closedAt ?? '',
              'Solde théorique': session.expectedBalance === null ? '' : Number(session.expectedBalance),
              'Solde compté': session.countedBalance === null ? '' : Number(session.countedBalance),
              Écart: session.difference === null ? '' : Number(session.difference),
            })),
        },
        {
          name: 'Mouvements de caisse',
          columns: [
            { header: 'Date', key: 'Date', width: 22 },
            { header: 'Type', key: 'Type' },
            { header: 'Sens', key: 'Sens' },
            { header: 'Référence / motif', key: 'Référence / motif', width: 32 },
            { header: 'Employé', key: 'Employé', width: 24 },
            { header: 'Montant', key: 'Montant' },
          ],
          rows: cashMovements
            .filter((movement) => matchesDate(movement.createdAt) && matchesEmployee(movement.createdById))
            .map((movement) => ({
              Date: movement.createdAt,
              Type: movement.type,
              Sens: movement.direction === 'IN' ? 'Entrée' : 'Sortie',
              'Référence / motif': movement.reference ?? movement.reason ?? '',
              Employé: movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '',
              Montant: Number(movement.amount),
            })),
        },
      )
    }
    await exportExcelFile(`printflow-tableau-de-bord-${from.value}-${to.value}`, sheets)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exporting.value = false
  }
}

function setPeriod(period: 'day' | 'week' | 'month'): void {
  const today = new Date()
  const end = today.toLocaleDateString('sv-SE')
  let start = new Date(today)
  if (period === 'week') {
    const daysSinceMonday = (today.getDay() + 6) % 7
    start.setDate(today.getDate() - daysSinceMonday)
  } else if (period === 'month') {
    start = new Date(today.getFullYear(), today.getMonth(), 1)
  }
  from.value = start.toLocaleDateString('sv-SE')
  to.value = end
  void loadDashboard()
}

let refreshTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  void loadDashboard()
  void loadStockOverview()
  if (canViewTeam.value) {
    const employeeRequest = isCompanyWorkspace.value
      ? api.request<{
          members: Array<{
            userId: string
            firstName: string
            lastName: string
            email: string
            role: CompanyRole
          }>
        }>('/companies/members').then(({ members }) => members
          .filter((member) => member.role !== 'OWNER')
          .map((member) => ({
            id: member.userId,
            firstName: member.firstName,
            lastName: member.lastName,
            email: member.email,
          })))
      : api.request<UserAccount[]>('/users')
    void employeeRequest
      .then((result) => { employees.value = result })
      .catch((error) => { errorMessage.value = getApiErrorMessage(error) })
  }
  refreshTimer = setInterval(() => {
    if (!loading.value) void loadDashboard()
  }, 30000)
})
onBeforeUnmount(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>
