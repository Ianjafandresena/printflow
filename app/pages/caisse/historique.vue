<template>
  <div>
    <PageHeading title="Historiques de caisse" subtitle="Sessions, mouvements et rapports d’encaissement">
      <template #actions>
        <button class="filter-button" :disabled="loading" @click="loadHistory">
          <RefreshCw :size="15" /> Actualiser
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="lastClosedSession" class="panel close-summary">
      <h2>Dernière clôture</h2>
      <div class="close-summary-values">
        <span>Théorique <strong>{{ formatMoney(lastClosedSession.expectedBalance ?? 0) }}</strong></span>
        <span>Compté <strong>{{ formatMoney(lastClosedSession.countedBalance ?? 0) }}</strong></span>
        <span>Écart <strong :class="Number(lastClosedSession.difference) === 0 ? 'cash-in' : 'cash-out'">{{ formatMoney(lastClosedSession.difference ?? 0) }}</strong></span>
      </div>
    </section>

    <section v-if="isAdmin" class="panel form-panel">
      <div class="panel-heading">
        <div><h2>Rapport des encaissements</h2><p>Ventes, prestations et remboursements par mode de paiement</p></div>
      </div>
      <div class="statistics-filter cash-filter">
        <label>Du<input v-model="from" type="date" /></label>
        <label>Au<input v-model="to" type="date" /></label>
        <button class="primary-button" :disabled="loadingReport" @click="loadReport">
          <RefreshCw :size="15" /> Appliquer
        </button>
        <button class="secondary-button" :disabled="exportingReport || !report" @click="exportCashReport">
          <Download :size="15" /> {{ exportingReport ? 'Préparation…' : 'Exporter Excel' }}
        </button>
      </div>
      <div v-if="loadingReport" class="data-message">Chargement du rapport…</div>
      <div v-else-if="report" class="table-wrap">
        <table>
          <thead><tr><th>Mode</th><th>Ventes</th><th>Prestations</th><th>Remboursements</th><th>Net encaissé</th></tr></thead>
          <tbody>
            <tr v-for="row in report.byMethod" :key="row.method">
              <td>{{ paymentLabels[row.method] ?? row.method }}</td>
              <td>{{ formatMoney(row.sales) }}</td>
              <td>{{ formatMoney(row.printing) }}</td>
              <td>{{ formatMoney(row.refunds) }}</td>
              <td><strong>{{ formatMoney(row.net) }}</strong></td>
            </tr>
            <tr><td colspan="4"><strong>Total net encaissé</strong></td><td><strong>{{ formatMoney(report.totalCollected) }}</strong></td></tr>
          </tbody>
        </table>
      </div>
      <div v-else class="data-message">Aucun encaissement pour cette période.</div>
    </section>

    <section class="panel data-panel">
      <div class="panel-heading">
        <div><h2>Historique des ouvertures et clôtures</h2><p>{{ filteredSessions.length }} session(s) affichée(s) sur {{ sessions.length }} chargée(s)</p></div>
        <button class="secondary-button" :disabled="exportingSessions || !filteredSessions.length" @click="exportSessions"><Download :size="15" /> {{ exportingSessions ? 'Préparation…' : 'Exporter Excel' }}</button>
      </div>
      <div class="table-filters">
        <label>Du<input v-model="sessionFrom" type="date" /></label>
        <label>Au<input v-model="sessionTo" type="date" /></label>
        <label>Rechercher un employé<input v-model.trim="sessionSearch" type="search" placeholder="Nom…" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement des sessions…</div>
      <div v-else-if="filteredSessions.length === 0" class="empty-state">
        <Banknote :size="28" /><strong>Aucune session enregistrée</strong>
        <span>Les ouvertures et clôtures apparaîtront ici.</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Ouverture</th><th>Employé</th><th>Fonds initial</th><th>Clôture</th><th>Théorique / compté</th><th>Écart</th></tr></thead>
          <tbody>
            <tr v-for="session in filteredSessions" :key="session.id">
              <td>{{ formatDate(session.openedAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
              <td>{{ session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : '—' }}</td>
              <td>{{ formatMoney(session.openingBalance) }}</td>
              <td>{{ session.closedAt ? formatDate(session.closedAt, { dateStyle: 'short', timeStyle: 'short' }) : 'Ouverte' }}</td>
              <td>{{ session.expectedBalance === null ? '—' : `${formatMoney(session.expectedBalance)} / ${formatMoney(session.countedBalance ?? 0)}` }}</td>
              <td>{{ session.difference === null ? '—' : formatMoney(session.difference) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel data-panel">
      <div class="panel-heading">
        <div><h2>Historique des mouvements</h2><p>{{ filteredMovements.length }} mouvement(s) affiché(s) sur {{ movements.length }} chargé(s)</p></div>
        <button class="secondary-button" :disabled="exportingMovements || !filteredMovements.length" @click="exportMovements"><Download :size="15" /> {{ exportingMovements ? 'Préparation…' : 'Exporter Excel' }}</button>
      </div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="movementSearch" type="search" placeholder="Référence, motif, employé…" /></label>
        <label>Du<input v-model="movementFrom" type="date" /></label>
        <label>Au<input v-model="movementTo" type="date" /></label>
        <label>Type<SearchSelect v-model="movementType" :options="movementTypeOptions" aria-label="Filtrer par type" placeholder="Tous" :searchable="false" /></label>
        <label>Sens<SearchSelect v-model="movementDirection" :options="directionOptions" aria-label="Filtrer par sens" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement des mouvements…</div>
      <div v-else-if="filteredMovements.length === 0" class="empty-state">
        <Banknote :size="28" /><strong>Aucun mouvement de caisse</strong>
        <span>Les paiements en espèces seront listés ici.</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Type</th><th>Référence / motif</th><th>Employé</th><th>Montant</th></tr></thead>
          <tbody>
            <tr v-for="movement in filteredMovements" :key="movement.id">
              <td>{{ formatDate(movement.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
              <td>{{ movementLabels[movement.type] }} · {{ movement.direction === 'IN' ? 'Entrée' : 'Sortie' }}</td>
              <td>{{ movement.reference ?? movement.reason ?? '—' }}</td>
              <td>{{ movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '—' }}</td>
              <td><strong :class="movement.direction === 'OUT' ? 'cash-out' : 'cash-in'">{{ movement.direction === 'IN' ? '+' : '−' }}{{ formatMoney(movement.amount) }}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Banknote, Download, RefreshCw } from 'lucide-vue-next'
import type { CashMovement, CashSession } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'

interface CashReport {
  totalCollected: string
  byMethod: Array<{
    method: string
    sales: string
    printing: string
    refunds: string
    net: string
  }>
}

useHead({ title: 'Historiques de caisse | PrintFlow' })

const api = useApi()
const { role: workspaceRole } = useWorkspaceRole()
const isAdmin = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'ADMIN'].includes(workspaceRole.value ?? ''),
)
const canViewHistory = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(
    workspaceRole.value ?? '',
  ),
)
let historyAccessHandled = false
const sessions = ref<CashSession[]>([])
const movements = ref<CashMovement[]>([])
const report = ref<CashReport | null>(null)
const loading = ref(true)
const loadingReport = ref(false)
const errorMessage = ref('')
const sessionFrom = ref('')
const sessionTo = ref('')
const sessionSearch = ref('')
const movementFrom = ref('')
const movementTo = ref('')
const movementSearch = ref('')
const movementType = ref('')
const movementDirection = ref('')
const exportingReport = ref(false)
const exportingSessions = ref(false)
const exportingMovements = ref(false)
const today = new Date()
const from = ref(new Date(today.getFullYear(), today.getMonth(), 1).toLocaleDateString('sv-SE'))
const to = ref(today.toLocaleDateString('sv-SE'))
const paymentLabels: Record<string, string> = {
  CASH: 'Espèces',
  MOBILE_MONEY: 'Mobile Money',
  BANK_TRANSFER: 'Virement',
  CREDIT: 'Crédit',
}
const movementLabels: Record<CashMovement['type'], string> = {
  SALE: 'Vente',
  PRINTING: 'Prestation',
  REFUND: 'Remboursement',
  SUPPLIER_PAYMENT: 'Paiement fournisseur',
  ADJUSTMENT: 'Ajustement',
}
const movementTypeOptions = [
  { value: '', label: 'Tous' },
  ...Object.entries(movementLabels).map(([value, label]) => ({ value, label })),
]
const directionOptions = [
  { value: '', label: 'Tous' },
  { value: 'IN', label: 'Entrée' },
  { value: 'OUT', label: 'Sortie' },
]
const lastClosedSession = computed(
  () => sessions.value.find((session) => session.closedAt !== null) ?? null,
)
const filteredSessions = computed(() => {
  const term = sessionSearch.value.toLocaleLowerCase()
  return sessions.value.filter((session) => {
    const day = session.openedAt.slice(0, 10)
    const name = session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : ''
    return (!term || name.toLocaleLowerCase().includes(term))
      && (!sessionFrom.value || day >= sessionFrom.value)
      && (!sessionTo.value || day <= sessionTo.value)
  })
})
const filteredMovements = computed(() => {
  const term = movementSearch.value.toLocaleLowerCase()
  return movements.value.filter((movement) => {
    const day = movement.createdAt.slice(0, 10)
    const name = movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : ''
    const text = `${movement.reference ?? ''} ${movement.reason ?? ''} ${name}`.toLocaleLowerCase()
    return (!term || text.includes(term))
      && (!movementFrom.value || day >= movementFrom.value)
      && (!movementTo.value || day <= movementTo.value)
      && (!movementType.value || movement.type === movementType.value)
      && (!movementDirection.value || movement.direction === movementDirection.value)
  })
})

async function exportCashReport(): Promise<void> {
  if (!report.value) return
  exportingReport.value = true
  try {
    await exportExcelFile(`printflow-rapport-caisse-${from.value}-${to.value}`, [{
      name: 'Rapport caisse',
      columns: [
        { header: 'Mode', key: 'Mode', width: 22 },
        { header: 'Ventes', key: 'Ventes' },
        { header: 'Prestations', key: 'Prestations' },
        { header: 'Remboursements', key: 'Remboursements' },
        { header: 'Net encaissé', key: 'Net encaissé' },
      ],
      rows: [
        ...report.value.byMethod.map((row) => ({
          Mode: paymentLabels[row.method] ?? row.method,
          Ventes: Number(row.sales),
          Prestations: Number(row.printing),
          Remboursements: Number(row.refunds),
          'Net encaissé': Number(row.net),
        })),
        { Mode: 'Total net encaissé', Ventes: '', Prestations: '', Remboursements: '', 'Net encaissé': Number(report.value.totalCollected) },
      ],
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingReport.value = false
  }
}

async function exportSessions(): Promise<void> {
  if (sessionFrom.value && sessionTo.value && sessionFrom.value > sessionTo.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exportingSessions.value = true
  try {
    await exportExcelFile('printflow-sessions-caisse', [{
      name: 'Sessions',
      columns: [
        { header: 'Ouverture', key: 'Ouverture', width: 22 },
        { header: 'Employé', key: 'Employé', width: 24 },
        { header: 'Fonds initial', key: 'Fonds initial' },
        { header: 'Clôture', key: 'Clôture', width: 22 },
        { header: 'Solde théorique', key: 'Solde théorique' },
        { header: 'Solde compté', key: 'Solde compté' },
        { header: 'Écart', key: 'Écart' },
      ],
      rows: filteredSessions.value.map((session) => ({
        Ouverture: session.openedAt,
        Employé: session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : '',
        'Fonds initial': Number(session.openingBalance),
        Clôture: session.closedAt ?? '',
        'Solde théorique': session.expectedBalance === null ? '' : Number(session.expectedBalance),
        'Solde compté': session.countedBalance === null ? '' : Number(session.countedBalance),
        Écart: session.difference === null ? '' : Number(session.difference),
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingSessions.value = false
  }
}

async function exportMovements(): Promise<void> {
  if (movementFrom.value && movementTo.value && movementFrom.value > movementTo.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exportingMovements.value = true
  try {
    await exportExcelFile('printflow-mouvements-caisse', [{
      name: 'Mouvements',
      columns: [
        { header: 'Date', key: 'Date', width: 22 },
        { header: 'Type', key: 'Type' },
        { header: 'Sens', key: 'Sens' },
        { header: 'Référence / motif', key: 'Référence / motif', width: 32 },
        { header: 'Employé', key: 'Employé', width: 24 },
        { header: 'Montant', key: 'Montant' },
      ],
      rows: filteredMovements.value.map((movement) => ({
        Date: movement.createdAt,
        Type: movementLabels[movement.type],
        Sens: movement.direction === 'IN' ? 'Entrée' : 'Sortie',
        'Référence / motif': movement.reference ?? movement.reason ?? '',
        Employé: movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : '',
        Montant: Number(movement.amount),
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exportingMovements.value = false
  }
}

async function loadReport(): Promise<void> {
  if (!isAdmin.value) return
  loadingReport.value = true
  try {
    report.value = await api.request<CashReport>(
      `/cash/report?from=${encodeURIComponent(from.value)}&to=${encodeURIComponent(to.value)}`,
    )
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingReport.value = false
  }
}

async function loadHistory(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    const [nextSessions, nextMovements] = await Promise.all([
      api.request<CashSession[]>('/cash/sessions'),
      api.request<CashMovement[]>('/cash/movements'),
    ])
    sessions.value = nextSessions
    movements.value = nextMovements
    if (isAdmin.value) await loadReport()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function resolveHistoryAccess(): Promise<void> {
  if (workspaceRole.value === null) return
  if (!canViewHistory.value) {
    await navigateTo('/caisse')
    return
  }
  if (historyAccessHandled) return
  historyAccessHandled = true
  await loadHistory()
}

watch(workspaceRole, () => { void resolveHistoryAccess() })

onMounted(() => { void resolveHistoryAccess() })
</script>
