<template>
  <div class="auth-card">
    <div class="auth-heading">
      <span class="auth-overline">PRINTFLOW</span>
      <h2>Créer votre compte</h2>
      <p>Votre compte propriétaire et votre première entreprise seront créés ensemble.</p>
    </div>

    <form class="auth-form" @submit.prevent="submit">
      <div class="auth-name-fields">
        <div>
          <label for="firstName">Prénom</label>
          <input id="firstName" v-model.trim="firstName" autocomplete="given-name" placeholder="Votre prénom" maxlength="80" required />
        </div>
        <div>
          <label for="lastName">Nom</label>
          <input id="lastName" v-model.trim="lastName" autocomplete="family-name" placeholder="Votre nom" maxlength="80" required />
        </div>
      </div>
      <label for="email">Adresse e-mail</label>
      <input id="email" v-model.trim="email" type="email" autocomplete="email" placeholder="vous@entreprise.mg" required />

      <label for="companyName">Nom de l’entreprise</label>
      <input id="companyName" v-model.trim="companyName" autocomplete="organization" maxlength="120" placeholder="Nom de votre entreprise" required />

      <label for="password">Mot de passe</label>
      <PasswordInput id="password" v-model="password" autocomplete="new-password" :minlength="10" :maxlength="72" placeholder="10 caractères minimum" required />
      <span class="field-hint">Utilisez au moins 10 caractères.</span>

      <label for="passwordConfirmation">Retaper le mot de passe</label>
      <PasswordInput id="passwordConfirmation" v-model="passwordConfirmation" autocomplete="new-password" :minlength="10" :maxlength="72" placeholder="Confirmez votre mot de passe" required />
      <span v-if="passwordConfirmation && password !== passwordConfirmation" class="field-hint form-alert">Les mots de passe ne correspondent pas.</span>

      <label class="terms-checkbox" :class="{ 'is-checked': termsAccepted }">
        <input v-model="termsAccepted" type="checkbox" required />
        <span class="terms-checkbox-control" aria-hidden="true">
          <Check v-if="termsAccepted" :size="14" :stroke-width="3" />
        </span>
        <span class="terms-checkbox-copy">
          J’accepte les conditions d’utilisation de PrintFlow.
        </span>
      </label>

      <p v-if="errorMessage" class="form-alert" role="alert">{{ errorMessage }}</p>
      <button class="auth-submit" type="submit" :disabled="pending">
        {{ pending ? 'Création en cours…' : 'Créer mon compte et mon espace entreprise' }}
        <ArrowRight v-if="!pending" :size="17" />
      </button>
    </form>

    <p class="auth-switch">
      Vous avez déjà un compte ?
      <NuxtLink to="/connexion">Se connecter</NuxtLink>
    </p>
    <div class="auth-security"><ShieldCheck :size="14" /> Votre compte recevra le rôle propriétaire de l’entreprise.</div>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, Check, ShieldCheck } from 'lucide-vue-next'
import { getApiErrorMessage } from '~/utils/auth-error'

definePageMeta({ layout: 'auth', public: true })
useHead({ title: 'Créer un compte | PrintFlow' })

const auth = useAuth()
const firstName = ref('')
const lastName = ref('')
const email = ref('')
const companyName = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const termsAccepted = ref(false)
const pending = ref(false)
const errorMessage = ref('')

async function submit(): Promise<void> {
  if (password.value !== passwordConfirmation.value) {
    errorMessage.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }
  pending.value = true
  errorMessage.value = ''
  try {
    await auth.register({
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      companyName: companyName.value,
      password: password.value,
      passwordConfirmation: passwordConfirmation.value,
      termsAccepted: termsAccepted.value,
    })
    await auth.login(email.value, password.value)
    const memberships = await auth.listMemberships()
    const ownerMembership = memberships.find((membership) => membership.role === 'OWNER')
    if (!ownerMembership) {
      errorMessage.value = 'Le compte a été créé, mais son appartenance OWNER est introuvable. Contactez le support.'
      return
    }
    await auth.selectCompany(ownerMembership.id)
    await navigateTo('/employes')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error)
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.auth-form .terms-checkbox {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-top: 9px;
  padding: 13px 14px;
  border: 1px solid #e3e8ef;
  border-radius: 9px;
  background: #f8faff;
  color: #475467;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.5;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s, box-shadow 0.15s;
}

.terms-checkbox:hover {
  border-color: #b7c9ed;
}

.auth-form .terms-checkbox input {
  position: absolute;
  width: 1px !important;
  height: 1px !important;
  margin: -1px !important;
  padding: 0 !important;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0 !important;
}

.terms-checkbox-control {
  display: grid;
  flex: 0 0 19px;
  width: 19px;
  height: 19px;
  place-items: center;
  margin-top: 1px;
  border: 1.5px solid #b8c2d0;
  border-radius: 5px;
  background: #fff;
  color: #fff;
  transition: background-color 0.15s, border-color 0.15s, box-shadow 0.15s;
}

.terms-checkbox.is-checked {
  border-color: #b9c9e8;
  background: #f2f6ff;
}

.terms-checkbox.is-checked .terms-checkbox-control {
  border-color: var(--blue);
  background: var(--blue);
}

.auth-form .terms-checkbox input:focus-visible + .terms-checkbox-control {
  outline: 3px solid rgba(57, 115, 221, 0.22);
  outline-offset: 2px;
}

:global([data-theme='dark']) .terms-checkbox {
  border-color: var(--line);
  background: #0e1928;
  color: var(--text);
}

:global([data-theme='dark']) .terms-checkbox.is-checked {
  border-color: #3a5785;
  background: #13223a;
}

:global([data-theme='dark']) .terms-checkbox-control {
  border-color: #617089;
  background: #0c1421;
}

:global([data-theme='dark']) .terms-checkbox.is-checked .terms-checkbox-control {
  border-color: var(--blue);
  background: var(--blue);
}
</style>
