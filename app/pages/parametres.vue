<template>
  <div>
    <PageHeading
      :title="isCompanyWorkspace ? 'Paramètres de l’entreprise' : 'Paramètres'"
      :subtitle="isCompanyWorkspace ? `Personnalisez ${companyContext.current.value?.company.name ?? 'votre entreprise'}` : 'Administration des accès et état de la plateforme'"
    />
    <InlineNotice :message="errorMessage" kind="error" />
    <InlineNotice :message="notice" kind="success" />

    <div class="settings-grid">
      <section v-if="canManageAccess" class="panel settings-card">
        <div class="settings-icon"><ShieldCheck :size="21" /></div>
        <h2>Gestion des accès</h2>
        <p>Les rôles déterminent les opérations accessibles. Gérez les comptes, les rôles et la désactivation des accès depuis le module Employés.</p>
        <NuxtLink class="primary-button link-button" to="/employes"><Users :size="16" /> Gérer les comptes</NuxtLink>
      </section>

      <section v-if="isCompanyWorkspace" class="panel settings-card store-logo-settings">
        <div class="settings-icon"><Image :size="21" /></div>
        <h2>Logo de l’entreprise</h2>
        <p>Ce logo apparaît dans le menu de l’espace entreprise. Formats PNG, JPEG ou WebP, 1 Mo maximum.</p>
        <div class="store-logo-preview">
          <img
            v-if="selectedLogo || companyContext.current.value?.company.logoDataUrl"
            :src="selectedLogo || companyContext.current.value?.company.logoDataUrl || undefined"
            alt="Aperçu du logo de l’entreprise"
          />
          <Building2 v-else :size="28" />
        </div>
        <div v-if="canManageCompanyLogo" class="store-logo-actions">
          <label class="logo-file-label">
            Choisir une image
            <input
              ref="logoInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              @change="handleLogoSelection"
            />
          </label>
          <button
            class="primary-button"
            type="button"
            :disabled="savingLogo || !selectedLogo"
            @click="saveCompanyLogo"
          >
            {{ savingLogo ? 'Enregistrement…' : 'Enregistrer le logo' }}
          </button>
          <button
            v-if="companyContext.current.value?.company.logoDataUrl"
            class="secondary-button"
            type="button"
            :disabled="savingLogo"
            @click="removeCompanyLogo"
          >
            Supprimer le logo
          </button>
        </div>
        <span v-else class="metric-note">Seul le propriétaire ou un administrateur peut modifier le logo.</span>
        <span v-if="selectedLogo" class="metric-note">Nouvelle image prête à être enregistrée.</span>
      </section>

      <section v-if="!isCompanyWorkspace && isLegacyAdmin" class="panel settings-card store-logo-settings">
        <div class="settings-icon"><Image :size="21" /></div>
        <h2>Logo du magasin</h2>
        <p>Ce logo apparaît dans la navigation et sur l’écran de connexion. Formats PNG, JPEG ou WebP, 1 Mo maximum.</p>
        <div class="store-logo-preview">
          <img
            v-if="selectedLogo || branding.logoDataUrl.value"
            :src="selectedLogo || branding.logoDataUrl.value || undefined"
            :alt="selectedLogo ? 'Aperçu du nouveau logo' : 'Logo actuel du magasin'"
          />
          <Printer v-else :size="28" />
        </div>
        <div class="store-logo-actions">
          <label class="logo-file-label">
            Choisir une image
            <input
              ref="logoInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              @change="handleLogoSelection"
            />
          </label>
          <button
            class="primary-button"
            type="button"
            :disabled="savingLogo || !selectedLogo"
            @click="saveStoreLogo"
          >
            {{ savingLogo ? 'Enregistrement…' : 'Enregistrer le logo' }}
          </button>
          <button
            v-if="branding.logoDataUrl.value"
            class="secondary-button"
            type="button"
            :disabled="savingLogo"
            @click="removeStoreLogo"
          >
            Supprimer le logo
          </button>
        </div>
        <span v-if="selectedLogo" class="metric-note">Nouvelle image prête à être enregistrée.</span>
      </section>

      <section class="panel settings-card">
        <div class="settings-icon"><Activity :size="21" /></div>
        <h2>État du service API</h2>
        <p>Vérification de la disponibilité de l’API PrintFlow.</p>
        <div class="service-state">
          <span class="status-dot" :class="{ 'status-dot-error': apiState === 'error' }" />
          <strong>{{ apiState === 'loading' ? 'Vérification…' : apiState === 'ok' ? 'API disponible' : 'API indisponible' }}</strong>
          <button class="filter-button" :disabled="apiState === 'loading'" @click="checkHealth"><RefreshCw :size="14" /> Tester</button>
        </div>
        <span v-if="checkedAt" class="metric-note">Dernière vérification : {{ formatDate(checkedAt, { dateStyle: 'short', timeStyle: 'short' }) }}</span>
      </section>

      <section class="panel settings-card account-settings">
        <div class="settings-icon"><UserRound :size="21" /></div>
        <h2>Compte connecté</h2>
        <dl class="account-details">
          <div><dt>Nom</dt><dd>{{ auth.user.value?.firstName }} {{ auth.user.value?.lastName }}</dd></div>
          <div><dt>E-mail</dt><dd>{{ auth.user.value?.email }}</dd></div>
          <div><dt>Rôle</dt><dd>{{ accountRole }}</dd></div>
          <div><dt>Authentification</dt><dd>Session sécurisée par cookie HttpOnly</dd></div>
        </dl>
      </section>

      <section class="panel settings-card account-settings">
        <div class="settings-icon"><KeyRound :size="21" /></div>
        <h2>Modifier mon mot de passe</h2>
        <form class="business-form password-form" @submit.prevent="changePassword">
          <label>Mot de passe actuel<PasswordInput v-model="passwordForm.currentPassword" :minlength="10" :maxlength="72" autocomplete="current-password" required /></label>
          <label>Nouveau mot de passe<PasswordInput v-model="passwordForm.newPassword" :minlength="10" :maxlength="72" autocomplete="new-password" required /></label>
          <label>Confirmer le nouveau mot de passe<PasswordInput v-model="passwordForm.confirmPassword" :minlength="10" :maxlength="72" autocomplete="new-password" required /></label>
          <div class="form-actions"><button class="primary-button" type="submit" :disabled="savingPassword">{{ savingPassword ? 'Mise à jour…' : 'Changer le mot de passe' }}</button></div>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Activity, Building2, Image, KeyRound, Printer, RefreshCw, ShieldCheck, UserRound, Users } from 'lucide-vue-next'
