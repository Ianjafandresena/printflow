<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isCollapsed }">
    <button
      v-if="mobileMenuOpen"
      class="sidebar-backdrop"
      aria-label="Fermer le menu"
      @click="mobileMenuOpen = false"
    />
    <aside class="sidebar" :class="{ 'mobile-open': mobileMenuOpen }">
      <div class="sidebar-brand-row">
        <div
          v-if="auth.user.value?.requiresCompanyContext"
          ref="companySwitcher"
          class="company-switcher"
        >
          <button
            class="brand company-switcher-trigger"
            type="button"
            :aria-expanded="companySwitcherOpen"
            aria-haspopup="menu"
            @click="toggleCompanySwitcher"
          >
            <div class="brand-mark">
              <img
                v-if="companyContext.current.value?.company.logoDataUrl"
                class="brand-logo"
                :src="companyContext.current.value.company.logoDataUrl"
                alt=""
              />
              <Building2 v-else :size="21" />
            </div>
            <div class="brand-copy">
              <strong>{{ companyContext.current.value?.company.name ?? 'PrintFlow' }}</strong>
              <span>{{ companyContext.current.value ? 'Changer d’entreprise' : 'Choisir une entreprise' }}</span>
            </div>
            <ChevronDown class="company-switcher-chevron" :size="15" />
          </button>
          <div v-if="companySwitcherOpen" class="company-switcher-menu" role="menu">
            <div v-if="companySwitcherError" class="company-switcher-error" role="status">
              {{ companySwitcherError }}
            </div>
            <button
              v-for="membership in companyMemberships"
              :key="membership.id"
              class="company-switcher-option"
              type="button"
              role="menuitem"
              :disabled="switchingCompany"
              @click="switchCompany(membership)"
            >
              <span>{{ membership.companyName }}</span>
              <small>{{ companyRoleLabels[membership.role] }}</small>
            </button>
            <NuxtLink
              class="company-switcher-all"
              to="/entreprises"
              role="menuitem"
              @click="closeCompanySwitcher"
            >
              Voir toutes mes entreprises
            </NuxtLink>
          </div>
        </div>
        <NuxtLink v-else to="/" class="brand" @click="closeMobileMenu">
          <div class="brand-mark">
            <img v-if="branding.logoDataUrl.value" class="brand-logo" :src="branding.logoDataUrl.value" alt="" />
            <Printer v-else :size="21" stroke-width="2.4" />
          </div>
          <div class="brand-copy">
            <strong>PrintFlow</strong>
            <span>Gestion commerciale</span>
          </div>
        </NuxtLink>
        <button
          class="desktop-sidebar-toggle"
          :aria-label="isCollapsed ? 'Déployer la barre latérale' : 'Rétracter la barre latérale'"
          :title="isCollapsed ? 'Déployer la barre latérale' : 'Rétracter la barre latérale'"
          @click="isCollapsed = !isCollapsed"
        >
          <PanelLeftOpen v-if="isCollapsed" :size="20" />
          <PanelLeftClose v-else :size="20" />
          <span>{{ isCollapsed ? 'Déployer' : 'Rétracter' }}</span>
        </button>
      </div>

      <nav class="nav" aria-label="Navigation principale">
        <template v-for="section in navigationSections" :key="section.label">
          <span class="nav-label">{{ section.label }}</span>
          <template v-for="item in section.items" :key="item.label">
            <button
              v-if="item.children"
              class="nav-item nav-group-toggle"
              type="button"
              :aria-expanded="isNavigationGroupOpen(item)"
              :class="{ 'router-link-active': isNavigationGroupActive(item) }"
              :title="isCollapsed ? item.label : undefined"
              @click="toggleNavigationGroup(item)"
            >
              <component :is="item.icon" :size="19" />
              <span class="nav-text">{{ item.label }}</span>
              <ChevronRight class="nav-group-chevron" :class="{ expanded: isNavigationGroupOpen(item) }" :size="15" />
            </button>
            <NuxtLink
              v-else
              :to="item.to!"
              class="nav-item"
              :title="isCollapsed ? item.label : undefined"
              @click="closeMobileMenu"
            >
              <component :is="item.icon" :size="19" />
              <span class="nav-text">{{ item.label }}</span>
            </NuxtLink>
            <div v-if="item.children && isNavigationGroupOpen(item)" class="nav-submenu">
              <NuxtLink
                v-for="child in item.children"
                :key="child.to"
                :to="child.to"
                class="nav-item nav-subitem"
                active-class="nav-child-active"
                exact-active-class="nav-child-active"
                :class="{ 'router-link-active': route.fullPath === child.to }"
                :title="isCollapsed ? child.label : undefined"
                @click="closeMobileMenu"
              >
                <component :is="child.icon" :size="17" />
                <span class="nav-text">{{ child.label }}</span>
              </NuxtLink>
            </div>
          </template>
        </template>
      </nav>

      <div class="sidebar-user">
        <div class="avatar" :title="fullName">
          <img v-if="auth.user.value?.avatarDataUrl" :src="auth.user.value.avatarDataUrl" alt="" />
          <template v-else>{{ initials }}</template>
        </div>
        <div class="user-meta">
          <strong>{{ fullName }}</strong>
          <span>{{ displayRole }}</span>
        </div>
        <button class="icon-button logout-button" aria-label="Se déconnecter" title="Se déconnecter" @click="logout">
          <LogOut :size="17" />
        </button>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <button class="menu-button" aria-label="Ouvrir le menu" @click="mobileMenuOpen = true">
          <Menu :size="21" />
        </button>
        <div ref="globalSearchContainer" class="search global-search">
          <Search :size="18" />
          <input
            ref="globalSearchInput"
            v-model="globalSearchQuery"
            type="search"
            placeholder="Rechercher un employé, produit, fournisseur…"
            aria-label="Recherche globale"
            role="combobox"
            aria-autocomplete="list"
            aria-controls="global-search-results"
            :aria-expanded="globalSearchOpen"
            :aria-activedescendant="globalSearchResults[activeGlobalSearchIndex] ? `global-search-option-${activeGlobalSearchIndex}` : undefined"
            @focus="globalSearchOpen = true"
            @input="scheduleGlobalSearch"
            @keydown="handleGlobalSearchKeydown"
          />
          <kbd>⌘ K</kbd>
          <div
            v-if="globalSearchOpen && globalSearchQuery.trim().length >= 1"
            id="global-search-results"
            class="global-search-results"
            role="listbox"
          >
            <p v-if="globalSearchLoading" class="global-search-message">Recherche…</p>
            <p v-else-if="globalSearchError" class="global-search-message is-error">{{ globalSearchError }}</p>
            <template v-else-if="globalSearchResults.length">
              <button
                v-for="(suggestion, index) in globalSearchResults"
                :key="`${suggestion.kind}-${suggestion.id}`"
                :id="`global-search-option-${index}`"
                type="button"
                class="global-search-result"
                :class="{ 'is-active': index === activeGlobalSearchIndex }"
                role="option"
                :aria-selected="index === activeGlobalSearchIndex"
                @mouseenter="activeGlobalSearchIndex = index"
                @click="selectGlobalSearchResult(suggestion)"
              >
                <span class="global-search-result-icon">
                  <Package v-if="suggestion.kind === 'product'" :size="16" />
                  <Truck v-else-if="suggestion.kind === 'supplier'" :size="16" />
                  <Users v-else-if="suggestion.kind === 'member'" :size="16" />
                  <Search v-else :size="16" />
                </span>
                <span class="global-search-result-copy">
                  <strong>{{ suggestion.label }}</strong>
                  <small>{{ suggestion.detail }}</small>
                </span>
                <span class="global-search-result-kind">{{ searchKindLabels[suggestion.kind] }}</span>
              </button>
            </template>
            <p v-else class="global-search-message">Aucun résultat. Essayez un autre terme.</p>
          </div>
        </div>
        <div class="topbar-actions">
          <div ref="stockAlertMenu" class="stock-alert-menu">
            <button
              class="icon-button notification"
              type="button"
              :aria-label="stockAlertCount ? `Alertes de stock, ${stockAlertCount} active(s)` : 'Alertes de stock'"
              aria-haspopup="dialog"
              :aria-expanded="stockAlertPanelOpen"
              @click="toggleStockAlertPanel"
            >
              <Bell :size="19" />
              <span v-if="stockAlertCount" class="stock-alert-count">{{ stockAlertCount > 99 ? '99+' : stockAlertCount }}</span>
            </button>
            <section v-if="stockAlertPanelOpen" class="stock-alert-popover" role="dialog" aria-label="Alertes de stock">
              <header>
                <div><strong>Alertes de stock</strong><small>Produits au seuil minimum ou en rupture</small></div>
                <button class="stock-alert-refresh" type="button" :disabled="stockAlertLoading" aria-label="Actualiser les alertes" @click="refreshStockAlerts">
                  <RefreshCw :size="15" />
                </button>
              </header>
              <p v-if="stockAlertError" class="stock-alert-message is-error" role="status">{{ stockAlertError }}</p>
              <p v-else-if="stockAlertLoading && !stockAlertRows.length" class="stock-alert-message">Chargement des alertes…</p>
              <p v-else-if="!stockAlertRows.length" class="stock-alert-message">Aucun produit n’a atteint son seuil pour le dépôt principal.</p>
              <ul v-else class="stock-alert-list">
                <li v-for="item in stockAlertRows" :key="item.id">
                  <span class="stock-alert-indicator" :class="{ critical: item.status === 'out' }" />
                  <span class="stock-alert-item-copy"><strong>{{ item.name }}</strong><small>{{ item.sku }} · seuil {{ formatStockQuantity(item.minimumStock) }}</small></span>
                  <strong class="stock-alert-quantity">{{ formatStockQuantity(item.quantity) }}</strong>
                </li>
              </ul>
              <NuxtLink class="stock-alert-all" to="/gestion-stock/alertes" @click="stockAlertPanelOpen = false">Voir toutes les alertes <ArrowRight :size="14" /></NuxtLink>
            </section>
          </div>
          <button
            class="icon-button theme-toggle"
            type="button"
            :aria-label="isDark ? 'Activer le thème clair' : 'Activer le thème sombre'"
            :title="isDark ? 'Thème clair' : 'Thème sombre'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" :size="19" />
            <Moon v-else :size="19" />
          </button>
          <div ref="profileMenu" class="profile-menu">
            <button
              class="profile-button"
              type="button"
              aria-label="Ouvrir le menu du compte"
              aria-haspopup="menu"
              :aria-expanded="profileMenuOpen"
              @click="profileMenuOpen = !profileMenuOpen"
            >
              <span class="avatar small">
                <img v-if="auth.user.value?.avatarDataUrl" :src="auth.user.value.avatarDataUrl" alt="" />
                <template v-else>{{ initials }}</template>
              </span>
              <ChevronDown :size="15" />
            </button>
            <div v-if="profileMenuOpen" class="profile-dropdown" role="menu">
              <div class="profile-dropdown-user">
                <strong>{{ fullName }}</strong>
                <span>{{ auth.user.value?.email }}</span>
              </div>
              <NuxtLink class="profile-menu-item" to="/parametres" role="menuitem" @click="closeProfileMenu">
                <Settings :size="16" /> Paramètres
              </NuxtLink>
              <button class="profile-menu-item logout-menu-item" type="button" role="menuitem" @click="logout">
                <LogOut :size="16" /> Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <div class="content">
        <slot />
      </div>
    </main>
    <GuidedTourOverlay />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Bell,
  Banknote,
  Building2,
  BookOpen,
  Boxes,
  ArrowRight,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardList,
  ClipboardCheck,
  ChevronRight,
  FileText,
  History,
  LogOut,
  Menu,
  Moon,
  Package,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Printer,
  RefreshCw,
  Search,
  ScrollText,
  Settings,
  ShoppingCart,
  Sun,
  Tags,
  TriangleAlert,
  Truck,
  Users,
} from 'lucide-vue-next'
import type { UserRole } from '~/types/auth'
import type { CompanyRole } from '~/composables/useCompanyContext'
import type { CompanyMembershipSelection } from '~/composables/useAuth'
import { getApiErrorMessage, isUnauthorizedError } from '~/utils/auth-error'
import type { Component } from 'vue'

