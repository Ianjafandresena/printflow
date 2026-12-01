<template>
  <div>
    <div class="page-heading">
      <div>
        <p class="eyebrow">Module métier</p>
        <h1>{{ title }}</h1>
        <p class="subtitle">{{ subtitle }}</p>
      </div>
      <button class="primary-button"><Plus :size="18" /> Nouvelle entrée</button>
    </div>
    <article class="panel placeholder-panel">
      <div class="placeholder-icon">
        <Users v-if="icon === 'users'" :size="30" />
        <ShoppingCart v-else-if="icon === 'cart'" :size="30" />
        <Printer v-else-if="icon === 'print'" :size="30" />
        <PackageCheck v-else-if="icon === 'package'" :size="30" />
        <ChartNoAxesCombined v-else-if="icon === 'chart'" :size="30" />
        <Settings v-else :size="30" />
      </div>
      <h2>{{ title }}</h2>
      <p>Cette maquette est prête à être raccordée aux données et aux actions métier.</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import { ChartNoAxesCombined, PackageCheck, Plus, Printer, Settings, ShoppingCart, Users } from 'lucide-vue-next'

defineProps<{ icon: string; title: string; subtitle: string }>()
</script>
