import { isUnauthorizedError } from '~/utils/auth-error'

const companyWorkspaceRoots = [
  '/',
  '/ventes',
  '/prestations',
  '/produits',
  '/categories',
  '/caisse',
  '/fournisseurs',
  '/approvisionnements',
  '/receptions',
  '/factures-fournisseurs',
  '/paiements-fournisseurs',
  '/historique-achats',
  '/employes',
  '/parametres',
  '/guide',
  '/gestion-stock',
]

function isCompanyWorkspaceRoute(path: string): boolean {
  return companyWorkspaceRoots.some((root) =>
    root === '/'
      ? path === '/'
      : path === root || path.startsWith(`${root}/`),
  )
}

async function requireCompanyWorkspace(toPath: string) {
  if (toPath === '/entreprises') return

  const company = useCompanyContext()
  if (!company.current.value) {
    await company.refreshCurrent()
  }
  if (!company.current.value) return navigateTo('/entreprises')
  if (!isCompanyWorkspaceRoute(toPath)) return navigateTo('/')
}

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.meta.public) return

  const auth = useAuth()
  if (auth.user.value) {
    if (auth.user.value.requiresCompanyContext) {
      return requireCompanyWorkspace(to.path)
    }
    return
  }

  if (import.meta.server) {
    const cookie = useRequestHeaders(['cookie']).cookie
    if (!cookie) return navigateTo('/connexion')

    try {
      const config = useRuntimeConfig()
      const response = await $fetch<{ user: NonNullable<typeof auth.user.value> }>(
        '/auth/me',
        {
          baseURL: config.public.apiBaseUrl,
          headers: { cookie },
        },
      )
      auth.user.value = response.user
      if (response.user.requiresCompanyContext) {
        return requireCompanyWorkspace(to.path)
      }
      return
    } catch (error) {
      if (isUnauthorizedError(error)) return navigateTo('/connexion')
      throw error
    }
  }

  if (!(await auth.fetchCurrentUser())) return navigateTo('/connexion')
  if (auth.user.value?.requiresCompanyContext) {
    return requireCompanyWorkspace(to.path)
  }
})