interface NavigationChild {
  label: string
  to: string
  icon: Component
  roles?: Array<UserRole | CompanyRole>
}

interface NavigationItem {
  label: string
  to?: string
  icon: Component
  roles?: Array<UserRole | CompanyRole>
  children?: NavigationChild[]
}

interface NavigationSection {
  label: string
  items: NavigationItem[]
}

type GlobalSearchKind = 'product' | 'supplier' | 'member' | 'feature'

interface GlobalSearchResult {
  id: string
  kind: GlobalSearchKind
  label: string
  detail: string
  to: string
}

interface StockAlertItem {
  id: string
  sku: string
  name: string
  quantity: number
  minimumStock: number
  status: 'available' | 'low' | 'out'
}

interface StockAlertPage {
  items: StockAlertItem[]
  total: number
}

const auth = useAuth()
const companyContext = useCompanyContext()
const branding = useStoreBranding()
const api = useApi()
const { theme, isDark, toggleTheme } = useTheme()
const route = useRoute()
const isCollapsed = useCookie<boolean>('sidebar-collapsed', { default: () => false })
const mobileMenuOpen = ref(false)
const profileMenuOpen = ref(false)
const openNavigationGroup = ref<string | null>(null)
const profileMenu = ref<HTMLElement | null>(null)
const companySwitcher = ref<HTMLElement | null>(null)
const companySwitcherOpen = ref(false)
const companySwitcherError = ref('')
const switchingCompany = ref(false)
const companyMemberships = ref<CompanyMembershipSelection[]>([])
const globalSearchContainer = ref<HTMLElement | null>(null)
const globalSearchInput = ref<HTMLInputElement | null>(null)
const stockAlertMenu = ref<HTMLElement | null>(null)
const globalSearchQuery = ref('')
const globalSearchOpen = ref(false)
const globalSearchLoading = ref(false)
const globalSearchError = ref('')
const globalSearchResultsData = ref<GlobalSearchResult[]>([])
const activeGlobalSearchIndex = ref(0)
const stockAlertPanelOpen = ref(false)
const stockAlertLoading = ref(false)
const stockAlertError = ref('')
const stockAlertRows = ref<StockAlertItem[]>([])
const stockAlertCount = ref(0)
let globalSearchTimer: ReturnType<typeof setTimeout> | undefined
let stockAlertTimer: ReturnType<typeof setInterval> | undefined
let globalSearchRequestId = 0
let stockAlertRequestId = 0
const companyRoleLabels: Record<CompanyRole, string> = {
  OWNER: 'Propriétaire',
  COMPANY_ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}
