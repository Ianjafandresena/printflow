<template>
  <div class="auth-card">
    <div class="auth-heading">
      <span class="auth-overline">WAVOLUTION</span>
      <h2>Administration plateforme</h2>
      <p>Connectez-vous avec un compte plateforme explicitement provisionné.</p>
    </div>

    <form class="auth-form" @submit.prevent="submit">
      <label for="email">Adresse e-mail</label>
      <input id="email" v-model.trim="email" type="email" autocomplete="username" required />
      <label for="password">Mot de passe</label>
      <PasswordInput id="password" v-model="password" autocomplete="current-password" required />
      <p v-if="errorMessage" class="form-alert" role="alert">{{ errorMessage }}</p>
      <button class="auth-submit" type="submit" :disabled="pending">
        {{ pending ? 'Connexion…' : 'Ouvrir la console' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { getApiErrorMessage } from '~/utils/auth-error'

definePageMeta({ layout: 'auth', public: true })
useHead({ title: 'Administration Wavolution | PrintFlow' })

const api = useApi()
const email = ref('')
const password = ref('')
const pending = ref(false)
const errorMessage = ref('')

async function submit(): Promise<void> {
  pending.value = true
  errorMessage.value = ''
  try {
    await api.request('/platform/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await navigateTo('/plateforme')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    pending.value = false
  }
}
</script>
