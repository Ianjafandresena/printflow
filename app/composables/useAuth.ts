import type { AuthenticatedUser } from '~/types/auth'
import { isUnauthorizedError } from '~/utils/auth-error'

interface AuthResponse {
  user: AuthenticatedUser
}

export interface CompanyMembershipSelection {
  id: string
  companyId: string
  companyName: string
  role: 'OWNER' | 'COMPANY_ADMIN' | 'MANAGER' | 'EMPLOYEE'
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'REVOKED'
}

export function useAuth() {
  const user = useState<AuthenticatedUser | null>('authenticated-user', () => null)
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBaseUrl

  async function login(email: string, password: string): Promise<void> {
    const response = await $fetch<AuthResponse>('/auth/login', {
      baseURL,
      method: 'POST',
      credentials: 'include',
      body: { email, password },
    })
    user.value = response.user
  }

  async function register(input: {
    firstName: string
    lastName: string
    email: string
    companyName: string
    password: string
    passwordConfirmation: string
    termsAccepted: boolean
  }): Promise<void> {
    await $fetch<{ message: string }>('/auth/register', {
      baseURL,
      method: 'POST',
      credentials: 'include',
      body: input,
    })
  }

  async function listMemberships(): Promise<CompanyMembershipSelection[]> {
    const response = await $fetch<{ memberships: CompanyMembershipSelection[] }>(
      '/companies/mine',
      { baseURL, credentials: 'include' },
    )
    return response.memberships
  }

  async function selectCompany(membershipId: string): Promise<void> {
    await $fetch('/companies/select', {
      baseURL,
      method: 'POST',
      credentials: 'include',
      body: { membershipId },
    })
  }

  async function fetchCurrentUser(): Promise<boolean> {
    try {
      const response = await $fetch<AuthResponse>('/auth/me', {
        baseURL,
        credentials: 'include',
      })
      user.value = response.user
      return true
    } catch (error) {
      if (!isUnauthorizedError(error)) throw error
      user.value = null
      return false
    }
  }

  async function logout(): Promise<void> {
    await $fetch('/auth/logout', {
      baseURL,
      method: 'POST',
      credentials: 'include',
    })
    user.value = null
  }

  return {
    user,
    login,
    register,
    listMemberships,
    selectCompany,
    fetchCurrentUser,
    logout,
  }
}