const roleLabels: Record<UserRole, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Responsable',
  EMPLOYEE: 'Employé',
}
useHead(computed(() => ({ htmlAttrs: { 'data-theme': theme.value } })))

const fullName = computed(() => {
  const user = auth.user.value
  return user ? `${user.firstName} ${user.lastName}` : 'Utilisateur'
})
const displayRole = computed(() => {
  const companyRole = companyContext.current.value?.membership.role
  if (auth.user.value?.requiresCompanyContext) {
    return companyRole ? companyRoleLabels[companyRole] : 'Chargement…'
  }
  return roleLabels[auth.user.value?.role ?? 'EMPLOYEE']
})

function isNavigationGroupActive(item: NavigationItem): boolean {
  return Boolean(item.children?.some((child) => route.path === child.to.split('?')[0]))
}

function isNavigationGroupOpen(item: NavigationItem): boolean {
  return openNavigationGroup.value === null
    ? isNavigationGroupActive(item)
    : openNavigationGroup.value === item.label
}

function toggleNavigationGroup(item: NavigationItem): void {
  openNavigationGroup.value = isNavigationGroupOpen(item) ? '' : item.label
}
const initials = computed(() => {
  const user = auth.user.value
  return user ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase() : 'U'
})
const navigationSections = computed<NavigationSection[]>(() => {
  if (auth.user.value?.requiresCompanyContext) {
    const role = companyContext.current.value?.membership.role
    const managerRoles: CompanyRole[] = ['OWNER', 'COMPANY_ADMIN', 'MANAGER']
    return [
      {
        label: 'Espace',
        items: [
          { label: 'Tableau de bord', to: '/', icon: ChartNoAxesCombined },
          {
            label: 'Ventes',
            icon: ShoppingCart,
            children: [
              { label: 'Opérations', to: '/ventes?view=operations', icon: ShoppingCart },
              { label: 'Historique', to: '/ventes?view=history', icon: History },
            ],
          },
          {
            label: 'Produits',
            icon: Package,
            children: [
              { label: 'Catalogue', to: '/produits?view=operations', icon: Package },
              { label: 'Catégories', to: '/categories', icon: Tags, roles: managerRoles },
            ].filter((child) => !child.roles?.length || (role && child.roles.includes(role))),
          },
          {
            label: 'Gestion de stock',
            icon: Boxes,
            children: [
              { label: 'État des stocks', to: '/gestion-stock/etat', icon: PackageCheck },
              { label: 'Mouvements', to: '/gestion-stock/mouvements', icon: History, roles: managerRoles },
              { label: 'Inventaires', to: '/gestion-stock/inventaires', icon: ClipboardCheck, roles: managerRoles },
              { label: 'Alertes', to: '/gestion-stock/alertes', icon: TriangleAlert },
            ].filter((child) => !child.roles?.length || (role && child.roles.includes(role))),
          },
          ...(role && managerRoles.includes(role)
            ? [
                { label: 'Fournisseurs', to: '/fournisseurs', icon: Truck },
                {
                  label: 'Approvisionnements',
                  icon: ClipboardList,
                  children: [
                    { label: 'Besoins', to: '/approvisionnements?view=operations', icon: Package },
                    { label: 'Commandes', to: '/approvisionnements?view=history', icon: ClipboardList },
                    { label: 'Réceptions', to: '/receptions', icon: Truck },
                    { label: 'Factures fournisseurs', to: '/factures-fournisseurs', icon: FileText },
                    { label: 'Paiements fournisseurs', to: '/paiements-fournisseurs', icon: Banknote },
                    { label: 'Historique des achats', to: '/historique-achats', icon: History },
                  ],
                },
              ]
            : []),
          {
            label: 'Imprimerie',
            icon: Printer,
            children: [
              { label: 'Opérations', to: '/prestations?view=operations', icon: Printer },
              { label: 'Historique', to: '/prestations?view=history', icon: History, roles: managerRoles },
            ].filter((child) => !child.roles?.length || (role && child.roles.includes(role))),
          },
          {
            label: 'Caisse',
            icon: Banknote,
            children: [
              { label: 'Opérations', to: '/caisse?view=operations', icon: Banknote },
              { label: 'Historiques', to: '/caisse?view=history', icon: History, roles: managerRoles },
            ].filter((child) => !child.roles?.length || (role && child.roles.includes(role))),
          },
          ...(role && managerRoles.includes(role)
            ? [{ label: 'Membres et accès', to: '/employes', icon: Users }]
            : []),
          { label: 'Paramètres', to: '/parametres', icon: Settings },
        ],
      },
      { label: 'Aide', items: [{ label: 'Guide', to: '/guide', icon: BookOpen }] },
    ]
  }

  const role = auth.user.value?.role ?? 'EMPLOYEE'
  const managerRoles: UserRole[] = ['ADMIN', 'MANAGER']
  const adminRoles: UserRole[] = ['ADMIN']

  return [
    {
      label: 'Principal',
      items: [
        { label: 'Tableau de bord', to: '/', icon: ChartNoAxesCombined },
        {
          label: 'Ventes',
          icon: ShoppingCart,
          children: [
            { label: 'Opérations', to: '/ventes?view=operations', icon: ShoppingCart },
            { label: 'Historique', to: '/ventes?view=history', icon: History },
          ],
        },
        {
          label: 'Prestations',
          icon: Printer,
          children: [
            { label: 'Opérations', to: '/prestations?view=operations', icon: Printer },
            { label: 'Historique', to: '/prestations?view=history', icon: History },
          ],
        },
        {
          label: 'Caisse',
          icon: Banknote,
          children: [
            { label: 'Opérations', to: '/caisse/operations', icon: Banknote },
            {
              label: 'Historiques',
              to: '/caisse/historique',
              icon: History,
              roles: managerRoles,
            },
          ].filter((child) => !child.roles?.length || child.roles.includes(role)),
        },
      ],
    },
    {
      label: 'Gestion',
      items: [
        {
          label: 'Produits',
          icon: Package,
          children: [
            { label: 'Catalogue', to: '/produits?view=operations', icon: Package },
            { label: 'Catégories', to: '/categories', icon: Tags, roles: managerRoles },
          ].filter((child) => !child.roles?.length || child.roles.includes(role)),
        },
        {
          label: 'Gestion de stock',
          icon: Boxes,
          roles: managerRoles,
          children: [
            { label: 'État des stocks', to: '/gestion-stock/etat', icon: PackageCheck },
            { label: 'Mouvements', to: '/gestion-stock/mouvements', icon: History },
            { label: 'Inventaires', to: '/gestion-stock/inventaires', icon: ClipboardCheck },
            { label: 'Alertes', to: '/gestion-stock/alertes', icon: TriangleAlert },
          ],
        },
        { label: 'Employés', to: '/employes', icon: Users, roles: managerRoles },
        { label: 'Fournisseurs', to: '/fournisseurs', icon: PackageCheck, roles: managerRoles },
        {
          label: 'Approvisionnements',
          icon: ClipboardList,
          roles: managerRoles,
          children: [
            { label: 'Besoins', to: '/approvisionnements?view=operations', icon: Package },
            { label: 'Commandes', to: '/approvisionnements?view=history', icon: ClipboardList },
            { label: 'Réceptions', to: '/receptions', icon: Truck },
            { label: 'Factures fournisseurs', to: '/factures-fournisseurs', icon: FileText },
            { label: 'Paiements fournisseurs', to: '/paiements-fournisseurs', icon: Banknote },
            { label: 'Historique des achats', to: '/historique-achats', icon: History },
          ],
        },
      ].filter((item) => !item.roles?.length || item.roles.includes(role)),
    },
    {
      label: 'Système',
      items: [
        { label: 'Mes entreprises', to: '/entreprises', icon: Building2 },
        { label: 'Paramètres', to: '/parametres', icon: Settings, roles: adminRoles },
        { label: 'Journal d’activité', to: '/journal', icon: ScrollText, roles: adminRoles },
      ].filter((item) => !item.roles?.length || item.roles.includes(role)),
    },
    {
      label: 'Aide',
      items: [
        { label: 'Guide', to: '/guide', icon: BookOpen },
      ],
    },
  ]
})

