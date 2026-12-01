<template>
  <div class="auth-card">
    <div class="auth-heading">
      <span class="auth-overline">BON RETOUR</span>
      <h2>Connectez-vous</h2>
      <p>Entrez vos identifiants pour accéder à votre espace.</p>
    </div>

    <form class="auth-form" @submit.prevent="submit">
      <label for="email">Adresse e-mail</label>
      <input id="email" v-model.trim="email" type="email" autocomplete="email" placeholder="vous@entreprise.mg" required />

      <div class="label-row">
        <label for="password">Mot de passe</label>
        <NuxtLink class="forgot-password-link" to="/mot-de-passe-oublie">Mot de passe oublié ?</NuxtLink>
      </div>
      <PasswordInput id="password" v-model="password" autocomplete="current-password" placeholder="Votre mot de passe" required />

      <p v-if="errorMessage" class="form-alert" role="alert">{{ errorMessage }}</p>
      <button class="auth-submit" type="submit" :disabled="pending">
        {{ pending ? 'Connexion en cours…' : 'Se connecter' }}
        <ArrowRight v-if="!pending" :size="17" />
      </button>
    </form>

    <p class="auth-switch">Vous n’avez pas encore de compte ? <NuxtLink to="/inscription">Créer un compte</NuxtLink></p>
    <div class="auth-security"><LockKeyhole :size="14" /> Connexion sécurisée et chiffrée</div>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, LockKeyhole } from 'lucide-vue-next'
import { getApiErrorMessage } from '~/utils/auth-error'

definePageMeta({ layout: 'auth', public: true })
useHead({ title: 'Connexion | PrintFlow' })

const auth = useAuth()
const email = ref('')
const password = ref('')
const pending = ref(false)
const errorMessage = ref('')

async function submit(): Promise<void> {
  pending.value = true
  errorMessage.value = ''
  try {
    await auth.login(email.value, password.value)
    const memberships = await auth.listMemberships()
    if (memberships.length > 0) {
      await navigateTo('/entreprises')
    } else if (auth.user.value?.requiresCompanyContext) {
      errorMessage.value = 'Aucune appartenance entreprise active. Contactez le propriétaire de votre entreprise.'
    } else {
      await navigateTo('/')
    }
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    pending.value = false
  }
}
</script>
