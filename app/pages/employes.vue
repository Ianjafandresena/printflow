<template>
  <div>
    <PageHeading
      :title="company ? 'Membres et accès' : 'Employés et accès'"
      :subtitle="company ? `Membres de ${company.name}` : 'Comptes, rôles et accès à la plateforme'"
    >
      <template #actions>
        <NuxtLink v-if="company" class="secondary-button link-button" to="/entreprises">
          Changer d’entreprise
        </NuxtLink>
        <button
          v-if="company ? canManageCompanyMembers : isAdmin"
          class="primary-button"
          :disabled="Boolean(company && quota.available === 0)"
          @click="showForm = !showForm"
        >
          <Plus :size="17" /> {{ showForm ? 'Fermer' : 'Ajouter un employé' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" :kind="noticeKind" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="company && showForm && canManageCompanyMembers" class="panel form-panel">
      <h2>Ajouter un membre</h2>
      <form class="business-form" @submit.prevent="createCompanyMember">
        <label>Prénom<input v-model.trim="memberForm.firstName" maxlength="80" required /></label>
        <label>Nom<input v-model.trim="memberForm.lastName" maxlength="80" required /></label>
        <label>E-mail<input v-model.trim="memberForm.email" type="email" maxlength="254" required /></label>
        <label>Mot de passe temporaire
          <PasswordInput v-model="memberForm.password" :minlength="10" :maxlength="72" />
          <span class="field-hint">À fournir uniquement si cette adresse n’a pas encore de compte PrintFlow.</span>
        </label>
        <label>Rôle
          <SearchSelect v-model="memberForm.role" :options="companyRoleOptions" aria-label="Rôle du membre" :searchable="false" />
        </label>
        <div class="form-actions">
          <button class="primary-button" type="submit" :disabled="saving">Ajouter à l’entreprise</button>
        </div>
      </form>
    </section>

    <section v-if="company" class="panel data-panel">
      <div class="panel-heading">
        <div>
          <h2>Membres de l’entreprise</h2>
          <p>{{ filteredCompanyMembers.length }} membre(s) affiché(s) sur {{ companyMembers.length }} · {{ quota.used }} / {{ quota.limit }} places utilisées</p>
        </div>
        <button class="filter-button" :disabled="loading" @click="loadCompanyMembers">
          <RefreshCw :size="15" /> Actualiser
        </button>
      </div>
      <div class="quota-progress">
        <span>{{ quota.available }} place(s) disponible(s)</span>
        <span>Les rôles hors OWNER comptent dans le quota.</span>
      </div>
      <div class="table-filters">
        <label>Rechercher un membre<input v-model.trim="search" type="search" placeholder="Nom ou e-mail…" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement des membres…</div>
      <div v-else-if="filteredCompanyMembers.length === 0" class="data-message">Aucun membre correspondant.</div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Ajouté le</th><th>État</th><th v-if="canManageCompanyMembers">Actions</th></tr></thead>
          <tbody>
            <tr v-for="member in filteredCompanyMembers" :key="member.id">
              <td><strong>{{ member.firstName }} {{ member.lastName }}</strong></td>
              <td>{{ member.email }}</td>
              <td>
                <SearchSelect
                  v-if="canManageMember(member)"
                  class="inline-select"
                  :model-value="member.role"
                  :options="companyRoleOptions"
                  :disabled="member.userId === auth.user.value?.id || savingId === member.id"
                  aria-label="Rôle du membre"
                  :searchable="false"
                  @update:model-value="updateCompanyMember(member, { role: $event as CompanyMembershipRole })"
                />
                <span v-else class="role-badge">{{ companyRoleLabels[member.role] }}</span>
              </td>
              <td>{{ formatDate(member.createdAt) }}</td>
              <td><span class="badge" :class="member.status === 'ACTIVE' ? 'paid' : 'progress'">{{ companyStatusLabels[member.status] }}</span></td>
              <td v-if="canManageCompanyMembers">
                <button
                  v-if="canManageMember(member) && member.userId !== auth.user.value?.id && member.status !== 'ACTIVE'"
                  class="table-action"
                  :disabled="savingId === member.id"
                  @click="updateCompanyMember(member, { status: 'ACTIVE' })"
                >Activer</button>
                <button
                  v-if="canManageMember(member) && member.userId !== auth.user.value?.id && member.status === 'ACTIVE'"
                  class="table-action"
                  :disabled="savingId === member.id"
                  @click="updateCompanyMember(member, { status: 'SUSPENDED' })"
                >Suspendre</button>
                <button
                  v-if="canManageMember(member) && member.userId !== auth.user.value?.id && member.status !== 'REVOKED'"
                  class="table-action danger"
                  :disabled="savingId === member.id"
                  @click="updateCompanyMember(member, { status: 'REVOKED' })"
                >Révoquer</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="!company && showForm" class="panel form-panel">
      <h2>Créer un compte utilisateur</h2>
      <form class="business-form" @submit.prevent="createUser">
        <label>Prénom<input v-model.trim="form.firstName" maxlength="80" required /></label>
        <label>Nom<input v-model.trim="form.lastName" maxlength="80" required /></label>
        <label>E-mail<input v-model.trim="form.email" type="email" maxlength="254" required /></label>
        <label>Mot de passe temporaire<PasswordInput v-model="form.password" :minlength="10" :maxlength="72" required /></label>
        <label>Photo de profil (facultative)
          <input
            ref="photoInput"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            @change="handlePhotoSelection"
          />
        </label>
        <div v-if="form.avatarDataUrl" class="photo-preview-row">
          <img class="photo-preview" :src="form.avatarDataUrl" alt="Aperçu de la photo de profil" />
          <button class="table-action danger" type="button" @click="removePhoto">Retirer la photo</button>
        </div>
        <label v-if="isAdmin">Rôle
          <SearchSelect v-model="form.role" :options="roleOptions" aria-label="Rôle du nouveau compte" :searchable="false" />
        </label>
        <div class="form-actions">
          <button class="primary-button" type="submit" :disabled="saving">Créer le compte</button>
        </div>
      </form>
    </section>

    <section v-if="!company" class="panel data-panel">
      <div class="panel-heading">
        <div><h2>Comptes utilisateurs</h2><p>{{ filteredAccounts.length }} compte(s) affiché(s) sur {{ accounts.length }}</p></div>
        <div class="panel-actions">
          <button class="filter-button" :disabled="loading" @click="loadUsers"><RefreshCw :size="15" /> Actualiser</button>
          <button class="secondary-button" :disabled="exporting || !filteredAccounts.length" @click="exportUsers"><Download :size="15" /> {{ exporting ? 'Préparation…' : 'Exporter Excel' }}</button>
        </div>
      </div>
      <div class="table-filters">
        <label>Rechercher<input v-model.trim="search" type="search" placeholder="Nom, e-mail…" /></label>
        <label>Rôle<SearchSelect v-model="roleFilter" :options="roleFilterOptions" aria-label="Filtrer par rôle" placeholder="Tous" :searchable="false" /></label>
        <label>État<SearchSelect v-model="statusFilter" :options="accountStatusOptions" aria-label="Filtrer par état du compte" placeholder="Tous" :searchable="false" /></label>
        <label>Créé du<input v-model="from" type="date" /></label>
        <label>Au<input v-model="to" type="date" /></label>
      </div>
      <div v-if="loading" class="data-message">Chargement des comptes…</div>
      <div v-else-if="filteredAccounts.length === 0" class="data-message">Aucun compte disponible.</div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Créé le</th><th>État</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="account in filteredAccounts" :key="account.id">
              <td>
                <div class="account-name">
                  <span class="avatar small">
                    <img v-if="account.avatarDataUrl" :src="account.avatarDataUrl" alt="" />
                    <template v-else>{{ account.firstName.slice(0, 1) }}{{ account.lastName.slice(0, 1) }}</template>
                  </span>
                  <strong>{{ account.firstName }} {{ account.lastName }}</strong>
                </div>
              </td>
              <td>{{ account.email }}</td>
              <td>
                <SearchSelect
                  v-if="isAdmin"
                  class="inline-select"
                  :model-value="account.role"
                  :options="roleOptions"
                  :disabled="account.id === auth.user.value?.id || savingId === account.id"
                  aria-label="Rôle du compte"
                  :searchable="false"
                  @update:model-value="changeRole(account.id, $event as UserRole)"
                />
                <span v-else class="role-badge">{{ roleLabels[account.role] }}</span>
              </td>
              <td>{{ formatDate(account.createdAt) }}</td>
              <td>
                <span class="badge" :class="account.isApproved && account.isActive ? 'paid' : 'progress'">
                  {{ !account.isApproved ? 'En attente de validation' : account.isActive ? 'Actif' : 'Désactivé' }}
                </span>
              </td>
              <td>
                <button
                  v-if="isAdmin || account.isApproved"
                  class="table-action"
                  :disabled="account.id === auth.user.value?.id || savingId === account.id"
                  @click="toggleActive(account)"
                >
                  {{ !account.isApproved ? 'Valider et activer' : account.isActive ? 'Désactiver' : 'Réactiver' }}
                </button>
                <span v-else class="role-badge">Validation admin requise</span>
                <button
                  v-if="isAdmin"
                  class="table-action"
                  :disabled="savingId === account.id"
                  @click="togglePasswordReset(account.id)"
                >
                  Réinitialiser le mot de passe
                </button>
                <form
                  v-if="isAdmin && passwordResetId === account.id"
                  class="password-reset-form"
                  @submit.prevent="resetPassword(account.id)"
                >
                  <PasswordInput v-model="temporaryPassword" :minlength="10" :maxlength="72" placeholder="Nouveau mot de passe temporaire" required />
                  <button class="table-action" type="submit" :disabled="savingId === account.id">Confirmer</button>
                </form>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Download, Plus, RefreshCw } from 'lucide-vue-next'
import type { UserRole } from '~/types/auth'
import type { UserAccount } from '~/types/domain'
import { formatDate } from '~/utils/format'
import { getApiErrorMessage, isUnauthorizedError } from '~/utils/auth-error'
import { exportExcelFile } from '~/utils/export-excel'

useHead({ title: 'Employés | PrintFlow' })

type CompanyMembershipRole = 'OWNER' | 'COMPANY_ADMIN' | 'MANAGER' | 'EMPLOYEE'
type CompanyMembershipStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'REVOKED'

interface CompanyMember {
  id: string
  userId: string
  firstName: string
  lastName: string
  email: string
  role: CompanyMembershipRole
  status: CompanyMembershipStatus
  createdAt: string
}

interface CompanyMembersResponse {
  company: { id: string; name: string }
  quota: { limit: number; used: number; available: number }
  members: CompanyMember[]
}

const auth = useAuth()
const api = useApi()
const route = useRoute()
const accounts = ref<UserAccount[]>([])
const company = ref<CompanyMembersResponse['company'] | null>(null)
const companyRole = ref<CompanyMembershipRole | null>(null)
const companyMembers = ref<CompanyMember[]>([])
const quota = ref({ limit: 0, used: 0, available: 0 })
const loading = ref(true)
const saving = ref(false)
const savingId = ref('')
const showForm = ref(false)
const errorMessage = ref('')
const notice = ref('')
const noticeKind = ref<'success' | 'error'>('success')
const search = ref('')
watch(
  () => route.query.search,
  (value) => {
    search.value = typeof value === 'string' ? value : ''
  },
  { immediate: true },
)
const roleFilter = ref('')
const statusFilter = ref('')
const from = ref('')
const to = ref('')
const exporting = ref(false)
const passwordResetId = ref('')
const temporaryPassword = ref('')
const photoInput = ref<HTMLInputElement | null>(null)
const isAdmin = computed(() =>
  auth.user.value?.requiresCompanyContext !== true
  && auth.user.value?.role === 'ADMIN',
)
const canManageCompanyMembers = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'MANAGER'].includes(companyRole.value ?? ''),
)
const filteredCompanyMembers = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return companyMembers.value.filter((member) =>
    [`${member.firstName} ${member.lastName}`, member.email]
      .some((value) => value.toLocaleLowerCase().includes(term)),
  )
})
const companyRoleLabels: Record<CompanyMembershipRole, string> = {
  OWNER: 'Propriétaire',
  COMPANY_ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}