const searchKindLabels: Record<GlobalSearchKind | 'feature', string> = {
  product: 'Produit',
  supplier: 'Fournisseur',
  member: 'Employé',
  feature: 'Menu',
}
const featureKeywords: Record<string, string> = {
  '/gestion-stock/alertes': 'rupture seuil stock bas réapprovisionnement',
  '/gestion-stock/inventaires': 'comptage physique écart régularisation stock',
  '/gestion-stock/mouvements': 'entrée sortie transfert historique opération',
  '/approvisionnements?view=operations': 'achat besoin commande réapprovisionnement',
  '/receptions': 'livraison réception achat fournisseur',
  '/employes': 'membre utilisateur compte accès équipe',
  '/produits?view=operations': 'catalogue article inventaire produit',
  '/fournisseurs': 'supplier partenaire achat',
}
const featureSuggestions = computed<GlobalSearchResult[]>(() => {
  const entries: GlobalSearchResult[] = []
  for (const section of navigationSections.value) {
    for (const item of section.items) {
      if (item.children?.length) {
        const destination = item.children[0].to
        entries.push({
          id: `menu-${destination}`,
          kind: 'feature',
          label: item.label,
          detail: section.label,
          to: destination,
        })
        for (const child of item.children) {
          entries.push({
            id: `menu-${child.to}`,
            kind: 'feature',
            label: child.label,
            detail: item.label,
            to: child.to,
          })
        }
      } else if (item.to) {
        entries.push({
          id: `menu-${item.to}`,
          kind: 'feature',
          label: item.label,
          detail: section.label,
          to: item.to,
        })
      }
    }
  }
  return entries
})
function normalizeSearchText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
}
const matchedFeatureSuggestions = computed(() => {
  const query = normalizeSearchText(globalSearchQuery.value.trim())
  if (query.length < 1) return []
  return featureSuggestions.value
    .filter((entry) => {
      const path = entry.to.split('?')[0]
      return normalizeSearchText(`${entry.label} ${entry.detail} ${featureKeywords[entry.to] ?? featureKeywords[path] ?? ''}`)
        .includes(query)
    })
    .slice(0, 5)
})
const globalSearchResults = computed(() => {
  const all = [...matchedFeatureSuggestions.value, ...globalSearchResultsData.value]
  return all.slice(0, 10)
})

