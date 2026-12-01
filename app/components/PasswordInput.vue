<template>
  <span class="password-input-wrap">
    <input
      v-bind="$attrs"
      :id="id"
      v-model="password"
      class="password-input-field"
      :type="isVisible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :minlength="minlength"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :required="required"
    />
    <button
      class="password-toggle-button"
      type="button"
      :aria-label="isVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
      :aria-pressed="isVisible"
      :title="isVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
      @click="isVisible = !isVisible"
    >
      <EyeOff v-if="isVisible" :size="17" aria-hidden="true" />
      <Eye v-else :size="17" aria-hidden="true" />
    </button>
  </span>
</template>

<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  id?: string
  autocomplete?: string
  minlength?: number
  maxlength?: number
  placeholder?: string
  required?: boolean
}>(), {
  required: false,
})

const password = defineModel<string>({ required: true })
const isVisible = ref(false)
</script>
