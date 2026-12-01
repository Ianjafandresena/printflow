<template>
  <Teleport to="body">
    <div v-if="state.active && currentStep" class="guided-tour-layer">
      <div
        v-for="(pane, index) in backdropPanes"
        :key="index"
        class="guided-tour-backdrop-pane"
        :style="pane"
        aria-hidden="true"
      />
      <section
        class="guided-tour-card"
        :style="cardStyle"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guided-tour-title"
        aria-live="polite"
      >
        <div class="guided-tour-progress">
          <span>{{ tour?.title }}</span>
          <button type="button" aria-label="Fermer le guide" @click="closeTour"><X :size="17" /></button>
        </div>
        <div class="guided-tour-progress-track"><span :style="{ width: `${progress}%` }" /></div>
        <p class="guided-tour-step-count">Étape {{ state.stepIndex + 1 }} sur {{ tour?.steps.length }}</p>
        <h2 id="guided-tour-title">{{ currentStep.title }}</h2>
        <p class="guided-tour-description">{{ currentStep.description }}</p>
        <p v-if="state.completed" class="guided-tour-status is-complete" role="status">
          Action effectuée. Vous pouvez continuer.
        </p>
        <p v-else-if="targetStatus === 'missing' && currentStep.optional" class="guided-tour-status" role="status">
          Cette étape facultative ne s’applique pas aux données affichées. Vous pouvez continuer sans la réaliser.
        </p>
        <p v-else-if="targetStatus === 'missing'" class="guided-tour-status is-missing" role="status">
          La zone attendue n’est pas affichée sur cet écran. Vérifiez que les données nécessaires sont présentes, ou passez cette étape.
        </p>
        <p v-else-if="currentStep.interaction !== 'inspect'" class="guided-tour-status" role="status">
          Interagissez avec la zone encadrée, ou passez cette étape.
        </p>
        <div class="guided-tour-actions">
          <button class="secondary-button" type="button" :disabled="state.stepIndex === 0" @click="previousStep">
            Précédent
          </button>
          <button class="text-button guided-tour-skip" type="button" @click="nextStep">
            Passer
          </button>
          <button class="primary-button" type="button" :disabled="!canContinue" @click="nextStep">
            {{ state.stepIndex === (tour?.steps.length ?? 0) - 1 ? 'Terminer' : 'Continuer' }}
            <ArrowRight :size="15" />
          </button>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, X } from 'lucide-vue-next'
import { useGuidedTour } from '~/composables/useGuidedTour'

type PaneStyle = Record<string, string>

const route = useRoute()
const { state, tour, currentStep, nextStep, previousStep, closeTour, completeCurrentStep } = useGuidedTour()
const backdropPanes = ref<PaneStyle[]>([])
const targetStatus = ref<'waiting' | 'found' | 'missing'>('waiting')
const progress = computed(() =>
  tour.value ? Math.round((state.value.stepIndex + 1) / tour.value.steps.length * 100) : 0,
)
const canContinue = computed(() =>
  currentStep.value?.interaction === 'inspect' || state.value.completed || targetStatus.value === 'missing',
)
const cardStyle = computed<PaneStyle>(() => {
  const bounds = focusBounds.value
  if (!bounds) {
    return {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    }
  }
  const margin = 16
  const gap = 20
  const cardWidth = Math.min(420, window.innerWidth - margin * 2)
  const maxLeft = window.innerWidth - cardWidth - margin
  const fitsRight = window.innerWidth - bounds.right >= cardWidth + gap + margin
  const fitsLeft = bounds.left >= cardWidth + gap + margin
  const horizontalPosition = fitsRight
    ? { left: `${Math.min(bounds.right + gap, maxLeft)}px` }
    : fitsLeft
      ? { left: `${Math.max(margin, bounds.left - cardWidth - gap)}px` }
      : bounds.left + bounds.width / 2 < window.innerWidth / 2
        ? { right: `${margin}px` }
        : { left: `${margin}px` }
  const maxTop = Math.max(margin, window.innerHeight - 320)
  return {
    ...horizontalPosition,
    top: `${bounds.top > window.innerHeight / 2 ? margin : Math.min(Math.max(margin, bounds.top), maxTop)}px`,
  }
})

const focusBounds = ref<DOMRect | null>(null)
let retryTimer: ReturnType<typeof setTimeout> | undefined
let positionTimer: ReturnType<typeof setTimeout> | undefined
let layoutFrame: number | null = null
let activeScope: HTMLElement | null = null
let activeTarget: HTMLElement | null = null
let initialSignature = ''
let initialSelectionSignature = ''
const isolatedElements = new Map<HTMLElement, boolean>()