watch(
  () => route.path,
  () => {
    const activeGroup = navigationSections.value
      .flatMap((section) => section.items)
      .find((item) => item.children && isNavigationGroupActive(item))
    openNavigationGroup.value = activeGroup?.label ?? ''
  },
  { immediate: true },
)

watch(
  () => companyContext.current.value?.company.id,
  (companyId, previousId) => {
    if (!companyId || !previousId || companyId === previousId) return
    stockAlertRequestId += 1
    stockAlertRows.value = []
    stockAlertCount.value = 0
    void refreshStockAlerts()
  },
)

function closeMobileMenu(): void {
  mobileMenuOpen.value = false
}

function closeProfileMenu(): void {
  profileMenuOpen.value = false
}

function formatStockQuantity(value: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 }).format(value)
}

async function performGlobalSearch(): Promise<void> {
  const query = globalSearchQuery.value.trim()
  const requestId = ++globalSearchRequestId
  if (query.length < 2) {
    globalSearchResultsData.value = []
    globalSearchError.value = ''
    globalSearchLoading.value = false
    return
  }
  globalSearchLoading.value = true
  globalSearchError.value = ''
  try {
    const results = await api.request<GlobalSearchResult[]>(`/search?q=${encodeURIComponent(query)}`)
    if (requestId === globalSearchRequestId) globalSearchResultsData.value = results
  } catch (error) {
    if (requestId === globalSearchRequestId) globalSearchError.value = getApiErrorMessage(error)
  } finally {
    if (requestId === globalSearchRequestId) globalSearchLoading.value = false
  }
}

