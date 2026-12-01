<template>
  <p v-if="message" class="inline-notice" :class="kind" role="status">
    {{ message }}
  </p>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string
    kind?: 'error' | 'success' | 'info'
  }>(),
  { kind: 'info' },
)
</script>
