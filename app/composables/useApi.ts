export type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export interface ApiOptions {
  method?: ApiMethod
  body?: unknown
  query?: Record<string, string | number | undefined>
}

export function useApi() {
  const config = useRuntimeConfig()
  const serverHeaders = import.meta.server
    ? useRequestHeaders(['cookie'])
    : undefined

  function request<T>(path: string, options: ApiOptions = {}): Promise<T> {
    return $fetch<T>(path, {
      baseURL: config.public.apiBaseUrl,
      credentials: 'include',
      headers: serverHeaders,
      ...options,
    })
  }

  return { request }
}
