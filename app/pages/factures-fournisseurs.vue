<template>
  <div>
    <PageHeading title="Factures fournisseurs" subtitle="Contrôlez chaque facture par rapport aux quantités acceptées avant validation." />
    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section class="panel form-panel">
      <h2>Enregistrer une facture</h2>
      <form class="business-form" @submit.prevent="createInvoice">
        <label class="form-wide">Commande fournisseur
          <SearchSelect v-model="orderId" :options="orderOptions" aria-label="Commande de la facture" placeholder="Choisir une commande" />
        </label>
        <label>Numéro de facture<input v-model.trim="invoiceNumber" maxlength="100" required /></label>
        <label>Montant total (Ar)<input v-model.number="total" type="number" min="0.01" step="0.01" required /></label>
        <label>Date de facture<input v-model="invoiceDate" type="date" /></label>
        <label>Date d’échéance<input v-model="dueDate" type="date" /></label>
        <label class="form-wide">Observations<textarea v-model.trim="observations" rows="2" maxlength="4000" /></label>
        <div class="form-actions form-wide"><button class="primary-button" type="submit" :disabled="saving || !orderId">Enregistrer à vérifier</button></div>
      </form>
    </section>

    <section class="panel data-panel">
      <div class="panel-heading"><div><h2>Registre des factures</h2><p>Une commande peut comporter plusieurs factures.</p></div><button class="filter-button" :disabled="loading" @click="loadOrders">Actualiser</button></div>
      <div v-if="loading" class="data-message">Chargement…</div>
      <div v-else-if="invoices.length === 0" class="empty-state"><FileText :size="28" /><strong>Aucune facture fournisseur</strong></div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Facture</th><th>Commande / fournisseur</th><th>Montant</th><th>Paiements</th><th>Solde</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="entry in invoices" :key="entry.invoice.id">
              <td><strong>{{ entry.invoice.invoiceNumber }}</strong><span>{{ entry.invoice.invoiceDate ? formatDate(entry.invoice.invoiceDate, { dateStyle: 'short' }) : 'Date non précisée' }}<template v-if="entry.invoice.dueDate"> · Échéance {{ formatDate(entry.invoice.dueDate, { dateStyle: 'short' }) }}</template></span></td>
              <td>{{ entry.order.reference }}<span>{{ entry.order.supplier.name }}</span></td>
              <td><strong>{{ formatMoney(entry.invoice.total) }}</strong></td>
              <td>{{ formatMoney(paidAmount(entry.invoice)) }}</td>
              <td><strong>{{ formatMoney(balance(entry.invoice)) }}</strong></td>
              <td><span class="badge" :class="invoiceStatusClass[entry.invoice.status]">{{ invoiceStatusLabels[entry.invoice.status] }}</span><span>{{ paymentStatus(entry.invoice) }}</span></td>
              <td>
                <button v-if="entry.invoice.status === 'TO_VERIFY' || entry.invoice.status === 'DISPUTED'" class="table-action" :disabled="savingId === entry.invoice.id" @click="updateInvoice(entry.invoice.id, 'VALIDATED')">Valider</button>
                <button v-if="entry.invoice.status === 'TO_VERIFY'" class="table-action danger" :disabled="savingId === entry.invoice.id" @click="updateInvoice(entry.invoice.id, 'DISPUTED')">Contester</button>
                <NuxtLink v-if="entry.invoice.status === 'VALIDATED' && balance(entry.invoice) > 0" class="table-action" to="/paiements-fournisseurs">Enregistrer un paiement</NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { FileText } from 'lucide-vue-next'
import type { PurchaseOrder, SupplierInvoice } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'

useHead({ title: 'Factures fournisseurs | PrintFlow' })

const api = useApi()
const orders = ref<PurchaseOrder[]>([])
const loading = ref(true)
const saving = ref(false)
const savingId = ref('')
const errorMessage = ref('')
const notice = ref('')
const orderId = ref('')
const invoiceNumber = ref('')
const total = ref<number | null>(null)
const invoiceDate = ref('')
const dueDate = ref('')
const observations = ref('')
const orderOptions = computed(() => orders.value
  .filter((order) => !['DRAFT', 'PENDING_VALIDATION', 'CANCELLED'].includes(order.status))
  .map((order) => ({ value: order.id, label: order.reference, secondary: order.supplier.name })))
const invoices = computed(() => orders.value.flatMap((order) =>
  (order.invoices ?? []).map((invoice) => ({ order, invoice })),
).sort((a, b) => b.invoice.createdAt.localeCompare(a.invoice.createdAt)))
const invoiceStatusLabels = {
  TO_VERIFY: 'À vérifier',
  VALIDATED: 'Validée',
  DISPUTED: 'Contestée',
} as const
const invoiceStatusClass = {
  TO_VERIFY: 'progress',
  VALIDATED: 'paid',
  DISPUTED: 'neutral',
} as const

function paidAmount(invoice: SupplierInvoice): number {
  return invoice.payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
}
function balance(invoice: SupplierInvoice): number {
  return Math.max(0, Number(invoice.total) - paidAmount(invoice))
}
function paymentStatus(invoice: SupplierInvoice): string {
  const paid = paidAmount(invoice)
  return paid <= 0 ? 'Non payée' : balance(invoice) <= 0 ? 'Payée' : 'Partiellement payée'
}

async function loadOrders(): Promise<void> {
  loading.value = true
  try {
    orders.value = await api.request<PurchaseOrder[]>('/purchase-orders')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function createInvoice(): Promise<void> {
  if (!orderId.value || !invoiceNumber.value.trim() || !total.value || total.value <= 0) {
    errorMessage.value = 'Renseignez la commande, le numéro et le montant de la facture.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/${orderId.value}/invoices`, {
      method: 'POST',
      body: {
        invoiceNumber: invoiceNumber.value,
        total: total.value,
        invoiceDate: invoiceDate.value || null,
        dueDate: dueDate.value || null,
        observations: observations.value || null,
      },
    })
    notice.value = 'Facture enregistrée au statut « à vérifier ».'
    invoiceNumber.value = ''
    total.value = null
    invoiceDate.value = ''
    dueDate.value = ''
    observations.value = ''
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function updateInvoice(id: string, status: 'VALIDATED' | 'DISPUTED'): Promise<void> {
  savingId.value = id
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/invoices/${id}/status`, {
      method: 'PATCH',
      body: { status },
    })
    notice.value = status === 'VALIDATED' ? 'Facture validée après contrôle.' : 'Facture marquée comme contestée.'
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

onMounted(loadOrders)
</script>
