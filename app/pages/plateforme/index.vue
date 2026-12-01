<template>
  <div class="page-container">
    <PageHeading
      title="Administration Wavolution"
      subtitle="Gestion des limites de membres par entreprise."
    >
      <template #actions>
        <button class="secondary-button" :disabled="loggingOut" @click="logout">
          {{ loggingOut ? 'Déconnexion…' : 'Déconnexion' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />
    <section class="panel data-panel">
      <div class="panel-heading">
        <div>
          <h2>Entreprises</h2>
          <p>La limite s’applique aux memberships hors OWNER, sauf ceux révoqués.</p>
        </div>
        <button class="filter-button" :disabled="loading" @click="load">
          {{ loading ? 'Chargement…' : 'Actualiser' }}
        </button>
      </div>
      <div v-if="loading" class="data-message">Chargement des entreprises…</div>
      <div v-else-if="companies.length === 0" class="data-message">Aucune entreprise créée.</div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Entreprise</th><th>État</th><th>Places utilisées</th><th>Limite</th><th>Disponibles</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="company in companies" :key="company.id">
              <td><strong>{{ company.name }}</strong></td>
              <td>{{ company.status }}</td>
              <td>{{ company.membersUsed }}</td>
              <td>
                <input
                  v-model.number="company.memberLimit"
                  class="quota-input"
                  type="number"
                  min="1"
                  max="100000"
                  :aria-label="`Limite de membres pour ${company.name}`"
                  :disabled="savingId === company.id"
                />
              </td>
              <td>{{ Math.max(0, company.memberLimit - company.membersUsed) }}</td>
              <td>
                <button
                  class="table-action"
                  :disabled="savingId === company.id || company.memberLimit < company.membersUsed"
                  @click="saveLimit(company)"
                >
                  {{ savingId === company.id ? 'Enregistrement…' : 'Enregistrer' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getApiErrorMessage } from '~/utils/auth-error'

definePageMeta({ layout: 'platform', public: true })
useHead({ title: 'Console Wavolution | PrintFlow' })

interface PlatformCompany {
  id: string
  name: string
  status: string
  memberLimit: number
  membersUsed: number
  membersAvailable: number
}

const api = useApi()
const companies = ref<PlatformCompany[]>([])
const loading = ref(true)
const savingId = ref('')
const loggingOut = ref(false)
const errorMessage = ref('')
const notice = ref('')

async function load(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    companies.value = await api.request<PlatformCompany[]>('/platform/companies')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function saveLimit(company: PlatformCompany): Promise<void> {
  savingId.value = company.id
  errorMessage.value = ''
  notice.value = ''
  try {
    const updated = await api.request<{
      memberLimit: number
      membersUsed: number
      membersAvailable: number
    }>(`/platform/companies/${company.id}/quota`, {
      method: 'PATCH',
      body: { memberLimit: company.memberLimit },
    })
    company.memberLimit = updated.memberLimit
    company.membersUsed = updated.membersUsed
    company.membersAvailable = updated.membersAvailable
    notice.value = `Limite mise à jour pour ${company.name}.`
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
    await load()
  } finally {
    savingId.value = ''
  }
}

async function logout(): Promise<void> {
  loggingOut.value = true
  errorMessage.value = ''
  try {
    await api.request('/platform/auth/logout', { method: 'POST' })
    await navigateTo('/plateforme/connexion')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loggingOut.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.quota-input {
  width: 100px;
}
</style>
