import { computed } from 'vue'
import type { UserRole } from '~/types/auth'
import { useAuth } from '~/composables/useAuth'
import { useCompanyContext, type CompanyRole } from '~/composables/useCompanyContext'

export type WorkspaceRole = UserRole | CompanyRole

export function useWorkspaceRole() {
  const auth = useAuth()
  const companyContext = useCompanyContext()
  const role = computed<WorkspaceRole | null>(() => {
    if (auth.user.value?.requiresCompanyContext === true) {
      return companyContext.current.value?.membership.role ?? null
    }
    return auth.user.value?.role ?? null
  })

  return { role }
}