function selectorFor(attribute: 'data-tour' | 'data-tour-scope', value: string): string {
  return `[${attribute}="${CSS.escape(value)}"]`
}

function signatureFor(element: HTMLElement): string {
  const controls = Array.from(element.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    'input, textarea, select',
  )).map((control) => {
    if (control instanceof HTMLInputElement) {
      if (['checkbox', 'radio'].includes(control.type)) return `${control.type}:${control.checked}`
      return `${control.type}:${control.value}`
    }
    return `${control instanceof HTMLSelectElement ? 'select' : 'textarea'}:${control.value}`
  })
  const selectLabels = Array.from(element.querySelectorAll('.search-select-trigger'))
    .map((trigger) => trigger.textContent?.trim() ?? '')
  const images = Array.from(element.querySelectorAll('img'))
    .map((image) => image.getAttribute('src') ?? '')
  return JSON.stringify([controls, selectLabels, images])
}

function selectionSignatureFor(element: HTMLElement): string {
  const radios = Array.from(element.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
    .map((radio) => radio.checked)
  const selects = Array.from(element.querySelectorAll<HTMLSelectElement>('select'))
    .map((select) => select.value)
  const customSelects = Array.from(element.querySelectorAll('.search-select-trigger'))
    .map((trigger) => trigger.textContent?.trim() ?? '')
  return JSON.stringify([radios, selects, customSelects])
}

function restoreIsolation(): void {
  for (const [element, wasInert] of isolatedElements) {
    element.inert = wasInert
    element.classList.remove('guided-tour-muted')
    element.classList.remove('guided-tour-context-muted')
  }
  isolatedElements.clear()
}

function isolate(element: HTMLElement, keepContext = false): void {
  if (!isolatedElements.has(element)) {
    isolatedElements.set(element, element.inert)
    element.inert = true
    element.classList.add(keepContext ? 'guided-tour-context-muted' : 'guided-tour-muted')
  }
}

function isolateSiblings(parent: HTMLElement, keep: HTMLElement, keepContext: boolean): void {
  for (const child of Array.from(parent.children)) {
    if (!(child instanceof HTMLElement)) continue
    if (child === keep || child.contains(keep)) {
      if (child !== keep) isolateSiblings(child, keep, keepContext)
    } else {
      isolate(child, keepContext)
    }
  }
}

function isolateFocusPath(scope: HTMLElement, target: HTMLElement): void {
  isolateSiblings(scope, target, true)
  let branch: HTMLElement = scope
  while (branch.parentElement) {
    const parent = branch.parentElement
    const tourLayer = document.querySelector<HTMLElement>('.guided-tour-layer')
    for (const sibling of Array.from(parent.children)) {
      if (!(sibling instanceof HTMLElement) || sibling === branch) continue
      if (sibling === tourLayer || (tourLayer && sibling.contains(tourLayer))) continue
      isolate(sibling)
    }
    if (parent === document.body) break
    branch = parent
  }
}

function updateBackdrop(scope: HTMLElement | null): void {
  if (!scope) {
    focusBounds.value = null
    backdropPanes.value = []
    return
  }

  const rect = scope.getBoundingClientRect()
  focusBounds.value = activeTarget?.getBoundingClientRect() ?? null
  const top = Math.max(0, Math.min(window.innerHeight, rect.top))
  const bottom = Math.max(top, Math.min(window.innerHeight, rect.bottom))
  const left = Math.max(0, Math.min(window.innerWidth, rect.left))
  const right = Math.max(left, Math.min(window.innerWidth, rect.right))
  const width = window.innerWidth
  const height = window.innerHeight
  backdropPanes.value = [
    { top: '0', left: '0', width: `${width}px`, height: `${top}px` },
    { top: `${bottom}px`, left: '0', width: `${width}px`, height: `${Math.max(0, height - bottom)}px` },
    { top: `${top}px`, left: '0', width: `${left}px`, height: `${Math.max(0, bottom - top)}px` },
    { top: `${top}px`, left: `${right}px`, width: `${Math.max(0, width - right)}px`, height: `${Math.max(0, bottom - top)}px` },
  ].filter((pane) => Number.parseFloat(pane.width) > 0 && Number.parseFloat(pane.height) > 0)
}

function completeIfChanged(event: Event): void {
  const step = currentStep.value
  const target = activeTarget
  if (!step || !target || !event.target || !(event.target instanceof Node) || !target.contains(event.target)) return

  if (step.interaction === 'click') {
    if (event.type === 'click') completeCurrentStep()
    return
  }
  if (step.interaction === 'navigate') {
    if (event.type === 'click') {
      completeCurrentStep()
      setTimeout(() => {
        if (state.value.active && state.value.completed) void nextStep()
      }, 120)
    }
    return
  }
  if (!['change', 'select', 'toggle'].includes(step.interaction)) return

  const clickedOption = event.type === 'click' &&
    event.target instanceof Element &&
    Boolean(event.target.closest('.search-select-option'))
  const clickedRadio = event.type === 'click' &&
    event.target instanceof HTMLInputElement &&
    event.target.type === 'radio'
  if (!['input', 'change', 'click', 'keydown'].includes(event.type)) return

  setTimeout(() => {
    if (currentStep.value !== step || !activeTarget) return
    if (step.interaction === 'select') {
      if (
        clickedOption ||
        clickedRadio ||
        selectionSignatureFor(activeTarget) !== initialSelectionSignature
      ) {
        completeCurrentStep()
      }
      return
    }
    if (signatureFor(activeTarget) !== initialSignature) {
      completeCurrentStep()
    }
  }, 0)
}

function stopListening(): void {
  if (!activeScope) return
  activeScope.removeEventListener('input', completeIfChanged, true)
  activeScope.removeEventListener('change', completeIfChanged, true)
  activeScope.removeEventListener('click', completeIfChanged, true)
  activeScope.removeEventListener('keydown', completeIfChanged, true)
  activeScope = null
}

function clearTarget(): void {
  stopListening()
  restoreIsolation()
  activeTarget?.classList.remove('guided-tour-focus-target')
  activeTarget = null
}

function positionTarget(retries = 0): void {
  const step = currentStep.value
  if (!state.value.active || !step) return

  clearTarget()
  const target = document.querySelector<HTMLElement>(selectorFor('data-tour', step.target))
  const scope = document.querySelector<HTMLElement>(selectorFor('data-tour-scope', step.scope))
    ?? target
  if (!target || !scope || !scope.contains(target)) {
    if (retries < 20) {
      retryTimer = setTimeout(() => positionTarget(retries + 1), 100)
      return
    }
    targetStatus.value = 'missing'
    updateBackdrop(null)
    return
  }

  activeTarget = target
  activeScope = scope
  targetStatus.value = 'found'
  target.classList.add('guided-tour-focus-target')
  target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' })
  initialSignature = signatureFor(target)
  initialSelectionSignature = selectionSignatureFor(target)
  for (const eventName of ['input', 'change', 'click', 'keydown']) {
    scope.addEventListener(eventName, completeIfChanged, true)
  }
  isolateFocusPath(scope, target)

  const checkbox = target instanceof HTMLInputElement && target.type === 'checkbox'
    ? target
    : target.querySelector<HTMLInputElement>('input[type="checkbox"]')
  if (step.interaction === 'toggle' && checkbox?.checked) {
    completeCurrentStep()
  }

  const focusable = target.matches('input, textarea, select, button, [tabindex]')
    ? target
    : target.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, select, button, [tabindex]')
  focusable?.focus({ preventScroll: true })
  positionTimer = setTimeout(() => updateBackdrop(scope), 300)
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && state.value.active) closeTour()
}

