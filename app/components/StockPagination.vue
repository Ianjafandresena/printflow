<template>
  <div v-if="total > pageSize" class="stock-pagination">
    <span>{{ start }}–{{ end }} sur {{ total }}</span>
    <div>
      <button class="secondary-button" :disabled="disabled || page <= 1" @click="$emit('change', page - 1)">Précédent</button>
      <button class="secondary-button" :disabled="disabled || end >= total" @click="$emit('change', page + 1)">Suivant</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  pageSize: number
  total: number
  disabled?: boolean
}>()
defineEmits<{ change: [page: number] }>()

const start = computed(() => (props.page - 1) * props.pageSize + 1)
const end = computed(() => Math.min(props.page * props.pageSize, props.total))
</script>

<style scoped>
.stock-pagination { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 12px; color: var(--muted); font-size: 10px; }
.stock-pagination > div { display: flex; gap: 6px; }
.stock-pagination :deep(.secondary-button) { min-height: 30px; font-size: 10px; }
</style>