const companyStatusLabels: Record<CompanyMembershipStatus, string> = {
  PENDING: 'En attente',
  ACTIVE: 'Actif',
  SUSPENDED: 'Suspendu',
  REVOKED: 'Révoqué',
}
const companyRoleOptions = computed(() => {
  const allowedRoles: CompanyMembershipRole[] = companyRole.value === 'OWNER'
    ? ['COMPANY_ADMIN', 'MANAGER', 'EMPLOYEE']
    : companyRole.value === 'COMPANY_ADMIN'
      ? ['MANAGER', 'EMPLOYEE']
      : ['EMPLOYEE']
  return allowedRoles.map((value) => ({ value, label: companyRoleLabels[value] }))
})
function canManageMember(member: CompanyMember): boolean {
  if (member.role === 'OWNER') return false
  if (companyRole.value === 'OWNER') return true
  if (companyRole.value === 'COMPANY_ADMIN') return member.role !== 'COMPANY_ADMIN'
  return companyRole.value === 'MANAGER' && member.role === 'EMPLOYEE'
}
const roleLabels: Record<UserRole, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}
const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({ value, label }))
const roleFilterOptions = [
  { value: '', label: 'Tous' },
  ...roleOptions,
]
const accountStatusOptions = [
  { value: '', label: 'Tous' },
  { value: 'pending', label: 'En attente' },
  { value: 'active', label: 'Actif' },
  { value: 'disabled', label: 'Désactivé' },
]
const filteredAccounts = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return accounts.value.filter((account) => {
    const fullName = `${account.firstName} ${account.lastName}`.toLocaleLowerCase()
    const status = !account.isApproved ? 'pending' : account.isActive ? 'active' : 'disabled'
    const day = account.createdAt.slice(0, 10)
    return (!term || fullName.includes(term) || account.email.toLocaleLowerCase().includes(term))
      && (!roleFilter.value || account.role === roleFilter.value)
      && (!statusFilter.value || status === statusFilter.value)
      && (!from.value || day >= from.value)
      && (!to.value || day <= to.value)
  })
})
const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  avatarDataUrl: '',
  role: 'EMPLOYEE' as UserRole,
})
const memberForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'EMPLOYEE' as CompanyMembershipRole,
})

