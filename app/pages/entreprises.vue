<template>
  <div class="page-container">
    <PageHeading
      title="Choisir une entreprise"
      subtitle="Sélectionnez l’espace auquel vous souhaitez accéder."
    />

    <InlineNotice :message="errorMessage" kind="error" />
    <div v-if="loading" class="data-message">Chargement de vos entreprises…</div>
    <section v-else-if="memberships.length" class="company-selection-list">
      <button
        v-for="membership in memberships"
        :key="membership.id"
        class="panel company-selection-card"
        type="button"
        :disabled="selecting"
        @click="select(membership.id)"
      >
        <span class="company-selection-name">{{ membership.companyName }}</span>
        <span class="company-selection-role">{{ roleLabels[membership.role] }}</span>
      </button>
    </section>
    <div v-else class="panel data-message">
      Aucun accès entreprise actif n’est associé à ce compte.
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { CompanyMembershipSelection } from '~/composables/useAuth'
import { getApiErrorMessage } from '~/utils/auth-error'

useHead({ title: 'Choisir une entreprise | PrintFlow' })

const auth = useAuth()
const memberships = ref<CompanyMembershipSelection[]>([])
const loading = ref(true)
const selecting = ref(false)
const errorMessage = ref('')
const roleLabels: Record<CompanyMembershipSelection['role'], string> = {
  OWNER: 'Propriétaire',
  COMPANY_ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}

async function load(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    memberships.value = await auth.listMemberships()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function select(membershipId: string): Promise<void> {
  selecting.value = true
  errorMessage.value = ''
  try {
    await auth.selectCompany(membershipId)
    await navigateTo('/')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    selecting.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.company-selection-list {
  display: grid;
  gap: 12px;
}

.company-selection-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 18px 22px;
  border: 1px solid var(--line);
  color: var(--text);
  text-align: left;
  cursor: pointer;
}

.company-selection-card:disabled {
  cursor: wait;
  opacity: 0.65;
}

.company-selection-name {
  font-weight: 700;
}

.company-selection-role {
  color: var(--muted);
  font-size: 0.9rem;
}
</style>
