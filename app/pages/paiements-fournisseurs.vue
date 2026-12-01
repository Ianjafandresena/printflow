<template>
  <div>
    <PageHeading title="Paiements fournisseurs" subtitle="Enregistrez les règlements partiels ou complets et suivez le solde de chaque facture." />
    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section class="panel form-panel">
      <h2>Enregistrer un règlement</h2>
      <form class="business-form" @submit.prevent="createPayment">
        <label class="form-wide">Facture validée à régler
          <SearchSelect v-model="invoiceId" :options="invoiceOptions" aria-label="Facture à payer" placeholder="Choisir une facture" />
        </label>
        <p v-if="selectedInvoice" class="form-wide empty-select">
          {{ selectedInvoice.order.reference }} · {{ selectedInvoice.order.supplier.name }} ·
          Total {{ formatMoney(selectedInvoice.invoice.total) }} ·
          Déjà payé {{ formatMoney(paidAmount(selectedInvoice.invoice)) }} ·
          Solde {{ formatMoney(balance(selectedInvoice.invoice)) }}
        </p>
        <label>Montant du règlement (Ar)<input v-model.number="amount" type="number" min="0.01" step="0.01" :max="selectedInvoice ? balance(selectedInvoice.invoice) : undefined" required /></label>
        <label>Mode de paiement
          <SearchSelect v-model="paymentMethod" :options="paymentMethods" aria-label="Mode de règlement" :searchable="false" />
        </label>
        <label>Date du paiement<input v-model="paidDate" type="date" required /></label>
        <label>Référence du paiement<input v-model.trim="reference" maxlength="120" /></label>
        <label class="form-wide">Observations<textarea v-model.trim="observations" rows="2" maxlength="4000" /></label>
        <div class="form-actions form-wide"><button class="primary-button" type="submit" :disabled="saving || !invoiceId">Enregistrer le paiement</button></div>
      </form>
    </section>

    <section class="panel data-panel">
      <div class="panel-heading"><div><h2>Suivi des règlements</h2><p>Les paiements validés ne peuvent dépasser le solde restant.</p></div><button class="filter-button" :disabled="loading" @click="loadOrders">Actualiser</button></div>
      <div v-if="loading" class="data-message">Chargement…</div>
      <div v-else-if="invoices.length === 0" class="empty-state"><Banknote :size="28" /><strong>Aucune facture trouvée</strong></div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Facture</th><th>Fournisseur</th><th>Total</th><th>Déjà payé</th><th>Reste à payer</th><th>Historique des paiements</th><th>Statut</th></tr></thead>
          <tbody>
            <tr v-for="entry in invoices" :key="entry.invoice.id">
              <td><strong>{{ entry.invoice.invoiceNumber }}</strong><span>{{ entry.order.reference }}</span></td>
              <td>{{ entry.order.supplier.name }}</td>
              <td>{{ formatMoney(entry.invoice.total) }}</td>
              <td>{{ formatMoney(paidAmount(entry.invoice)) }}</td>
              <td><strong>{{ formatMoney(balance(entry.invoice)) }}</strong></td>
              <td>
                <details v-if="entry.invoice.payments.length" class="line-details">
                  <summary>{{ entry.invoice.payments.length }} versement(s)</summary>
                  <div v-for="payment in entry.invoice.payments" :key="payment.id">
                    {{ formatDate(payment.paidAt, { dateStyle: 'short' }) }} · {{ formatMoney(payment.amount) }} · {{ paymentMethodLabels[payment.paymentMethod] || payment.paymentMethod }}{{ payment.reference ? ` · ${payment.reference}` : '' }}
                  </div>
                </details>
                <span v-else class="muted-text">Aucun règlement</span>
              </td>
              <td><span class="badge" :class="entry.invoice.status === 'VALIDATED' ? balance(entry.invoice) ? 'progress' : 'paid' : 'neutral'">{{ entry.invoice.status === 'VALIDATED' ? balance(entry.invoice) ? 'Partiellement payée' : 'Payée' : 'Facture non validée' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Banknote } from 'lucide-vue-next'
import type { PurchaseOrder, SupplierInvoice } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'

useHead({ title: 'Paiements fournisseurs | PrintFlow' })

const api = useApi()
const orders = ref<PurchaseOrder[]>([])
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const notice = ref('')
const invoiceId = ref('')
const amount = ref<number | null>(null)
const paymentMethod = ref('CASH')
const paidDate = ref(new Date().toISOString().slice(0, 10))
const reference = ref('')
const observations = ref('')
const paymentMethods = [
  { value: 'CASH', label: 'Espèces' },
  { value: 'MOBILE_MONEY', label: 'Mobile money' },
  { value: 'BANK_TRANSFER', label: 'Virement bancaire' },
  { value: 'CHECK', label: 'Chèque' },
  { value: 'OTHER', label: 'Autre' },
]
const paymentMethodLabels = Object.fromEntries(paymentMethods.map((method) => [method.value, method.label]))
const invoices = computed(() => orders.value.flatMap((order) =>
  (order.invoices ?? []).map((invoice) => ({ order, invoice })),
))
const invoiceOptions = computed(() => invoices.value
  .filter(({ invoice }) => invoice.status === 'VALIDATED' && balance(invoice) > 0)
  .map(({ order, invoice }) => ({
    value: invoice.id,
    label: invoice.invoiceNumber,
    secondary: `${order.supplier.name} · Solde ${formatMoney(balance(invoice))}`,
  })))
const selectedInvoice = computed(() => invoices.value.find((entry) => entry.invoice.id === invoiceId.value) ?? null)

function paidAmount(invoice: SupplierInvoice): number {
  return invoice.payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
}
function balance(invoice: SupplierInvoice): number {
  return Math.max(0, Number(invoice.total) - paidAmount(invoice))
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

async function createPayment(): Promise<void> {
  if (!selectedInvoice.value || !amount.value || amount.value <= 0 || amount.value > balance(selectedInvoice.value.invoice)) {
    errorMessage.value = 'Le montant doit être positif et inférieur ou égal au solde restant.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/invoices/${invoiceId.value}/payments`, {
      method: 'POST',
      body: {
        amount: amount.value,
        paymentMethod: paymentMethod.value,
        paidAt: `${paidDate.value}T12:00:00.000Z`,
        reference: reference.value || null,
        observations: observations.value || null,
      },
    })
    notice.value = 'Paiement fournisseur enregistré.'
    amount.value = null
    reference.value = ''
    observations.value = ''
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

onMounted(loadOrders)
</script>