async function exportUsers(): Promise<void> {
  if (from.value && to.value && from.value > to.value) {
    errorMessage.value = 'La date de début doit être antérieure ou égale à la date de fin.'
    return
  }
  exporting.value = true
  try {
    await exportExcelFile('printflow-comptes-utilisateurs', [{
      name: 'Comptes',
      columns: [
        { header: 'Prénom', key: 'Prénom' },
        { header: 'Nom', key: 'Nom' },
        { header: 'E-mail', key: 'E-mail', width: 32 },
        { header: 'Rôle', key: 'Rôle', width: 20 },
        { header: 'Créé le', key: 'Créé le', width: 22 },
        { header: 'État', key: 'État', width: 24 },
      ],
      rows: filteredAccounts.value.map((account) => ({
        Prénom: account.firstName,
        Nom: account.lastName,
        'E-mail': account.email,
        Rôle: roleLabels[account.role],
        'Créé le': account.createdAt,
        État: !account.isApproved ? 'En attente de validation' : account.isActive ? 'Actif' : 'Désactivé',
      })),
    }])
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    exporting.value = false
  }
}

async function loadUsers(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    accounts.value = await api.request<UserAccount[]>('/users')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function loadCompanyMembers(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    const response = await api.request<CompanyMembersResponse>('/companies/members')
    company.value = response.company
    companyMembers.value = response.members
    quota.value = response.quota
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function loadPage(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    const current = await api.request<{
      company: CompanyMembersResponse['company']
      membership: { role: CompanyMembershipRole }
    }>('/companies/current')
    company.value = current.company
    companyRole.value = current.membership.role
    await loadCompanyMembers()
  } catch (error) {
    if (!isUnauthorizedError(error)) {
      errorMessage.value = getApiErrorMessage(error)
      loading.value = false
      return
    }
    company.value = null
    companyRole.value = null
    try {
      if ((await auth.listMemberships()).length > 0) {
        await navigateTo('/entreprises')
        return
      }
    } catch (membershipError) {
      if (!isUnauthorizedError(membershipError)) {
        errorMessage.value = getApiErrorMessage(membershipError)
        loading.value = false
        return
      }
    }
    await loadUsers()
  }
}

async function createCompanyMember(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    await api.request('/companies/members', {
      method: 'POST',
      body: { ...memberForm, ...(memberForm.password ? {} : { password: undefined }) },
    })
    Object.assign(memberForm, {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      role: 'EMPLOYEE',
    })
    showForm.value = false
    notice.value = 'Le membre a été associé à cette entreprise.'
    await loadCompanyMembers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function updateCompanyMember(
  member: CompanyMember,
  change: { role?: CompanyMembershipRole; status?: CompanyMembershipStatus },
): Promise<void> {
  savingId.value = member.id
  errorMessage.value = ''
  try {
    await api.request(`/companies/members/${member.id}`, {
      method: 'PATCH',
      body: change,
    })
    notice.value = change.role
      ? 'Le rôle du membre a été mis à jour.'
      : 'Le statut du membre a été mis à jour.'
    await loadCompanyMembers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

async function createUser(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const { avatarDataUrl, ...userInput } = form
    await api.request('/users', {
      method: 'POST',
      body: { ...userInput, ...(avatarDataUrl ? { avatarDataUrl } : {}) },
    })
    Object.assign(form, { firstName: '', lastName: '', email: '', password: '', avatarDataUrl: '', role: 'EMPLOYEE' })
    if (photoInput.value) photoInput.value.value = ''
    notice.value = 'Le compte employé a été créé.'
    showForm.value = false
    await loadUsers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }

  async function handlePhotoSelection(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (!file) return

    errorMessage.value = ''
    try {
      form.avatarDataUrl = await createAvatarDataUrl(file)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'La photo n’a pas pu être préparée.'
      if (photoInput.value) photoInput.value.value = ''
    }
  }

  function removePhoto(): void {
    form.avatarDataUrl = ''
    if (photoInput.value) photoInput.value.value = ''
  }

  async function createAvatarDataUrl(file: File): Promise<string> {
    const supportedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!supportedTypes.includes(file.type)) {
      throw new Error('Choisissez une image JPG, PNG ou WebP.')
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('La photo doit faire 5 Mo ou moins.')
    }

    const objectUrl = URL.createObjectURL(file)
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => {
        URL.revokeObjectURL(objectUrl)
        resolve(element)
      }
      element.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('Le fichier sélectionné ne peut pas être lu comme une image.'))
      }
      element.src = objectUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Impossible de préparer la photo sur cet appareil.')

    const cropSize = Math.min(image.naturalWidth, image.naturalHeight)
    const cropX = (image.naturalWidth - cropSize) / 2
    const cropY = (image.naturalHeight - cropSize) / 2
    context.drawImage(image, cropX, cropY, cropSize, cropSize, 0, 0, 256, 256)

    let photo: Blob | null = null
    for (const quality of [0.82, 0.72, 0.62, 0.52, 0.42]) {
      photo = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', quality)
      })
      if (photo && photo.size <= 55 * 1024) break
    }
    if (!photo || photo.size > 55 * 1024) {
      throw new Error('Cette photo est trop détaillée. Choisissez une autre image.')
    }

    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result)
        else reject(new Error('La photo n’a pas pu être préparée.'))
      }
      reader.onerror = () => reject(new Error('La photo n’a pas pu être lue.'))
      reader.readAsDataURL(photo)
    })
  }
}