function scheduleGlobalSearch(): void {
  globalSearchOpen.value = true
  activeGlobalSearchIndex.value = 0
  globalSearchResultsData.value = []
  globalSearchError.value = ''
  if (globalSearchTimer) clearTimeout(globalSearchTimer)
  globalSearchLoading.value = globalSearchQuery.value.trim().length >= 2
  globalSearchTimer = setTimeout(() => { void performGlobalSearch() }, 250)
}

async function selectGlobalSearchResult(result: GlobalSearchResult): Promise<void> {
  globalSearchQuery.value = ''
  globalSearchResultsData.value = []
  globalSearchOpen.value = false
  await navigateTo(result.to)
}

function handleGlobalSearchKeydown(event: KeyboardEvent): void {
  if (!globalSearchOpen.value || !globalSearchResults.value.length) {
    if (event.key === 'Escape') globalSearchOpen.value = false
    return
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeGlobalSearchIndex.value = (activeGlobalSearchIndex.value + 1) % globalSearchResults.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeGlobalSearchIndex.value = (activeGlobalSearchIndex.value - 1 + globalSearchResults.value.length) % globalSearchResults.value.length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const selected = globalSearchResults.value[activeGlobalSearchIndex.value]
    if (selected) void selectGlobalSearchResult(selected)
  } else if (event.key === 'Escape') {
    globalSearchOpen.value = false
  }
}

