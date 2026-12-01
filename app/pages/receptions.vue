<template>
  <div>
    <PageHeading title="Réceptions" subtitle="Contrôlez chaque livraison séparément; seul le stock accepté et validé est intégré." />
    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section class="panel form-panel" data-tour-scope="receipt-form">
      <h2 data-tour="receipt-entry-form">Enregistrer une livraison</h2>
      <p class="subtitle">La commande ne change pas le stock. Seules les quantités acceptées d’une réception validée y sont ajoutées.</p>
      <form class="business-form" @submit.prevent="createReceipt">
        <label class="form-wide" data-tour="receipt-order-select">Commande envoyée
          <SearchSelect
            v-model="selectedOrderId"
            :options="orderOptions"
            aria-label="Commande à réceptionner"
            placeholder="Choisir une commande"
            :searchable="true"
          />
        </label>
        <template v-if="selectedOrder">
          <label data-tour="receipt-date">Date de réception<input v-model="receivedDate" type="date" required /></label>
          <label data-tour="receipt-delivery-note">Numéro du bon de livraison<input v-model.trim="deliveryNote" maxlength="120" /></label>
          <label class="form-wide" data-tour="receipt-observations">Observations générales<textarea v-model.trim="observations" rows="2" maxlength="4000" /></label>
          <div class="form-wide table-wrap">
            <table>
              <thead><tr><th>Produit</th><th>Commandé</th><th>Déjà accepté</th><th>Accepté aujourd’hui</th><th>Refusé / endommagé</th><th>Observations</th></tr></thead>
              <tbody>
                <tr v-for="(line, index) in receiptLines" :key="line.purchaseOrderItemId">
                  <td><strong>{{ line.productName }}</strong><span>{{ line.unitLabel }}</span></td>
                  <td>{{ line.orderedQuantity }}</td>
                  <td>{{ line.acceptedPreviously }}</td>
                  <td><input v-model.number="line.acceptedQuantity" type="number" min="0" step="0.001" :data-tour="index === 0 ? 'receipt-accepted-quantity' : undefined" /></td>
                  <td><input v-model.number="line.rejectedQuantity" type="number" min="0" step="0.001" :data-tour="index === 0 ? 'receipt-rejected-quantity' : undefined" /></td>
                  <td><input v-model.trim="line.observations" maxlength="2000" /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <label class="form-wide package-toggle" data-tour="receipt-excess-toggle" :class="{ 'is-enabled': excessAuthorized }">
            <input v-model="excessAuthorized" class="package-toggle-input" type="checkbox" role="switch" :aria-checked="excessAuthorized" />
            <span class="package-switch-track" aria-hidden="true"><span class="package-switch-thumb" /></span>
            <span class="package-toggle-copy"><strong>Autoriser explicitement une réception excédentaire</strong><small>À activer seulement après accord du responsable.</small></span>
            <span class="package-toggle-state">{{ excessAuthorized ? 'Autorisé' : 'Bloqué' }}</span>
          </label>
          <div class="form-actions form-wide">
            <button class="primary-button" data-tour="receipt-draft-button" type="submit" :disabled="saving">Enregistrer en brouillon</button>
          </div>
        </template>
      </form>
    </section>

    <section class="panel data-panel" data-tour-scope="receipt-history-panel">
      <div class="panel-heading"><div><h2>Historique des réceptions</h2><p>Une réception validée est comptabilisée une seule fois.</p></div><button class="filter-button" :disabled="loading" @click="loadOrders">Actualiser</button></div>
      <div v-if="loading" class="data-message">Chargement…</div>
      <div v-else-if="receipts.length === 0" class="empty-state"><Truck :size="28" /><strong>Aucune réception enregistrée</strong></div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Réception</th><th>Commande</th><th>Date</th><th>Articles acceptés / refusés</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="entry in receipts" :key="entry.receipt.id">
              <td><strong>{{ entry.receipt.reference }}</strong><span>{{ entry.receipt.deliveryNote || 'Sans bon de livraison' }}</span></td>
              <td>{{ entry.order.reference }} · {{ entry.order.supplier.name }}</td>
              <td>{{ formatDate(entry.receipt.receivedAt, { dateStyle: 'short' }) }}</td>
              <td><div v-for="line in entry.receipt.items" :key="line.id">{{ line.productName }} : {{ line.acceptedQuantity }} accepté(s), {{ line.rejectedQuantity }} refusé(s)</div></td>
              <td><span class="badge" :class="receiptStatusClass[entry.receipt.status]">{{ receiptStatusLabels[entry.receipt.status] }}</span></td>
              <td>
                <button v-if="entry.receipt.status === 'DRAFT'" class="table-action" :data-tour="entry.receipt.id === latestDraftReceiptId ? 'receipt-validate-button' : undefined" :disabled="savingId === entry.receipt.id" @click="updateReceipt(entry, 'VALIDATED')">Valider et intégrer au stock</button>
                <button v-if="entry.receipt.status !== 'CANCELLED'" class="table-action danger" :disabled="savingId === entry.receipt.id" @click="updateReceipt(entry, 'CANCELLED')">Annuler</button>
                <span v-if="entry.receipt.status === 'CANCELLED'" class="muted-text">Annulée</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Truck } from 'lucide-vue-next'