async function changeRole(id: string, role: UserRole): Promise<void> {
  savingId.value = id
  errorMessage.value = ''
  try {
    await api.request(`/users/${id}`, { method: 'PATCH', body: { role } })
    notice.value = 'Le rôle a été mis à jour.'
    await loadUsers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

async function toggleActive(account: UserAccount): Promise<void> {
  savingId.value = account.id
  errorMessage.value = ''
  try {
    await api.request(`/users/${account.id}`, {
      method: 'PATCH',
      body: { isActive: !account.isActive },
    })
    notice.value = account.isActive ? 'Le compte a été désactivé.' : 'Le compte a été réactivé.'
    await loadUsers()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

function togglePasswordReset(id: string): void {
  passwordResetId.value = passwordResetId.value === id ? '' : id
  temporaryPassword.value = ''
}

async function resetPassword(id: string): Promise<void> {
  savingId.value = id
  errorMessage.value = ''
  try {
    await api.request(`/users/${id}/password`, {
      method: 'PATCH',
      body: { newPassword: temporaryPassword.value },
    })
    passwordResetId.value = ''
    temporaryPassword.value = ''
    notice.value = 'Le mot de passe temporaire a été défini. Communiquez-le à l’employé de manière sécurisée.'
    noticeKind.value = 'success'
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    savingId.value = ''
  }
}

onMounted(loadPage)
</script>