async function refreshStockAlerts(): Promise<void> {
  const requestId = ++stockAlertRequestId
  stockAlertLoading.value = true
  stockAlertError.value = ''
  try {
    const response = await api.request<StockAlertPage>('/stock/alerts?page=1&pageSize=8')
    if (requestId !== stockAlertRequestId) return
    stockAlertRows.value = response.items
    stockAlertCount.value = response.total
    if (!stockAlertTimer) stockAlertTimer = setInterval(() => { void refreshStockAlerts() }, 15_000)
  } catch (error) {
    if (requestId !== stockAlertRequestId) return
    stockAlertError.value = getApiErrorMessage(error)
    if (stockAlertTimer) clearInterval(stockAlertTimer)
    stockAlertTimer = undefined
  } finally {
    if (requestId === stockAlertRequestId) stockAlertLoading.value = false
  }
}

async function toggleStockAlertPanel(): Promise<void> {
  stockAlertPanelOpen.value = !stockAlertPanelOpen.value
  if (stockAlertPanelOpen.value) await refreshStockAlerts()
}

function closeCompanySwitcher(): void {
  companySwitcherOpen.value = false
  companySwitcherError.value = ''
  closeMobileMenu()
}

async function toggleCompanySwitcher(): Promise<void> {
  companySwitcherOpen.value = !companySwitcherOpen.value
  companySwitcherError.value = ''
  if (!companySwitcherOpen.value || companyMemberships.value.length) return
  try {
    companyMemberships.value = await companyContext.listMemberships()
  } catch (error) {
    companySwitcherError.value = getApiErrorMessage(error)
  }
}

