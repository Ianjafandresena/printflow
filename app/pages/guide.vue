<template>
  <div>
    <PageHeading title="Guide PrintFlow" subtitle="Choisissez un sujet et suivez le tutoriel interactif dans l’application." />

    <section class="guide-welcome panel">
      <div class="guide-welcome-icon"><BookOpen :size="24" /></div>
      <div>
        <h2>Que souhaitez-vous apprendre ?</h2>
        <p>Chaque guide vous accompagne dans les vrais écrans : les zones hors sujet sont floutées et les champs concernés restent interactifs.</p>
        <p class="guide-practice-notice">Les actions « Créer », « Enregistrer » et « Valider » réalisent une vraie opération. Vous pouvez passer une étape ou fermer le guide à tout moment.</p>
      </div>
    </section>

    <section class="guide-topic-grid" aria-label="Tutoriels disponibles">
      <article v-for="topic in topics" :key="topic.id" class="panel guide-topic-card">
        <div class="guide-topic-icon" :class="topic.tone"><component :is="topic.icon" :size="20" /></div>
        <span class="guide-topic-meta">{{ topic.steps }} étapes · {{ topic.audience }}</span>
        <h2>{{ topic.title }}</h2>
        <p>{{ topic.description }}</p>
        <button class="primary-button" type="button" @click="startTour(topic.id)">
          Commencer le guide <ArrowRight :size="15" />
        </button>
      </article>
    </section>

    <section class="panel guide-proforma-panel">
      <div>
        <span class="guide-eyebrow">Raccourci</span>
        <h2>Où créer un préformat fournisseur ?</h2>
        <p>
          Ouvrez <strong>Approvisionnements → Besoins</strong>, sélectionnez un produit et une offre,
          puis cliquez sur <strong>Imprimer le préformat PDF</strong>. Le bon de commande officiel
          se crée séparément avec <strong>Créer un brouillon fournisseur</strong>.
        </p>
      </div>
      <NuxtLink class="primary-button link-button" to="/approvisionnements?view=operations">
        Ouvrir les besoins <ArrowRight :size="15" />
      </NuxtLink>
    </section>

    <section class="guide-rules">
      <div class="panel guide-rule-card">
        <h2><Package :size="18" /> Règles essentielles du stock</h2>
        <ul>
          <li>Une vente diminue immédiatement le stock; une vente impossible si le stock est insuffisant.</li>
          <li>Une commande fournisseur et une facture ne modifient jamais le stock.</li>
          <li>Seules les quantités acceptées d’une réception validée augmentent le stock.</li>
          <li>Les corrections et réceptions sont historisées dans les mouvements de stock.</li>
        </ul>
      </div>
      <div class="panel guide-rule-card">
        <h2><ClipboardList :size="18" /> Calcul des besoins</h2>
        <p>
          Le seuil minimum déclenche l’alerte. La quantité proposée vise le stock maximum,
          après prise en compte du stock actuel et des quantités restantes déjà commandées.
          Vous pouvez ajuster cette quantité avant de préparer les brouillons.
        </p>
        <NuxtLink class="text-button" to="/produits?view=operations&stock=alerts">Voir les produits à surveiller</NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { ArrowRight, BookOpen, ClipboardList, Package, Printer, Truck } from 'lucide-vue-next'
import { guidedTours, useGuidedTour, type GuidedTourId } from '~/composables/useGuidedTour'

useHead({ title: 'Guide | PrintFlow' })

const auth = useAuth()
const companyContext = useCompanyContext()
const { startTour } = useGuidedTour()
const allTopics: Array<{
  id: GuidedTourId
  title: string
  description: string
  icon: Component
  tone: string
  audience: string
}> = [
  {
    id: 'stock',
    title: 'Voir l’état du stock',
    description: 'Repérez les ruptures et les produits sous le seuil, puis consultez leur historique.',
    icon: Package,
    tone: 'blue',
    audience: 'Tous les rôles',
  },
  {
    id: 'product',
    title: 'Créer un produit',
    description: 'Renseignez l’unité, le stock initial, le seuil d’alerte et le stock cible.',
    icon: Package,
    tone: 'violet',
    audience: 'Responsables',
  },
  {
    id: 'replenishment',
    title: 'Réapprovisionner',
    description: 'Comprenez les besoins, comparez les offres et suivez les brouillons fournisseurs.',
    icon: ClipboardList,
    tone: 'orange',
    audience: 'Achats',
  },
  {
    id: 'proforma',
    title: 'Imprimer un préformat',
    description: 'Préparez un document indicatif avant de créer la commande officielle.',
    icon: Printer,
    tone: 'green',
    audience: 'Achats',
  },
  {
    id: 'receipt',
    title: 'Réceptionner une livraison',
    description: 'Saisissez les quantités acceptées et refusées sans confondre commande et stock.',
    icon: Truck,
    tone: 'blue',
    audience: 'Achats',
  },
]
const availableTopics = computed(() => allTopics.filter((topic) => {
  const role = auth.user.value?.requiresCompanyContext
    ? companyContext.current.value?.membership.role
    : auth.user.value?.role
  const canManagePurchases = ['OWNER', 'COMPANY_ADMIN', 'ADMIN', 'MANAGER'].includes(role ?? '')
  if (topic.id === 'product') return canManagePurchases
  if (['replenishment', 'proforma', 'receipt'].includes(topic.id)) return canManagePurchases
  return true
}))
const topicStepCount = (id: GuidedTourId) => guidedTours[id].steps.length
const topics = computed(() => availableTopics.value.map((topic) => ({
  ...topic,
  steps: topicStepCount(topic.id),
})))
</script>
