<template>
  <div class="auth-card">
    <div class="auth-heading">
      <span class="auth-overline">SÉCURITÉ DU COMPTE</span>
      <h2>Nouveau mot de passe</h2>
      <p>Choisissez un nouveau mot de passe d’au moins 10 caractères.</p>
    </div>

    <p v-if="!mounted" class="data-message">Vérification du lien…</p>
    <form v-else-if="token && !updated" class="auth-form" @submit.prevent="submit">
      <label for="password">Nouveau mot de passe</label>
      <PasswordInput id="password" v-model="password" autocomplete="new-password" :minlength="10" :maxlength="72" required />
      <label for="confirmation">Confirmer le mot de passe</label>
      <PasswordInput id="confirmation" v-model="confirmation" autocomplete="new-password" :minlength="10" :maxlength="72" required />
      <p v-if="errorMessage" class="form-alert" role="alert">{{ errorMessage }}</p>
      <button class="auth-submit" type="submit" :disabled="pending">
        {{ pending ? 'Mise à jour…' : 'Réinitialiser le mot de passe' }}
      </button>
    </form>
    <div v-else-if="updated" class="registration-success" role="status">
      Votre mot de passe a été modifié. Les sessions précédentes ont été révoquées.
    </div>
    <p v-else class="form-alert" role="alert">
      Ce lien est absent ou invalide. Demandez un nouveau lien de réinitialisation.
    </p>

    <p class="auth-switch">
      <NuxtLink to="/connexion">Retour à la connexion</NuxtLink>
      <span v-if="mounted && !token"> · </span>
      <NuxtLink v-if="mounted && !token" to="/mot-de-passe-oublie">Demander un nouveau lien</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { getApiErrorMessage } from '~/utils/auth-error'

definePageMeta({ layout: 'auth', public: true })
useHead({
  title: 'Réinitialiser le mot de passe | PrintFlow',
  meta: [{ name: 'referrer', content: 'no-referrer' }],
})

const api = useApi()
const mounted = ref(false)
const token = ref('')
const password = ref('')
const confirmation = ref('')
const pending = ref(false)
const updated = ref(false)
const errorMessage = ref('')

onMounted(() => {
  token.value = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? ''
  mounted.value = true
})

async function submit(): Promise<void> {
  errorMessage.value = ''
  if (password.value !== confirmation.value) {
    errorMessage.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }

  pending.value = true
  try {
    await api.request('/auth/reset-password', {
      method: 'POST',
      body: { token: token.value, newPassword: password.value },
    })
    updated.value = true
    window.history.replaceState(null, '', window.location.pathname)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    pending.value = false
  }
}
</script>