function handleLayoutChange(): void {
  if (layoutFrame !== null) return
  layoutFrame = window.requestAnimationFrame(() => {
    layoutFrame = null
    updateBackdrop(activeScope)
  })
}

watch(
  () => `${state.value.active}:${state.value.id}:${state.value.stepIndex}:${route.fullPath}`,
  async () => {
    if (retryTimer) clearTimeout(retryTimer)
    if (positionTimer) clearTimeout(positionTimer)
    clearTarget()
    backdropPanes.value = []
    focusBounds.value = null
    if (!state.value.active) return
    targetStatus.value = 'waiting'
    await nextTick()
    retryTimer = setTimeout(positionTarget, 60)
  },
  { immediate: true },
)

watch(
  () => state.value.completed,
  async (completed) => {
    if (!completed) return
    await nextTick()
    if (activeTarget && !activeTarget.isConnected) {
      clearTarget()
      targetStatus.value = 'missing'
      updateBackdrop(null)
    }
  },
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', handleLayoutChange)
  window.addEventListener('scroll', handleLayoutChange, true)
})
onBeforeUnmount(() => {
  if (retryTimer) clearTimeout(retryTimer)
  if (positionTimer) clearTimeout(positionTimer)
  if (layoutFrame !== null) window.cancelAnimationFrame(layoutFrame)
  clearTarget()
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', handleLayoutChange)
  window.removeEventListener('scroll', handleLayoutChange, true)
})
</script>
