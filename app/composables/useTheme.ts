export function useTheme() {
  const theme = useCookie<'light' | 'dark'>('printflow-theme', {
    default: () => 'light',
    sameSite: 'lax',
  })

  const isDark = computed(() => theme.value === 'dark')

  function toggleTheme(): void {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  return { theme, isDark, toggleTheme }
}
