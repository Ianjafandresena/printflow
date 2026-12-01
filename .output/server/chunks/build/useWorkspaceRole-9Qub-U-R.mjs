import { b as useAuth, c as useCompanyContext } from '../virtual/entry.mjs';
import { computed } from 'vue';

// app/composables/useWorkspaceRole.ts
function useWorkspaceRole() {
	const auth = useAuth();
	const companyContext = useCompanyContext();
	return { role: computed(() => {
		if (auth.user.value?.requiresCompanyContext === true) return companyContext.current.value?.membership.role ?? null;
		return auth.user.value?.role ?? null;
	}) };
}

export { useWorkspaceRole as u };
//# sourceMappingURL=useWorkspaceRole-9Qub-U-R.mjs.map