import type { UserRole } from '~/types/auth'
import type { CompanyRole } from '~/composables/useCompanyContext'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate } from '~/utils/format'

useHead({ title: 'Paramètres | PrintFlow' })

const auth = useAuth()
const companyContext = useCompanyContext()
const api = useApi()
const branding = useStoreBranding()
const logoInput = ref<HTMLInputElement | null>(null)
const selectedLogo = ref('')
const savingLogo = ref(false)
const companyRoleLabels: Record<CompanyRole, string> = {
  OWNER: 'Propriétaire',
  COMPANY_ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}
const isCompanyWorkspace = computed(() =>
  auth.user.value?.requiresCompanyContext === true
  && companyContext.current.value !== null,
)
const isCompanyAccount = computed(() =>
  auth.user.value?.requiresCompanyContext === true,
)
const isLegacyAdmin = computed(() =>
  !isCompanyAccount.value && auth.user.value?.role === 'ADMIN',
)
const canManageCompanyLogo = computed(() =>
  ['OWNER', 'COMPANY_ADMIN'].includes(companyContext.current.value?.membership.role ?? ''),
)
const canManageAccess = computed(() =>
  isCompanyAccount.value
    ? ['OWNER', 'COMPANY_ADMIN', 'MANAGER'].includes(companyContext.current.value?.membership.role ?? '')
    : ['ADMIN', 'MANAGER'].includes(auth.user.value?.role ?? ''),
)
const accountRole = computed(() => {
  const companyRole = companyContext.current.value?.membership.role
  if (isCompanyAccount.value) {
    return companyRole ? companyRoleLabels[companyRole] : 'Chargement…'
  }
  return roleLabels[auth.user.value?.role ?? 'EMPLOYEE']
})
const apiState = ref<'loading' | 'ok' | 'error'>('loading')
const checkedAt = ref('')
const errorMessage = ref('')
const notice = ref('')
const savingPassword = ref(false)
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const roleLabels: Record<UserRole, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}

