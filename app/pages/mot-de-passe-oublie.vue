<template>
  <div class="auth-card">
    <div class="auth-heading">
      <span class="auth-overline">RÉCUPÉRATION DU COMPTE</span>
      <h2>Mot de passe oublié ?</h2>
      <p>Indiquez l’adresse e-mail associée au compte. Si un compte actif existe, un lien de réinitialisation lui sera envoyé.</p>
    </div>

    <form v-if="!sent" class="auth-form" @submit.prevent="requestReset">
      <label for="email">Adresse e-mail</label>
      <input id="email" v-model.trim="email" type="email" autocomplete="email" placeholder="vous@entreprise.mg" required />
      <p v-if="errorMessage" class="form-alert" role="alert">{{ errorMessage }}</p>
      <button class="auth-submit" type="submit" :disabled="pending">
        {{ pending ? 'Envoi en cours…' : 'Envoyer le lien' }}
      </button>
    </form>

    <div v-else class="registration-success" role="status">
      {{ successMessage }}
    </div>

    <p class="auth-switch"><NuxtLink to="/connexion">Retour à la connexion</NuxtLink></p>
  </div>
</template>

<script setup lang="ts">
import { getApiErrorMessage } from '~/utils/auth-error'

definePageMeta({ layout: 'auth', public: true })
useHead({ title: 'Mot de passe oublié | PrintFlow' })

const api = useApi()
const email = ref('')
const pending = ref(false)
const sent = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function requestReset(): Promise<void> {
  pending.value = true
  errorMessage.value = ''
  try {
    const response = await api.request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email: email.value },
    })
    successMessage.value = response.message
    sent.value = true
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    pending.value = false
  }
}
</script>