import type { PurchaseOrder, PurchaseReceipt } from '~/types/domain'
import { productUnitLabels } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate } from '~/utils/format'
import { useGuidedTour } from '~/composables/useGuidedTour'

useHead({ title: 'Réceptions | PrintFlow' })

const api = useApi()
const { completeCurrentStep } = useGuidedTour()
const orders = ref<PurchaseOrder[]>([])
const loading = ref(true)
const saving = ref(false)
const savingId = ref('')
const errorMessage = ref('')
const notice = ref('')
const selectedOrderId = ref('')
const receivedDate = ref(new Date().toISOString().slice(0, 10))
const deliveryNote = ref('')
const observations = ref('')
const excessAuthorized = ref(false)
const receiptLines = ref<Array<{
  purchaseOrderItemId: string
  productName: string
  unitLabel: string
  orderedQuantity: number
  acceptedPreviously: number
  acceptedQuantity: number
  rejectedQuantity: number
  observations: string
}>>([])

const orderOptions = computed(() => orders.value
  .filter((order) => ['SENT', 'PARTIALLY_RECEIVED'].includes(order.status))
  .map((order) => ({ value: order.id, label: order.reference, secondary: order.supplier.name })))
const selectedOrder = computed(() => orders.value.find((order) => order.id === selectedOrderId.value) ?? null)
const receipts = computed(() => orders.value.flatMap((order) =>
  (order.receipts ?? []).map((receipt) => ({ order, receipt })),
).sort((left, right) => right.receipt.createdAt.localeCompare(left.receipt.createdAt)))
const latestDraftReceiptId = computed(() =>
  receipts.value.find((entry) => entry.receipt.status === 'DRAFT')?.receipt.id ?? '',
)
const receiptStatusLabels = {
  DRAFT: 'Brouillon',
  VALIDATED: 'Validée',
  CANCELLED: 'Annulée',
} as const
const receiptStatusClass = {
  DRAFT: 'progress',
  VALIDATED: 'paid',
  CANCELLED: 'neutral',
} as const

watch(selectedOrderId, () => {
  const order = selectedOrder.value
  receiptLines.value = order?.items.map((item) => {
    const acceptedPreviously = (order.receipts ?? [])
      .filter((receipt) => receipt.status === 'VALIDATED')
      .flatMap((receipt) => receipt.items)
      .filter((line) => line.purchaseOrderItemId === item.id)
      .reduce((sum, line) => sum + line.acceptedQuantity, 0)
    return {
      purchaseOrderItemId: item.id,
      productName: item.productName,
      unitLabel: item.product ? productUnitLabels[item.product.unitCode] : item.unitLabel,
      orderedQuantity: item.baseQuantity,
      acceptedPreviously,
      acceptedQuantity: Math.max(0, item.baseQuantity - acceptedPreviously),
      rejectedQuantity: 0,
      observations: '',
    }
  }) ?? []
})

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

async function createReceipt(): Promise<void> {
  if (!selectedOrder.value || !receiptLines.value.some((line) => line.acceptedQuantity + line.rejectedQuantity > 0)) {
    errorMessage.value = 'Saisissez une quantité acceptée ou refusée pour au moins un article.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/${selectedOrder.value.id}/receipts`, {
      method: 'POST',
      body: {
        receivedAt: `${receivedDate.value}T12:00:00.000Z`,
        deliveryNote: deliveryNote.value || null,
        observations: observations.value || null,
        excessAuthorized: excessAuthorized.value,
        items: receiptLines.value
          .filter((line) => line.acceptedQuantity + line.rejectedQuantity > 0)
          .map(({ purchaseOrderItemId, acceptedQuantity, rejectedQuantity, observations: lineObservations }) => ({
            purchaseOrderItemId,
            acceptedQuantity,
            rejectedQuantity,
            observations: lineObservations || null,
          })),
      },
    })
    completeCurrentStep('receipt-draft-created')
    notice.value = 'Réception enregistrée en brouillon. Validez-la après vérification pour intégrer le stock.'
    deliveryNote.value = ''
    observations.value = ''
    excessAuthorized.value = false
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function updateReceipt(
  entry: { order: PurchaseOrder; receipt: PurchaseReceipt },
  status: 'VALIDATED' | 'CANCELLED',
): Promise<void> {
  savingId.value = entry.receipt.id
  errorMessage.value = ''
  try {
    await api.request(`/purchase-orders/${entry.order.id}/receipts/${entry.receipt.id}/status`, {
      method: 'PATCH',
      body: { status },
    })
    if (status === 'VALIDATED') completeCurrentStep('receipt-validated')
    notice.value = status === 'VALIDATED'
      ? 'Réception validée : seules les quantités acceptées ont été ajoutées au stock.'
      : 'Réception annulée et opération de stock inversée si elle avait été validée.'
    await loadOrders()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

onMounted(loadOrders)
</script>
