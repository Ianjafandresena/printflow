<template>
  <div>
    <PageHeading title="Opérations de caisse" subtitle="Ouverture, clôture et mouvements de la caisse centrale">
      <template #actions>
        <button class="filter-button" :disabled="loading" @click="loadCurrent"><RefreshCw :size="15" /> Actualiser</button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="current.session" class="metrics-grid cash-metrics">
      <article class="metric-card"><p>Fonds à l’ouverture</p><strong>{{ formatMoney(current.session.openingBalance) }}</strong><span class="metric-note">Ouverte par {{ current.session.openedBy ? `${current.session.openedBy.firstName} ${current.session.openedBy.lastName}` : 'un employé' }}</span></article>
      <article class="metric-card"><p>Solde théorique</p><strong>{{ formatMoney(current.theoreticalBalance ?? 0) }}</strong><span class="metric-note">Espèces enregistrées depuis l’ouverture</span></article>
      <article class="metric-card"><p>État</p><strong class="cash-open">Ouverte</strong><span class="metric-note">Depuis le {{ formatDate(current.session.openedAt, { dateStyle: 'short', timeStyle: 'short' }) }}</span></article>
    </section>

    <section v-else class="panel form-panel">
      <h2>Ouvrir la caisse</h2>
      <p class="subtitle">Saisissez le montant réel présent dans le tiroir au début de la session.</p>
      <form class="business-form cash-form" @submit.prevent="openSession">
        <label>Fonds initial (Ar)<input v-model.number="openingBalance" type="number" min="0" step="0.01" required /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Ouvrir la caisse</button></div>
      </form>
    </section>

    <section v-if="current.session" class="panel form-panel">
      <h2>Clôturer la caisse</h2>
      <p class="subtitle">Comptez l’argent présent; l’écart avec le solde théorique sera enregistré.</p>
      <form class="business-form cash-form" @submit.prevent="closeSession">
        <label>Montant réellement compté (Ar)<input v-model.number="countedBalance" type="number" min="0" step="0.01" required /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Clôturer la caisse</button></div>
      </form>
    </section>

    <section v-if="canAdjust && current.session" class="panel form-panel">
      <h2>Entrée ou sortie manuelle</h2>
      <form class="business-form cash-form" @submit.prevent="createMovement">
        <label>Type
          <SearchSelect v-model="movement.direction" :options="directionOptions" aria-label="Sens du mouvement de caisse" :searchable="false" />
        </label>
        <label>Montant (Ar)<input v-model.number="movement.amount" type="number" min="0.01" step="0.01" required /></label>
        <label class="form-wide">Motif<input v-model.trim="movement.reason" maxlength="500" required /></label>
        <div class="form-actions"><button class="primary-button" type="submit" :disabled="saving">Enregistrer le mouvement</button></div>
      </form>
    </section>

  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import type { CashSession } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate, formatMoney } from '~/utils/format'

interface CashCurrentResponse {
  session: CashSession | null
  theoreticalBalance: string | null
}

useHead({ title: 'Opérations de caisse | PrintFlow' })

const auth = useAuth()
const { role: workspaceRole } = useWorkspaceRole()
const api = useApi()
const canAdjust = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(
    workspaceRole.value ?? '',
  ),
)
const current = ref<CashCurrentResponse>({ session: null, theoreticalBalance: null })
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const notice = ref('')
const openingBalance = ref(0)
const countedBalance = ref(0)
const movement = reactive<{ direction: 'IN' | 'OUT'; amount: number; reason: string }>({
  direction: 'IN',
  amount: 0,
  reason: '',
})
const directionOptions = [
  { value: 'IN', label: 'Entrée d’espèces' },
  { value: 'OUT', label: 'Sortie d’espèces' },
]
let refreshTimer: ReturnType<typeof setInterval> | undefined

async function loadCurrent(): Promise<void> {
  try {
    current.value = await api.request<CashCurrentResponse>('/cash/current')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function openSession(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request('/cash/open', { method: 'POST', body: { openingBalance: openingBalance.value } })
    notice.value = 'La caisse centrale est ouverte.'
    await loadCurrent()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function closeSession(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request<CashSession>('/cash/close', { method: 'POST', body: { countedBalance: countedBalance.value } })
    notice.value = 'La caisse a été clôturée et l’écart enregistré.'
    await loadCurrent()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function createMovement(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  try {
    await api.request('/cash/movements', { method: 'POST', body: movement })
    notice.value = 'Le mouvement de caisse a été enregistré.'
    Object.assign(movement, { direction: 'IN', amount: 0, reason: '' })
    await loadCurrent()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  void loadCurrent()
  refreshTimer = setInterval(() => {
    if (!loading.value) void loadCurrent()
  }, 15000)
})

onBeforeUnmount(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
</script>
