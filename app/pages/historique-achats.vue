<template>
  <div>
    <PageHeading title="Historique des achats" subtitle="Commandes, réceptions, factures et règlements conservés pour la traçabilité." />
    <InlineNotice :message="errorMessage" kind="error" />
    <section class="panel data-panel">
      <div class="panel-heading">
        <div><h2>Journal d’approvisionnement</h2><p>{{ entries.length }} opération(s)</p></div>
        <button class="filter-button" :disabled="loading" @click="loadOrders">Actualiser</button>
      </div>
      <div v-if="loading" class="data-message">Chargement…</div>
      <div v-else-if="entries.length === 0" class="empty-state"><History :size="28" /><strong>Aucune opération d’achat enregistrée</strong></div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Opération</th><th>Référence</th><th>Fournisseur</th><th>Détail</th><th>Montant</th><th>Statut</th></tr></thead>
          <tbody>
            <tr v-for="entry in entries" :key="`${entry.kind}-${entry.id}`">
              <td>{{ formatDate(entry.date, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
              <td>{{ entry.kind }}</td>
              <td><strong>{{ entry.reference }}</strong></td>
              <td>{{ entry.supplier }}</td>
              <td>{{ entry.detail }}</td>
              <td>{{ entry.amount === null ? '—' : formatMoney(entry.amount) }}</td>
              <td><span class="badge" :class="entry.className">{{ entry.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { History } from 'lucide-vue-next'
import type { PurchaseOrder } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'

useHead({ title: 'Historique des achats | PrintFlow' })

const api = useApi()
const orders = ref<PurchaseOrder[]>([])
const loading = ref(true)
const errorMessage = ref('')
const orderStatusLabels: Record<string, string> = {
  DRAFT: 'Brouillon',
  PENDING_VALIDATION: 'À valider',
  VALIDATED: 'Validée',
  SENT: 'Envoyée',
  PARTIALLY_RECEIVED: 'Partiellement reçue',
  RECEIVED: 'Réceptionnée',
  CANCELLED: 'Annulée',
  SUBMITTED: 'Envoyée',
  CONFIRMED: 'Confirmée',
}
const entries = computed(() => orders.value.flatMap((order) => {
  const rows = [{
    id: order.id,
    kind: 'Commande',
    date: order.createdAt,
    reference: order.reference,
    supplier: order.supplier.name,
    detail: `${order.items.length} article(s) · ${order.createdBy ? `${order.createdBy.firstName} ${order.createdBy.lastName}` : '—'}`,
    amount: order.total,
    status: orderStatusLabels[order.status] ?? order.status,
    className: ['RECEIVED'].includes(order.status) ? 'paid' : order.status === 'CANCELLED' ? 'neutral' : 'progress',
  }]
  for (const receipt of order.receipts ?? []) {
    rows.push({
      id: receipt.id,
      kind: 'Réception',
      date: receipt.receivedAt,
      reference: receipt.reference,
      supplier: order.supplier.name,
      detail: receipt.items.map((line) => `${line.productName}: ${line.acceptedQuantity} accepté(s), ${line.rejectedQuantity} refusé(s)`).join(' · ') || receipt.observations || '—',
      amount: null,
      status: receipt.status === 'VALIDATED' ? 'Validée' : receipt.status === 'DRAFT' ? 'Brouillon' : 'Annulée',
      className: receipt.status === 'VALIDATED' ? 'paid' : receipt.status === 'DRAFT' ? 'progress' : 'neutral',
    })
  }
  for (const invoice of order.invoices ?? []) {
    rows.push({
      id: invoice.id,
      kind: 'Facture',
      date: invoice.createdAt,
      reference: invoice.invoiceNumber,
      supplier: order.supplier.name,
      detail: `Commande ${order.reference}`,
      amount: invoice.total,
      status: invoice.status === 'VALIDATED' ? 'Validée' : invoice.status === 'DISPUTED' ? 'Contestée' : 'À vérifier',
      className: invoice.status === 'VALIDATED' ? 'paid' : invoice.status === 'DISPUTED' ? 'neutral' : 'progress',
    })
    for (const payment of invoice.payments) {
      rows.push({
        id: payment.id,
        kind: 'Paiement',
        date: payment.paidAt,
        reference: payment.reference || invoice.invoiceNumber,
        supplier: order.supplier.name,
        detail: `${invoice.invoiceNumber} · ${payment.paymentMethod}`,
        amount: payment.amount,
        status: 'Enregistré',
        className: 'paid',
      })
    }
  }
  return rows
}).sort((a, b) => b.date.localeCompare(a.date)))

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

onMounted(loadOrders)
</script>