async function switchCompany(
  membership: CompanyMembershipSelection,
): Promise<void> {
  if (
    membership.companyId === companyContext.current.value?.company.id
  ) {
    closeCompanySwitcher()
    return
  }
  switchingCompany.value = true
  companySwitcherError.value = ''
  try {
    await companyContext.selectCompany(membership.id)
    companySwitcherOpen.value = false
    closeMobileMenu()
    await navigateTo('/')
  } catch (error) {
    companySwitcherError.value = getApiErrorMessage(error)
  } finally {
    switchingCompany.value = false
  }
}

function handleDocumentClick(event: MouseEvent): void {
  if (event.target instanceof Node && !profileMenu.value?.contains(event.target)) {
    closeProfileMenu()
  }
  if (event.target instanceof Node && !companySwitcher.value?.contains(event.target)) {
    companySwitcherOpen.value = false
  }
  if (event.target instanceof Node && !globalSearchContainer.value?.contains(event.target)) {
    globalSearchOpen.value = false
  }
  if (event.target instanceof Node && !stockAlertMenu.value?.contains(event.target)) {
    stockAlertPanelOpen.value = false
  }
}

function handleDocumentKeydown(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    globalSearchOpen.value = true
    globalSearchInput.value?.focus()
  }
  if (event.key === 'Escape') {
    closeProfileMenu()
    companySwitcherOpen.value = false
    globalSearchOpen.value = false
    stockAlertPanelOpen.value = false
  }
}

onMounted(() => {
  if (auth.user.value?.requiresCompanyContext) {
    if (!companyContext.current.value) {
      void companyContext.refreshCurrent()
    }
  } else {
    void branding.refreshLogo()
  }
  if (!route.path.startsWith('/plateforme')) void refreshStockAlerts()
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  if (globalSearchTimer) clearTimeout(globalSearchTimer)
  if (stockAlertTimer) clearInterval(stockAlertTimer)
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleDocumentKeydown)
})

async function logout(): Promise<void> {
  closeProfileMenu()
  if (auth.user.value?.requiresCompanyContext) {
    try {
      await api.request('/companies/logout', { method: 'POST' })
    } catch (error) {
      if (!isUnauthorizedError(error)) throw error
    }
    companyContext.clear()
  }
  await auth.logout()
  await navigateTo('/connexion')
}
</script>
