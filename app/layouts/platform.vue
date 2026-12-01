<template>
  <div class="platform-shell">
    <header class="platform-header">
      <NuxtLink class="platform-brand" to="/plateforme">WAVOLUTION</NuxtLink>
      <span>Administration PrintFlow</span>
    </header>
    <main class="platform-content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.platform-shell {
  min-height: 100vh;
  background: var(--canvas);
}

.platform-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 32px;
  border-bottom: 1px solid var(--line);
  background: var(--canvas);
}

.platform-brand {
  color: var(--text);
  font-weight: 800;
  letter-spacing: 0.08em;
  text-decoration: none;
}

.platform-header span {
  color: var(--muted);
  font-size: 0.9rem;
}

.platform-content {
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 24px;
}

@media (max-width: 640px) {
  .platform-header {
    padding: 16px;
  }

  .platform-content {
    padding: 20px 14px;
  }
}
</style>
