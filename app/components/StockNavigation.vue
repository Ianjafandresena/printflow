<template>
  <nav class="stock-subnav" aria-label="Sections de gestion de stock">
    <NuxtLink
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      :exact-active-class="item.to === '/gestion-stock' ? 'stock-tab-active' : undefined"
      active-class="stock-tab-active"
    >
      {{ item.label }}
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { CompanyRole } from '~/composables/useCompanyContext'

const auth = useAuth()
const companyContext = useCompanyContext()
const managerRoles: CompanyRole[] = ['OWNER', 'COMPANY_ADMIN', 'MANAGER']
const isManager = computed(() => {
  if (auth.user.value?.requiresCompanyContext) {
    const role = companyContext.current.value?.membership.role
    return Boolean(role && managerRoles.includes(role))
  }
  return ['ADMIN', 'MANAGER'].includes(auth.user.value?.role ?? '')
})

const items = computed(() => [
  { label: 'État des stocks', to: '/gestion-stock/etat' },
  ...(isManager.value
    ? [
        { label: 'Mouvements', to: '/gestion-stock/mouvements' },
        { label: 'Inventaires', to: '/gestion-stock/inventaires' },
      ]
    : []),
  { label: 'Alertes', to: '/gestion-stock/alertes' },
])
</script>

<style scoped>
.stock-subnav { display: flex; gap: 6px; overflow-x: auto; padding: 3px 1px 5px; }
.stock-subnav a { flex: 0 0 auto; border: 1px solid var(--line); border-radius: 8px; padding: 8px 11px; color: var(--muted); font-size: 11px; text-decoration: none; }
.stock-subnav a:hover, .stock-subnav a.stock-tab-active { border-color: #b7c9e8; background: #f0f5ff; color: #29569c; }
:global([data-theme="dark"]) .stock-subnav a { border-color: #2a384c; }
:global([data-theme="dark"]) .stock-subnav a:hover, :global([data-theme="dark"]) .stock-subnav a.stock-tab-active { border-color: #506b99; background: #1a2a43; color: #b8ceff; }
</style>
