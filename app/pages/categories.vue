<template>
  <div>
    <PageHeading
      title="Catégories de produits"
      subtitle="Créez des catégories réutilisables dans le catalogue produit"
    >
      <template #actions>
        <NuxtLink class="secondary-button" to="/produits?view=operations">
          Retour au catalogue
        </NuxtLink>
        <button class="primary-button" type="button" @click="toggleForm">
          <Plus :size="17" /> {{ formOpen ? 'Fermer' : 'Nouvelle catégorie' }}
        </button>
      </template>
    </PageHeading>

    <InlineNotice :message="notice" kind="success" />
    <InlineNotice :message="errorMessage" kind="error" />

    <section v-if="formOpen" class="panel form-panel">
      <h2>{{ editingId ? 'Modifier la catégorie' : 'Ajouter une catégorie' }}</h2>
      <form class="business-form" @submit.prevent="saveCategory">
        <label>
          Nom de la catégorie
          <input
            v-model.trim="form.name"
            type="text"
            maxlength="80"
            required
            autofocus
          />
        </label>
        <div class="form-actions">
          <button class="primary-button" type="submit" :disabled="saving">
            {{ saving ? 'Enregistrement…' : editingId ? 'Enregistrer' : 'Créer la catégorie' }}
          </button>
          <button class="secondary-button" type="button" @click="resetForm">
            Annuler
          </button>
        </div>
      </form>
    </section>

    <section class="panel data-panel">
      <div class="panel-heading">
        <div>
          <h2>Catégories enregistrées</h2>
          <p>{{ filteredCategories.length }} catégorie(s) affichée(s) sur {{ categories.length }}</p>
        </div>
        <button class="filter-button" :disabled="loading" @click="loadCategories">
          <RefreshCw :size="15" /> Actualiser
        </button>
      </div>

      <div class="table-filters">
        <label>
          Rechercher
          <input v-model.trim="search" type="search" placeholder="Nom de catégorie…" />
        </label>
      </div>

      <div v-if="loading" class="data-message">Chargement des catégories…</div>
      <div v-else-if="filteredCategories.length === 0" class="empty-state">
        <Tags :size="28" />
        <strong>{{ categories.length ? 'Aucune catégorie trouvée' : 'Aucune catégorie créée' }}</strong>
        <span>
          {{ categories.length ? 'Essayez un autre terme de recherche.' : 'Créez une catégorie pour la réutiliser dans le catalogue.' }}
        </span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr><th>Catégorie</th><th>Créée le</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr v-for="category in filteredCategories" :key="category.id">
              <td><strong>{{ category.name }}</strong></td>
              <td>{{ formatDate(category.createdAt) }}</td>
              <td class="row-actions">
                <button class="table-action" type="button" @click="editCategory(category)">
                  Modifier
                </button>
                <button
                  class="table-action danger"
                  type="button"
                  :disabled="deletingId === category.id"
                  @click="deleteCategory(category)"
                >
                  {{ deletingId === category.id ? 'Suppression…' : 'Supprimer' }}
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
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Plus, RefreshCw, Tags } from 'lucide-vue-next'
import type { ProductCategory } from '~/types/domain'
import { getApiErrorMessage } from '~/utils/auth-error'
import { formatDate } from '~/utils/format'

useHead({ title: 'Catégories produits | PrintFlow' })

const api = useApi()
const { role: workspaceRole } = useWorkspaceRole()
const categories = ref<ProductCategory[]>([])
const loading = ref(true)
const saving = ref(false)
const deletingId = ref('')
const formOpen = ref(false)
const editingId = ref('')
const search = ref('')
const notice = ref('')
const errorMessage = ref('')
const form = reactive({ name: '' })
const canManage = computed(() =>
  ['OWNER', 'COMPANY_ADMIN', 'MANAGER', 'ADMIN'].includes(
    workspaceRole.value ?? '',
  ),
)
const filteredCategories = computed(() => {
  const term = search.value.toLocaleLowerCase()
  return categories.value.filter((category) =>
    category.name.toLocaleLowerCase().includes(term),
  )
})

async function loadCategories(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    categories.value = await api.request<ProductCategory[]>('/product-categories')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function resetForm(): void {
  formOpen.value = false
  editingId.value = ''
  form.name = ''
}

function toggleForm(): void {
  if (formOpen.value) resetForm()
  else {
    errorMessage.value = ''
    formOpen.value = true
  }
}

function editCategory(category: ProductCategory): void {
  errorMessage.value = ''
  editingId.value = category.id
  form.name = category.name
  formOpen.value = true
}

async function saveCategory(): Promise<void> {
  saving.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    if (editingId.value) {
      await api.request(`/product-categories/${editingId.value}`, {
        method: 'PATCH',
        body: { name: form.name },
      })
      notice.value = 'La catégorie a été modifiée.'
    } else {
      await api.request('/product-categories', {
        method: 'POST',
        body: { name: form.name },
      })
      notice.value = 'La catégorie a été créée.'
    }
    resetForm()
    await loadCategories()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function deleteCategory(category: ProductCategory): Promise<void> {
  if (!window.confirm(`Supprimer la catégorie « ${category.name} » ?`)) return
  deletingId.value = category.id
  errorMessage.value = ''
  notice.value = ''
  try {
    await api.request(`/product-categories/${category.id}`, { method: 'DELETE' })
    notice.value = 'La catégorie a été supprimée.'
    await loadCategories()
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    deletingId.value = ''
  }
}

function handleWorkspaceRole(role: string | null): void {
  if (role === null) return
  if (!canManage.value) {
    void navigateTo('/')
    return
  }
  void loadCategories()
}

watch(workspaceRole, handleWorkspaceRole)

onMounted(() => handleWorkspaceRole(workspaceRole.value))
</script>
