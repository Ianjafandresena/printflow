export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE'

export interface AuthenticatedUser {
  id: string
  email: string
  firstName: string
  lastName: string
  avatarDataUrl?: string | null
  role: UserRole
  requiresCompanyContext?: boolean
}
