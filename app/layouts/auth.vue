<template>
  <main class="auth-layout">
    <section class="auth-promo">
      <NuxtLink to="/" class="brand auth-brand">
        <div class="brand-mark">
          <img v-if="branding.logoDataUrl.value" class="brand-logo" :src="branding.logoDataUrl.value" alt="" />
          <Printer v-else :size="21" stroke-width="2.4" />
        </div>
        <div><strong>PrintFlow</strong><span>Gestion commerciale</span></div>
      </NuxtLink>
      <div class="promo-copy">
        <div class="promo-badge"><ShieldCheck :size="15" /> Votre espace de gestion</div>
        <h1>Pilotez votre activité.<br /><span>Simplement.</span></h1>
        <p>Ventes, prestations et équipes réunies dans un seul espace sécurisé.</p>
        <div class="promo-features">
          <div><ChartNoAxesCombined :size="18" /><span>Suivez vos performances en temps réel</span></div>
          <div><Users :size="18" /><span>Retrouvez toute votre équipe au même endroit</span></div>
          <div><Cloud :size="18" /><span>Accédez à vos données où que vous soyez</span></div>
        </div>
      </div>
      <span class="promo-footer">MR Service · Plateforme de gestion</span>
    </section>
    <section class="auth-main">
      <div class="auth-card-wrap">
        <slot />
      </div>
      <p class="auth-legal">En continuant, vous acceptez les conditions d’utilisation de MR Service.</p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { ChartNoAxesCombined, Cloud, Printer, ShieldCheck, Users } from 'lucide-vue-next'

const branding = useStoreBranding()

onMounted(() => {
  void branding.refreshLogo()
})
</script>
