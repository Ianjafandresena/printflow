<template>
  <div ref="root" class="search-select" :class="{ 'is-open': open, 'is-disabled': disabled }">
    <button
      ref="trigger"
      class="search-select-trigger"
      type="button"
      :disabled="disabled"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-label="ariaLabel"
      @click="toggle"
      @keydown.down.prevent="openAndFocus(1)"
      @keydown.up.prevent="openAndFocus(-1)"
      @keydown.enter.prevent="openAndFocus(1)"
      @keydown.space.prevent="openAndFocus(1)"
    >
      <span :class="{ 'search-select-placeholder': !selectedOption }">
        {{ selectedOption?.label ?? placeholder }}
      </span>
      <ChevronDown :size="16" class="search-select-chevron" />
    </button>

    <div v-if="open" class="search-select-popover" @focusout="handleFocusOut">
      <div v-if="searchable" class="search-select-search">
        <Search :size="15" />
        <input
          ref="searchInput"
          v-model="search"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          :aria-label="searchPlaceholder"
          :aria-expanded="open"
          :aria-controls="listId"
          :aria-activedescendant="activeOptionId"
          :placeholder="searchPlaceholder"
          @keydown="handleSearchKeydown"
        />
      </div>
      <div :id="listId" class="search-select-options" role="listbox" :aria-label="ariaLabel">
        <button
          v-for="(option, index) in filteredOptions"
          :id="optionId(index)"
          :key="option.value"
          class="search-select-option"
          :class="{ 'is-active': index === activeIndex, 'is-selected': option.value === modelValue }"
          type="button"
          role="option"
          :aria-selected="option.value === modelValue"
          @mouseenter="activeIndex = index"
          @click="selectOption(option)"
          @keydown="handleSearchKeydown"
        >
          <span>{{ option.label }}</span>
          <small v-if="option.secondary">{{ option.secondary }}</small>
        </button>
        <p v-if="!filteredOptions.length" class="search-select-empty">{{ emptyMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { ChevronDown, Search } from 'lucide-vue-next'

interface SearchSelectOption {
  value: string
  label: string
  secondary?: string
}

const props = withDefaults(defineProps<{
  modelValue: string
  options: SearchSelectOption[]
  ariaLabel: string
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  searchable?: boolean
}>(), {
  placeholder: 'Sélectionner…',
  searchPlaceholder: 'Rechercher…',
  emptyMessage: 'Aucun résultat.',
  disabled: false,
  searchable: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const open = ref(false)
const search = ref('')
const activeIndex = ref(0)
const id = useId()
const listId = `search-select-${id}`
const selectedOption = computed(() => props.options.find((option) => option.value === props.modelValue))
const filteredOptions = computed(() => {
  const term = search.value.trim().toLocaleLowerCase()
  if (!term) return props.options
  return props.options.filter((option) =>
    `${option.label} ${option.secondary ?? ''}`.toLocaleLowerCase().includes(term),
  )
})
const activeOptionId = computed(() =>
  open.value && filteredOptions.value[activeIndex.value]
    ? optionId(activeIndex.value)
    : undefined,
)

watch(search, () => {
  activeIndex.value = 0
})

function optionId(index: number): string {
  return `${listId}-option-${index}`
}

async function openAndFocus(direction: 1 | -1 = 1): Promise<void> {
  if (props.disabled) return
  open.value = true
  search.value = ''
  activeIndex.value = direction === -1 ? filteredOptions.value.length - 1 : 0
  await nextTick()
  if (props.searchable) searchInput.value?.focus()
  else document.getElementById(optionId(activeIndex.value))?.focus()
}

function toggle(): void {
  if (open.value) {
    close()
  } else {
    void openAndFocus()
  }
}

function close(): void {
  open.value = false
  search.value = ''
}

function selectOption(option: SearchSelectOption): void {
  emit('update:modelValue', option.value)
  close()
  trigger.value?.focus()
}

function handleSearchKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    trigger.value?.focus()
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const direction = event.key === 'ArrowDown' ? 1 : -1
    activeIndex.value = Math.max(
      0,
      Math.min(filteredOptions.value.length - 1, activeIndex.value + direction),
    )
    document.getElementById(optionId(activeIndex.value))?.scrollIntoView({ block: 'nearest' })
    if (!props.searchable) document.getElementById(optionId(activeIndex.value))?.focus()
    return
  }
  const activeOption = filteredOptions.value[activeIndex.value]
  if (event.key === 'Enter' && activeOption) {
    event.preventDefault()
    selectOption(activeOption)
  }
}

function handleFocusOut(event: FocusEvent): void {
  if (event.relatedTarget instanceof Node && !root.value?.contains(event.relatedTarget)) close()
}

function handleDocumentClick(event: MouseEvent): void {
  if (event.target instanceof Node && !root.value?.contains(event.target)) close()
}

onMounted(() => document.addEventListener('click', handleDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', handleDocumentClick))
</script>
