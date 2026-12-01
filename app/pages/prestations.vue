<template>
  <div>
    <PageHeading :title="view === 'history' ? 'Historique des prestations' : 'Opérations d’impression'" subtitle="Tarifs, commandes et encaissements">
      <template #actions>
        <button v-if="view === 'operations' && isAdmin" class="secondary-button" @click="showRateForm = !showRateForm">
          <Settings2 :size="16" /> {{ showRateForm ? 'Fermer les tarifs' : 'Gérer les tarifs' }}
        </button>
        <button v-if="view === 'operations'" class="primary-button" @click="toggleJobForm">
          <Plus :size="17" /> {{ showForm ? 'Fermer' : 'Nouvelle prestation' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="view === 'operations' && showRateForm && isAdmin" class="panel form-panel">
      <h2>Tarifs d’impression</h2>
      <form class="business-form" @submit.prevent="createRate">
        <label>Type de prestation<input v-model.trim="rateForm.serviceType" maxlength="100" placeholder="Photocopie" required /></label>
        <label>Format papier<input v-model.trim="rateForm.paperFormat" maxlength="40" placeholder="A4" required /></label>
        <label>Mode couleur<SearchSelect v-model="rateForm.colorMode" :options="colorModeOptions" aria-label="Mode couleur" :searchable="false" /></label>
        <label>Prix par page (Ar)<input v-model.number="rateForm.pricePerPage" type="number" min="0.01" step="0.01" required /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Ajouter le tarif</button></div>
      </form>
      <div class="table-wrap">
        <table><thead><tr><th>Prestation</th><th>Format</th><th>Mode</th><th>Prix/page</th><th>État</th><th>Action</th></tr></thead>
          <tbody><tr v-for="rate in allRates" :key="rate.id">
            <td>{{ rate.serviceType }}</td><td>{{ rate.paperFormat }}</td><td>{{ colorLabels[rate.colorMode] }}</td><td>{{ formatMoney(rate.pricePerPage) }}</td>
            <td>{{ rate.isActive ? 'Actif' : 'Archivé' }}</td>
            <td><button class="table-action" :class="{ danger: rate.isActive }" :disabled="savingRateId === rate.id" @click="toggleRate(rate)">{{ rate.isActive ? 'Désactiver' : 'Réactiver' }}</button></td>
          </tr></tbody>
        </table>
      </div>
    </section>

    <section v-if="view === 'operations' && showForm" class="panel form-panel">
      <h2>Enregistrer une prestation</h2>
      <form class="business-form" @submit.prevent="createJob">
        <label>Tarif
          <SearchSelect
            v-if="rates.length"
            v-model="form.rateId"
            :options="rateOptions"
            aria-label="Tarif de la prestation"
            placeholder="Choisir un tarif"
            search-placeholder="Rechercher un tarif…"
            empty-message="Aucun tarif trouvé."
          />
          <span v-else class="empty-select">{{ loadingRates ? 'Chargement des tarifs…' : 'Aucun tarif d’impression disponible.' }}</span>
        </label>
        <label>Titre / type de travail<input v-model.trim="form.title" maxlength="160" placeholder="Ex. Impression de brochures" required /></label>
        <label>Client (facultatif)<input v-model.trim="form.customerName" maxlength="160" /></label>
        <label>Nombre de pages<input v-model.number="form.pageCount" type="number" min="1" step="1" required /></label>
        <label>Nombre de copies<input v-model.number="form.copies" type="number" min="1" step="1" required /></label>
        <label>Date prévue<input v-model="form.dueDate" type="date" /></label>
        <label>Mode de paiement<SearchSelect v-model="form.paymentMethod" :options="paymentOptions" aria-label="Mode de paiement" :searchable="false" /></label>
        <label class="form-wide">Détails<textarea v-model.trim="form.description" maxlength="4000" rows="3" /></label>
        <div class="sale-total form-wide"><span>Prix calculé · {{ form.pageCount }} page(s) × {{ form.copies }} copie(s)</span><strong>{{ formatMoney(estimatedPrice) }}</strong></div>
        <div class="form-actions form-wide">
          <button class="primary-button" type="submit" :disabled="saving || !rates.length">Enregistrer la prestation</button>
          <button class="secondary-button" type="button" @click="closeJobForm">Annuler</button>
        </div>
      </form>
    </section>

    <section v-if="view === 'history'" class="panel data-panel">
      <div class="panel-heading">
        <div><h2>Suivi des prestations</h2><p>{{ filteredJobs.length }} prestation(s) affichée(s) sur {{ jobs.length }} chargée(s)</p></div>
        <div class="panel-actions">
          <button class="filter-button" :disabled="loading" @click="loadJobs"><RefreshCw :size="15" /> Actualiser</button>
          <button class="secondary-button" :disabled="exporting || !filteredJobs.length" @click="exportJobs"><Download :size="15" /> {{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
      </div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="search" type="search" placeholder="Référence, travail, client…" /></label>
        <label>Du<input v-model="from" type="date" /></label>
        <label>Au<input v-model="to" type="date" /></label>
        <label>Statut<SearchSelect v-model="statusFilter" :options="statusFilterOptions" aria-label="Filtrer par statut" placeholder="Tous" :searchable="false" /></label>
        <label>Paiement<SearchSelect v-model="paymentFilter" :options="paymentStatusOptions" aria-label="Filtrer par paiement" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement des prestations…</div>
      <div v-else-if="filteredJobs.length === 0" class="empty-state"><Printer :size="28" /><strong>Aucune prestation enregistrée</strong><span>Les travaux créés par l’équipe apparaîtront ici.</span></div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Référence / travail</th><th>Client</th><th>Employé</th><th>Pages × copies</th><th>Montant</th><th>Paiement</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            <tr v-for="job in filteredJobs" :key="job.id">
              <td><strong>{{ job.reference }}</strong><span>{{ job.title }}</span></td>
              <td>{{ job.customerName || '—' }}</td>
              <td>{{ job.employee ? `${job.employee.firstName} ${job.employee.lastName}` : 'Vous' }}</td>
              <td>{{ job.pageCount }} × {{ job.copies }} <span v-if="job.rate">{{ job.rate.paperFormat }} · {{ colorLabels[job.rate.colorMode] }}</span></td>
              <td><strong>{{ formatMoney(job.price) }}</strong></td>
              <td><span class="badge" :class="job.status === 'REFUNDED' ? 'neutral' : job.paymentStatus === 'PAID' ? 'paid' : 'progress'">{{ job.status === 'REFUNDED' ? 'Remboursée' : job.paymentStatus === 'PAID' ? paymentLabels[job.paymentMethod] : 'À payer' }}</span></td>
              <td>
                <SearchSelect
                  v-if="canUpdate(job) && nextStatuses[job.status].length"
                  class="inline-select"
                  :model-value="job.status"
                  :options="nextStatuses[job.status].map((status) => ({ value: status, label: statusLabels[status] }))"
                  :disabled="savingId === job.id"
                  aria-label="Mettre à jour le statut"
                  :searchable="false"
                  @update:model-value="updateStatus(job.id, $event as PrintingJobStatus)"
                />
                <span v-else class="muted-text">{{ statusLabels[job.status] }}</span>
              </td>
              <td class="row-actions">
                <button class="table-action" @click="printJobReceipt(job)">Reçu</button>
                <button v-if="job.paymentStatus === 'PENDING' && canUpdate(job)" class="table-action" @click="paymentJob = job">Encaisser</button>
                <button v-if="isAdmin && job.paymentStatus === 'PAID' && job.status !== 'REFUNDED'" class="table-action danger" @click="refundJob(job)">Rembourser</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="paymentJob" class="panel form-panel">
      <h2>Encaisser {{ paymentJob.reference }} · {{ formatMoney(paymentJob.price) }}</h2>
      <form class="business-form" @submit.prevent="collectPayment">
        <label>Mode de paiement<SearchSelect v-model="paymentMethod" :options="collectionPaymentOptions" aria-label="Mode de paiement" :searchable="false" /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Confirmer le paiement</button><button class="secondary-button" type="button" @click="paymentJob = null">Annuler</button></div>
      </form>
    </section>

    <section v-if="receiptJob" class="receipt-panel" aria-label="Reçu de prestation">
      <div class="receipt-brand"><Printer :size="20" /><strong>PrintFlow</strong></div>
      <h2>Reçu de prestation</h2><p>N° {{ receiptJob.reference }}</p>
      <div class="receipt-row"><span>Client</span><strong>{{ receiptJob.customerName || 'Client comptoir' }}</strong></div>
      <div class="receipt-row"><span>Prestation</span><strong>{{ receiptJob.title }}</strong></div>
      <div class="receipt-row"><span>Pages × copies</span><strong>{{ receiptJob.pageCount }} × {{ receiptJob.copies }}</strong></div>
      <div class="receipt-row"><span>Date</span><strong>{{ formatDate(receiptJob.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</strong></div>
      <div class="receipt-row"><span>Paiement</span><strong>{{ receiptJob.paymentStatus === 'PENDING' ? 'Crédit · à payer' : paymentLabels[receiptJob.paymentMethod] }}</strong></div>
      <div class="receipt-total"><span>Total</span><strong>{{ formatMoney(receiptJob.price) }}</strong></div>
      <button class="primary-button no-print" @click="printReceipt">Imprimer le reçu</button>
      <button class="secondary-button no-print" @click="receiptJob = null">Fermer</button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Download, Plus, Printer, RefreshCw, Settings2 } from 'lucide-vue-next'
import type { PrintingJob, PrintingJobStatus, PrintingRate } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'

useHead({ title: 'Prestations | PrintFlow' })

const auth = useAuth()
const { role: workspaceRole } = useWorkspaceRole()
const route = useRoute()
const api = useApi()
const jobs = ref<PrintingJob[]>([])
const rates = ref<PrintingRate[]>([])
const allRates = ref<PrintingRate[]>([])
const loading = ref(true)
const loadingRates = ref(true)
const saving = ref(false)
const savingRateId = ref('')
const savingId = ref('')
const showForm = ref(true)
const showRateForm = ref(false)
const errorMessage = ref('')
const notice = ref('')
const search = ref('')
const from = ref('')
const to = ref('')
const statusFilter = ref('')
const paymentFilter = ref('')
const exporting = ref(false)
const view = computed(() => route.query.view === 'history' ? 'history' : 'operations')
const paymentJob = ref<PrintingJob | null>(null)
const paymentMethod = ref<Exclude<PrintingJob['paymentMethod'], 'CREDIT'>>('CASH')
const receiptJob = ref<PrintingJob | null>(null)
const idempotencyKey = ref('')
let submissionFingerprint = ''
const isAdmin = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'ADMIN'].includes(workspaceRole.value ?? ''),
)
const form = reactive({
  title: '',
  description: '',
  customerName: '',
  rateId: '',
  pageCount: 1,
  copies: 1,
  paymentMethod: 'CASH' as PrintingJob['paymentMethod'],
  dueDate: '',
})
const rateForm = reactive({ serviceType: '', paperFormat: '', colorMode: 'BW' as PrintingRate['colorMode'], pricePerPage: 0 })
const colorLabels: Record<PrintingRate['colorMode'], string> = { BW: 'Noir et blanc', COLOR: 'Couleur' }
const paymentLabels: Record<PrintingJob['paymentMethod'], string> = {
  CASH: 'Espèces', MOBILE_MONEY: 'Mobile Money', BANK_TRANSFER: 'Virement', CREDIT: 'Crédit',
}
const paymentOptions = Object.entries(paymentLabels).map(([value, label]) => ({ value, label }))
const collectionPaymentOptions = paymentOptions.filter((option) => option.value !== 'CREDIT')
const colorModeOptions = [
  { value: 'BW', label: 'Noir et blanc' },
  { value: 'COLOR', label: 'Couleur' },
]
const statusLabels: Record<PrintingJobStatus, string> = {
  PENDING: 'En attente', IN_PROGRESS: 'En cours', COMPLETED: 'Terminée', DELIVERED: 'Livrée', CANCELLED: 'Annulée', REFUNDED: 'Remboursée',
}
const statusFilterOptions = [
  { value: '', label: 'Tous' },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
]
const paymentStatusOptions = [
  { value: '', label: 'Tous' },
  { value: 'PAID', label: 'Payée' },
  { value: 'PENDING', label: 'À payer' },
]
const nextStatuses: Record<PrintingJobStatus, PrintingJobStatus[]> = {
  PENDING: ['IN_PROGRESS', 'CANCELLED'], IN_PROGRESS: ['COMPLETED', 'CANCELLED'], COMPLETED: ['DELIVERED'], DELIVERED: [], CANCELLED: [], REFUNDED: [],
}
const estimatedPrice = computed(() => {
  const rate = rates.value.find((item) => item.id === form.rateId)
  return rate ? Number(rate.pricePerPage) * form.pageCount * form.copies : 0
})
const rateOptions = computed(() => rates.value.map((rate) => ({
  value: rate.id,
  label: `${rate.serviceType} · ${rate.paperFormat} · ${colorLabels[rate.colorMode]}`,
  secondary: `${formatMoney(rate.pricePerPage)} / page`,
})))
const filteredJobs = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return jobs.value.filter((job) => {
    const day = job.createdAt.slice(0, 10)
    const matchesText = !term || [job.reference, job.title, job.customerName ?? '']
      .some((value) => value.toLocaleLowerCase().includes(term))
    return matchesText
      && (!from.value || day >= from.value)
      && (!to.value || day <= to.value)
      && (!statusFilter.value || job.status === statusFilter.value)
      && (!paymentFilter.value || job.paymentStatus === paymentFilter.value)
  })
})

async function exportJobs(): Promise<void> {
  if (from.value && to.value && from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exporting.value = true
  try {
    await exportExcelFile('printflow-historique-prestations', [{
      name: 'Prestations',
      columns: [
        { header: 'Référence', key: 'Référence', width: 20 },
        { header: 'Date', key: 'Date', width: 22 },
        { header: 'Travail', key: 'Travail', width: 32 },
        { header: 'Client', key: 'Client', width: 24 },
        { header: 'Employé', key: 'Employé', width: 24 },
        { header: 'Pages', key: 'Pages' },
        { header: 'Copies', key: 'Copies' },
        { header: 'Montant', key: 'Montant' },
        { header: 'Paiement', key: 'Paiement' },
        { header: 'Statut', key: 'Statut' },
      ],
      rows: filteredJobs.value.map((job) => ({
        Référence: job.reference,
        Date: job.createdAt,
        Travail: job.title,
        Client: job.customerName ?? 'Client comptoir',
        Employé: job.employee ? `${job.employee.firstName} ${job.employee.lastName}` : 'Vous',
        Pages: job.pageCount,
        Copies: job.copies,
        Montant: Number(job.price),
        Paiement: job.paymentStatus === 'PENDING' ? 'À payer' : paymentLabels[job.paymentMethod],
        Statut: statusLabels[job.status],
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exporting.value = false
  }
}

function toggleJobForm(): void {
  if (showForm.value) closeJobForm()
  else showForm.value = true
}

function closeJobForm(): void {
  showForm.value = false
  idempotencyKey.value = ''
  submissionFingerprint = ''
}

function canUpdate(job: PrintingJob): boolean {
  return ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(
    workspaceRole.value ?? '',
  ) || job.employeeId === auth.user.value?.id
}

async function loadJobs(): Promise<void> {
  loading.value = true
  try {
    jobs.value = await api.request<PrintingJob[]>('/printing-jobs')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function loadRates(): Promise<void> {
  loadingRates.value = true
  try {
    const activeRates = await api.request<PrintingRate[]>('/printing-rates')
    rates.value = activeRates
    allRates.value = isAdmin.value
      ? await api.request<PrintingRate[]>('/printing-rates?includeInactive=true')
      : activeRates
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loadingRates.value = false
  }
}

async function createJob(): Promise<void> {
  if (!form.rateId) {
    errorMessage.value = 'Choisissez un tarif avant d’enregistrer la prestation.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    const payload = {
      ...form,
      description: form.description || null,
      customerName: form.customerName || null,
      dueDate: form.dueDate || null,
    }
    const fingerprint = JSON.stringify(payload)
    if (!idempotencyKey.value || fingerprint !== submissionFingerprint) {
      idempotencyKey.value = crypto.randomUUID()
      submissionFingerprint = fingerprint
    }
    await api.request('/printing-jobs', {
      method: 'POST',
      body: { ...payload, idempotencyKey: idempotencyKey.value },
    })
    Object.assign(form, { title: '', description: '', customerName: '', rateId: '', pageCount: 1, copies: 1, paymentMethod: 'CASH', dueDate: '' })
    showForm.value = false
    idempotencyKey.value = ''
    submissionFingerprint = ''
    notice.value = 'La prestation a été enregistrée au tarif configuré.'
    await loadJobs()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function createRate(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request('/printing-rates', { method: 'POST', body: rateForm })
    Object.assign(rateForm, { serviceType: '', paperFormat: '', colorMode: 'BW', pricePerPage: 0 })
    notice.value = 'Le tarif a été ajouté.'
    await loadRates()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function toggleRate(rate: PrintingRate): Promise<void> {
  savingRateId.value = rate.id
  errorMessage.value = ''
  try {
    await api.request(`/printing-rates/${rate.id}`, { method: 'PATCH', body: { isActive: !rate.isActive } })
    notice.value = rate.isActive ? 'Le tarif a été désactivé.' : 'Le tarif a été réactivé.'
    await loadRates()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingRateId.value = ''
  }
}

async function collectPayment(): Promise<void> {
  if (!paymentJob.value) return
  saving.value = true
  try {
    await api.request(`/printing-jobs/${paymentJob.value.id}/payment`, { method: 'PATCH', body: { paymentMethod } })
    notice.value = 'Le paiement de la prestation a été encaissé.'
    paymentJob.value = null
    await loadJobs()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function refundJob(job: PrintingJob): Promise<void> {
  const reason = window.prompt(`Motif du remboursement intégral de ${job.reference} :`)?.trim()
  if (!reason) return
  if (!window.confirm(`Confirmer le remboursement intégral de ${formatMoney(job.price)} ?`)) return
  errorMessage.value = ''
  try {
    await api.request(`/printing-jobs/${job.id}/refund`, { method: 'POST', body: { reason } })
    notice.value = 'La prestation a été remboursée intégralement.'
    await loadJobs()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  }
}

async function updateStatus(id: string, status: PrintingJobStatus): Promise<void> {
  savingId.value = id
  errorMessage.value = ''
  try {
    await api.request(`/printing-jobs/${id}/status`, { method: 'PATCH', body: { status } })
    notice.value = 'Le statut de la prestation a été mis à jour.'
    await loadJobs()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

function printJobReceipt(job: PrintingJob): void {
  receiptJob.value = job
  setTimeout(printReceipt, 50)
}

function printReceipt(): void {
  document.body.classList.add('printing-receipt-mode')
  window.print()
  document.body.classList.remove('printing-receipt-mode')
}

onMounted(() => {
  void loadJobs()
  void loadRates()
})
</script>
