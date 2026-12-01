<template>
  <div>
    <PageHeading title="Journal d’activité" subtitle="Historique des actions enregistrées sur l’application">
      <template #actions>
        <button class="filter-button" :disabled="loading" @click="loadLogs"><RefreshCw :size="15" /> Actualiser</button>
        <button class="secondary-button" :disabled="exporting || !filteredLogs.length" @click="exportLogs"><Download :size="15" /> {{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button>
      </template>
    </PageHeading>
    <InlineNotice :message="errorMessage" kind="error" />
    <section class="panel data-panel">
      <div class="panel-heading"><div><h2>Actions récentes</h2><p>{{ filteredLogs.length }} action(s) affichée(s) sur {{ logs.length }} · 500 dernières maximum</p></div></div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="search" type="search" placeholder="Utilisateur, action, référence…" /></label>
        <label>Du<input v-model="from" type="date" /></label>
        <label>Au<input v-model="to" type="date" /></label>
        <label>Résultat<SearchSelect v-model="resultFilter" :options="resultOptions" aria-label="Filtrer par résultat" placeholder="Tous" :searchable="false" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement du journal…</div>
      <div v-else-if="filteredLogs.length === 0" class="empty-state"><ScrollText :size="28" /><strong>Aucune action enregistrée</strong><span>Les modifications et opérations apparaîtront ici.</span></div>
      <div v-else class="table-wrap">
        <table><thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Référence / état</th><th>Résultat</th></tr></thead>
          <tbody><tr v-for="log in filteredLogs" :key="log.id">
            <td>{{ formatDate(log.createdAt, { dateStyle: 'short', timeStyle: 'short' }) }}</td>
            <td>{{ log.actor.firstName }} {{ log.actor.lastName }}</td>
            <td><strong>{{ log.method }}</strong> {{ log.route }}</td>
            <td>{{ log.details.reference ?? log.details.status ?? (log.entityId ? `ID ${log.entityId}` : '—') }}</td>
            <td><span class="badge" :class="log.statusCode < 400 ? 'paid' : 'progress'">{{ log.statusCode }}</span></td>
          </tr></tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Download, RefreshCw, ScrollText } from 'lucide-vue-next'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate } from '~/utils/format'
import { exportExcelFile } from '~/utils/export-excel'

interface ActivityLog {
  id: string
  actor: { firstName: string; lastName: string; email: string }
  method: string
  route: string
  statusCode: number
  entityId: string | null
  details: { reference: string | null; status: string | null }
  createdAt: string
}

useHead({ title: 'Journal d’activité | PrintFlow' })

const auth = useAuth()
const api = useApi()
const logs = ref<ActivityLog[]>([])
const loading = ref(true)
const errorMessage = ref('')
const search = ref('')
const from = ref('')
const to = ref('')
const resultFilter = ref('')
const resultOptions = [
  { value: '', label: 'Tous' },
  { value: 'success', label: 'Succès' },
  { value: 'failure', label: 'Échec' },
]
const exporting = ref(false)
const filteredLogs = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return logs.value.filter((log) => {
    const day = log.createdAt.slice(0, 10)
    const matchesText = !term || [
      `${log.actor.firstName} ${log.actor.lastName}`,
      log.actor.email,
      log.method,
      log.route,
      log.details.reference ?? '',
      log.details.status ?? '',
    ].some((value) => value.toLocaleLowerCase().includes(term))
    const success = log.statusCode < 400
    return matchesText
      && (!from.value || day >= from.value)
      && (!to.value || day <= to.value)
      && (!resultFilter.value || (resultFilter.value === 'success' ? success : !success))
  })
})

async function exportLogs(): Promise<void> {
  if (from.value && to.value && from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exporting.value = true
  try {
    await exportExcelFile('printflow-journal-activite', [{
      name: 'Journal',
      columns: [
        { header: 'Date', key: 'Date', width: 22 },
        { header: 'Utilisateur', key: 'Utilisateur', width: 28 },
        { header: 'Action', key: 'Action', width: 24 },
        { header: 'Route', key: 'Route', width: 42 },
        { header: 'Référence / état', key: 'Référence / état', width: 28 },
        { header: 'Résultat HTTP', key: 'Résultat HTTP' },
      ],
      rows: filteredLogs.value.map((log) => ({
        Date: log.createdAt,
        Utilisateur: `${log.actor.firstName} ${log.actor.lastName}`,
        Action: log.method,
        Route: log.route,
        'Référence / état': log.details.reference ?? log.details.status ?? (log.entityId ? `ID ${log.entityId}` : ''),
        'Résultat HTTP': log.statusCode,
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exporting.value = false
  }
}

async function loadLogs(): Promise<void> {
  if (auth.user.value?.role !== 'ADMIN') {
    await navigateTo('/')
    return
  }
  loading.value = true
  errorMessage.value = ''
  try {
    logs.value = await api.request<ActivityLog[]>('/activity-logs')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

onMounted(loadLogs)
</script>
