import { o as useState, u as useApi, g as getApiErrorMessage } from '../virtual/entry.mjs';

// app/composables/useStoreBranding.ts
function useStoreBranding() {
	const logoDataUrl = useState("store-logo-data-url", () => null);
	const errorMessage = useState("store-logo-error", () => "");
	const api = useApi();
	async function refreshLogo() {
		errorMessage.value = "";
		try {
			const response = await api.request("/store-settings/logo");
			logoDataUrl.value = response.logoDataUrl;
		} catch (error) {
			errorMessage.value = getApiErrorMessage(error);
		}
	}
	async function saveLogo(imageDataUrl) {
		errorMessage.value = "";
		try {
			const response = await api.request("/store-settings/logo", {
				method: "PATCH",
				body: { logoDataUrl: imageDataUrl }
			});
			logoDataUrl.value = response.logoDataUrl;
		} catch (error) {
			errorMessage.value = getApiErrorMessage(error);
			throw error;
		}
	}
	async function removeLogo() {
		errorMessage.value = "";
		try {
			await api.request("/store-settings/logo", { method: "DELETE" });
			logoDataUrl.value = null;
		} catch (error) {
			errorMessage.value = getApiErrorMessage(error);
			throw error;
		}
	}
	return {
		logoDataUrl,
		errorMessage,
		refreshLogo,
		saveLogo,
		removeLogo
	};
}

export { useStoreBranding as u };
//# sourceMappingURL=useStoreBranding-CU7xE_7K.mjs.map
