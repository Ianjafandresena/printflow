import { getApiErrorMessage } from '~/utils/auth-error'

interface StoreLogoResponse {
  logoDataUrl: string | null
}

export function useStoreBranding() {
  const logoDataUrl = useState<string | null>('store-logo-data-url', () => null)
  const errorMessage = useState<string>('store-logo-error', () => '')
  const api = useApi()

  async function refreshLogo(): Promise<void> {
    errorMessage.value = ''
    try {
      const response = await api.request<StoreLogoResponse>('/store-settings/logo')
      logoDataUrl.value = response.logoDataUrl
    } catch (error) {
      errorMessage.value = getApiErrorMessage(error)
    }
  }

  async function saveLogo(imageDataUrl: string): Promise<void> {
    errorMessage.value = ''
    try {
      const response = await api.request<StoreLogoResponse>('/store-settings/logo', {
        method: 'PATCH',
        body: { logoDataUrl: imageDataUrl },
      })
      logoDataUrl.value = response.logoDataUrl
    } catch (error) {
      errorMessage.value = getApiErrorMessage(error)
      throw error
    }
  }

  async function removeLogo(): Promise<void> {
    errorMessage.value = ''
    try {
      await api.request<StoreLogoResponse>('/store-settings/logo', {
        method: 'DELETE',
      })
      logoDataUrl.value = null
    } catch (error) {
      errorMessage.value = getApiErrorMessage(error)
      throw error
    }
  }

  return { logoDataUrl, errorMessage, refreshLogo, saveLogo, removeLogo }
}
