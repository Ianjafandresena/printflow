import { isUnauthorizedError } from '~/utils/auth-error'
import type { CompanyMembershipSelection } from '~/composables/useAuth'

export type CompanyRole = 'OWNER' | 'COMPANY_ADMIN' | 'MANAGER' | 'EMPLOYEE'

export interface CurrentCompanyContext {
  company: {
    id: string
    name: string
    logoDataUrl: string | null
  }
  membership: {
    id: string
    role: CompanyRole
  }
}

export function useCompanyContext() {
  const current = useState<CurrentCompanyContext | null>(
    'current-company-context',
    () => null,
  )
  const auth = useAuth()
  const api = useApi()

  async function refreshCurrent(): Promise<CurrentCompanyContext | null> {
    try {
      current.value = await api.request<CurrentCompanyContext>('/companies/current')
      return current.value
    } catch (error) {
      if (isUnauthorizedError(error)) {
        current.value = null
        return null
      }
      throw error
    }
  }

  async function listMemberships(): Promise<CompanyMembershipSelection[]> {
    return auth.listMemberships()
  }

  async function selectCompany(membershipId: string): Promise<void> {
    await auth.selectCompany(membershipId)
    await refreshCurrent()
  }

  async function updateLogo(logoDataUrl: string): Promise<void> {
    const response = await api.request<{ logoDataUrl: string }>(
      '/companies/current/logo',
      { method: 'PATCH', body: { logoDataUrl } },
    )
    if (current.value) current.value.company.logoDataUrl = response.logoDataUrl
  }

  async function removeLogo(): Promise<void> {
    await api.request<{ logoDataUrl: null }>('/companies/current/logo', {
      method: 'DELETE',
    })
    if (current.value) current.value.company.logoDataUrl = null
  }

  function clear(): void {
    current.value = null
  }

  return {
    current,
    refreshCurrent,
    listMemberships,
    selectCompany,
    updateLogo,
    removeLogo,
    clear,
  }
}
