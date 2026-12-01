function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isUnauthorizedError(error: unknown): boolean {
  return (
    isRecord(error) &&
    (error.statusCode === 401 || error.status === 401)
  )
}

export function getApiErrorMessage(error: unknown): string {
  if (
    error instanceof TypeError ||
    (isRecord(error) &&
      error.cause instanceof TypeError &&
      typeof error.statusCode !== 'number' &&
      typeof error.status !== 'number')
  ) {
    return 'Impossible de joindre le serveur API. Vérifiez qu’il est démarré et que NUXT_PUBLIC_API_BASE_URL indique la bonne adresse.'
  }

  if (isRecord(error) && isRecord(error.data)) {
    const message = error.data.message
    if (typeof message === 'string') return message
    if (Array.isArray(message)) {
      return message.filter((item): item is string => typeof item === 'string').join(' ')
    }
  }
  return 'Une erreur est survenue. Veuillez réessayer.'
}