async function checkHealth(): Promise<void> {
  apiState.value = 'loading'
  errorMessage.value = ''
  try {
    await api.request<{ status: 'ok' }>('/health')
    apiState.value = 'ok'
  } catch (error) {
    apiState.value = 'error'
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    checkedAt.value = new Date().toISOString()
  }
}

async function changePassword(): Promise<void> {
  errorMessage.value = ''
  notice.value = ''
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    errorMessage.value = 'La confirmation du nouveau mot de passe ne correspond pas.'
    return
  }
  savingPassword.value = true
  try {
    await api.request('/auth/password', {
      method: 'PATCH',
      body: {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      },
    })
    Object.assign(passwordForm, {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    notice.value = 'Votre mot de passe a été modifié.'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingPassword.value = false
  }
}

async function handleLogoSelection(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  selectedLogo.value = ''
  errorMessage.value = ''
  if (!file) return

  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    errorMessage.value = 'Choisissez une image PNG, JPEG ou WebP.'
    input.value = ''
    return
  }
  if (file.size > 1024 * 1024) {
    errorMessage.value = 'Le logo ne doit pas dépasser 1 Mo.'
    input.value = ''
    return
  }

  try {
    selectedLogo.value = await readFileAsDataUrl(file)
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : getApiErrorMessage(error)
    input.value = ''
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Impossible de lire le fichier image.'))
    }
    reader.onerror = () => reject(reader.error ?? new Error('Impossible de lire le fichier image.'))
    reader.readAsDataURL(file)
  })
}

async function saveStoreLogo(): Promise<void> {
  if (!selectedLogo.value) return
  savingLogo.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    await branding.saveLogo(selectedLogo.value)
    selectedLogo.value = ''
    if (logoInput.value) logoInput.value.value = ''
    notice.value = 'Le logo du magasin a été mis à jour.'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingLogo.value = false
  }
}

async function removeStoreLogo(): Promise<void> {
  if (!window.confirm('Supprimer le logo du magasin ?')) return
  savingLogo.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    await branding.removeLogo()
    selectedLogo.value = ''
    if (logoInput.value) logoInput.value.value = ''
    notice.value = 'Le logo du magasin a été supprimé.'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingLogo.value = false
  }
}

async function saveCompanyLogo(): Promise<void> {
  if (!selectedLogo.value) return
  savingLogo.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    await companyContext.updateLogo(selectedLogo.value)
    selectedLogo.value = ''
    if (logoInput.value) logoInput.value.value = ''
    notice.value = 'Le logo de l’entreprise a été mis à jour.'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingLogo.value = false
  }
}

async function removeCompanyLogo(): Promise<void> {
  if (!window.confirm('Supprimer le logo de l’entreprise ?')) return
  savingLogo.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    await companyContext.removeLogo()
    selectedLogo.value = ''
    if (logoInput.value) logoInput.value.value = ''
    notice.value = 'Le logo de l’entreprise a été supprimé.'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingLogo.value = false
  }
}

onMounted(() => {
  void checkHealth()
  if (!isCompanyWorkspace.value) void branding.refreshLogo()
})
</script>
