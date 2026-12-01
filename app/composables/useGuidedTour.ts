import { computed } from 'vue'

export type GuidedTourId = 'stock' | 'product' | 'replenishment' | 'proforma' | 'receipt'
export type GuidedTourInteraction = 'change' | 'select' | 'toggle' | 'click' | 'navigate' | 'action' | 'inspect'

export interface GuidedTourStep {
  path: string
  target: string
  scope: string
  title: string
  description: string
  interaction: GuidedTourInteraction
  actionKey?: string
  optional?: boolean
}

interface GuidedTour {
  title: string
  steps: GuidedTourStep[]
}

export const guidedTours: Record<GuidedTourId, GuidedTour> = {
  stock: {
    title: 'Surveiller les seuils de stock',
    steps: [
      {
        path: '/gestion-stock/alertes',
        target: 'stock-alerts-heading',
        scope: 'stock-alerts-panel',
        title: 'Comprendre le déclenchement',
        description: 'Une alerte apparaît dès que le stock disponible dans le dépôt sélectionné atteint ou passe sous le seuil minimum du produit.',
        interaction: 'inspect',
      },
      {
        path: '/gestion-stock/alertes',
        target: 'stock-alert-status',
        scope: 'stock-alerts-panel',
        title: 'Repérer les produits concernés',
        description: 'La quantité disponible et le seuil sont affichés ensemble. Une quantité à zéro est signalée comme rupture.',
        interaction: 'inspect',
        optional: true,
      },
      {
        path: '/gestion-stock/etat',
        target: 'stock-state-filters',
        scope: 'stock-state-panel',
        title: 'Contrôler le stock par dépôt',
        description: 'Consultez les quantités par dépôt et filtrez par catégorie ou état. Les alertes se recalculent à partir du stock actuel.',
        interaction: 'inspect',
      },
    ],
  },
  product: {
    title: 'Créer une fiche produit',
    steps: [
      {
        path: '/produits?view=operations&guideProductForm=1',
        target: 'product-identity-fields',
        scope: 'product-form',
        title: 'Saisir la référence',
        description: 'Saisissez la référence unique et le nom du produit. Ces deux informations permettent de le retrouver partout dans PrintFlow.',
        interaction: 'change',
      },
      {
        path: '/produits?view=operations&guideProductForm=1',
        target: 'product-category',
        scope: 'product-form',
        title: 'Classer le produit',
        description: 'Choisissez une catégorie et l’unité de base qui sera utilisée pour les ventes, les achats et le stock.',
        interaction: 'select',
      },
      {
        path: '/produits?view=operations&guideProductForm=1',
        target: 'product-unit-price',
        scope: 'product-form',
        title: 'Définir le prix de vente',
        description: 'Indiquez le prix unitaire. Les conditionnements en lot restent facultatifs et peuvent être ajoutés séparément.',
        interaction: 'change',
      },
      {
        path: '/produits?view=operations&guideProductForm=1',
        target: 'product-stock-minimum',
        scope: 'product-form',
        title: 'Configurer le stock et l’alerte',
        description: 'Saisissez le seuil minimum : l’alerte se déclenchera lorsque la quantité disponible sera inférieure ou égale à cette valeur. Le stock initial et le stock cible sont facultatifs.',
        interaction: 'change',
        optional: true,
      },
      {
        path: '/produits?view=operations&guideProductForm=1',
        target: 'product-save-button',
        scope: 'product-form',
        title: 'Enregistrer la fiche',
        description: 'Cette action crée réellement le produit dans le catalogue et enregistre le stock initial. Vérifiez vos données avant de cliquer.',
        interaction: 'action',
        actionKey: 'product-saved',
      },
    ],
  },
  replenishment: {
    title: 'Préparer un réapprovisionnement',
    steps: [
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-need-select',
        scope: 'procurement-needs-panel',
        title: 'Sélectionner un besoin',
        description: 'Cochez le produit à réapprovisionner. Le stock prévisionnel tient compte des quantités encore en commande.',
        interaction: 'toggle',
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-need-quantity',
        scope: 'procurement-needs-panel',
        title: 'Ajuster la quantité',
        description: 'Modifiez la quantité recommandée avant de choisir une offre fournisseur.',
        interaction: 'change',
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-need-offer',
        scope: 'procurement-needs-panel',
        title: 'Choisir une offre fournisseur',
        description: 'Sélectionnez une offre disponible. Les prix sont ramenés à l’unité de stock pour comparer correctement.',
        interaction: 'select',
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-delivery-date',
        scope: 'procurement-needs-panel',
        title: 'Prévoir la livraison',
        description: 'Indiquez une date souhaitée, ou passez cette étape si elle n’est pas encore connue.',
        interaction: 'change',
        optional: true,
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-order-draft-button',
        scope: 'procurement-needs-panel',
        title: 'Créer les brouillons',
        description: 'Cliquez pour créer une commande brouillon par fournisseur. Cette action ne modifie pas le stock.',
        interaction: 'action',
        actionKey: 'purchase-drafts-created',
      },
      {
        path: '/approvisionnements?view=history',
        target: 'purchase-order-status',
        scope: 'purchase-order-panel',
        title: 'Vérifier le suivi',
        description: 'Retrouvez les commandes créées et leur statut. Une commande doit être envoyée puis réceptionnée avant toute entrée en stock.',
        interaction: 'inspect',
      },
    ],
  },
  proforma: {
    title: 'Créer un préformat fournisseur',
    steps: [
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-need-select',
        scope: 'procurement-needs-panel',
        title: 'Sélectionner un produit',
        description: 'Cochez le produit pour afficher les offres des fournisseurs.',
        interaction: 'toggle',
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-need-offer',
        scope: 'procurement-needs-panel',
        title: 'Choisir une offre',
        description: 'Sélectionnez le fournisseur à inclure dans le préformat.',
        interaction: 'select',
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'procurement-proforma-button',
        scope: 'procurement-needs-panel',
        title: 'Imprimer le préformat',
        description: 'Cliquez pour ouvrir le document, puis choisissez « Enregistrer au format PDF ». C’est un document indicatif, pas une commande.',
        interaction: 'action',
        actionKey: 'proforma-printed',
      },
      {
        path: '/approvisionnements?view=operations',
        target: 'proforma-how-to',
        scope: 'procurement-needs-panel',
        title: 'Distinguer préformat et commande',
        description: 'Le préformat n’engage pas l’entreprise. La commande officielle se crée séparément en brouillon et le stock ne change qu’après une réception validée.',
        interaction: 'inspect',
      },
    ],
  },
  receipt: {
    title: 'Réceptionner une livraison',
    steps: [
      {
        path: '/receptions',
        target: 'receipt-order-select',
        scope: 'receipt-form',
        title: 'Choisir la commande',
        description: 'Sélectionnez une commande envoyée ou partiellement réceptionnée.',
        interaction: 'select',
      },
      {
        path: '/receptions',
        target: 'receipt-accepted-quantity',
        scope: 'receipt-form',
        title: 'Saisir les quantités acceptées',
        description: 'Entrez la quantité réellement reçue en bon état. C’est cette quantité qui pourra entrer dans le stock.',
        interaction: 'change',
      },
      {
        path: '/receptions',
        target: 'receipt-rejected-quantity',
        scope: 'receipt-form',
        title: 'Saisir les quantités refusées',
        description: 'Indiquez séparément les articles refusés ou endommagés. Ils ne seront pas ajoutés au stock.',
        interaction: 'change',
        optional: true,
      },
      {
        path: '/receptions',
        target: 'receipt-date',
        scope: 'receipt-form',
        title: 'Confirmer la date',
        description: 'Vérifiez ou modifiez la date réelle de livraison.',
        interaction: 'change',
      },
      {
        path: '/receptions',
        target: 'receipt-delivery-note',
        scope: 'receipt-form',
        title: 'Référencer le bon de livraison',
        description: 'Saisissez le numéro du bon de livraison s’il est disponible.',
        interaction: 'change',
        optional: true,
      },
      {
        path: '/receptions',
        target: 'receipt-observations',
        scope: 'receipt-form',
        title: 'Ajouter des observations',
        description: 'Notez les écarts ou détails utiles à la traçabilité, ou passez cette étape.',
        interaction: 'change',
        optional: true,
      },
      {
        path: '/receptions',
        target: 'receipt-excess-toggle',
        scope: 'receipt-form',
        title: 'Autoriser une quantité excédentaire',
        description: 'N’activez ce switch qu’après accord explicite du responsable. Sinon, passez cette étape.',
        interaction: 'toggle',
        optional: true,
      },
      {
        path: '/receptions',
        target: 'receipt-draft-button',
        scope: 'receipt-form',
        title: 'Enregistrer le brouillon',
        description: 'Cliquez pour enregistrer la réception sans modifier encore le stock.',
        interaction: 'action',
        actionKey: 'receipt-draft-created',
      },
      {
        path: '/receptions',
        target: 'receipt-validate-button',
        scope: 'receipt-history-panel',
        title: 'Valider la réception',
        description: 'Cette action réelle ajoute au stock les quantités acceptées de cette réception. Vérifiez-les avant de valider.',
        interaction: 'action',
        actionKey: 'receipt-validated',
      },
      {
        path: '/produits?view=operations',
        target: 'product-stock-overview',
        scope: 'product-stock-panel',
        title: 'Vérifier le stock actualisé',
        description: 'Le stock reflète maintenant les quantités acceptées. Les quantités refusées et les factures ne l’ont pas modifié.',
        interaction: 'inspect',
      },
    ],
  },
}

interface GuidedTourState {
  id: GuidedTourId | null
  stepIndex: number
  active: boolean
  completed: boolean
}

export function useGuidedTour() {
  const state = useState<GuidedTourState>('printflow-guided-tour', () => ({
    id: null,
    stepIndex: 0,
    active: false,
    completed: false,
  }))
  const route = useRoute()
  const tour = computed(() =>
    state.value.id ? guidedTours[state.value.id] : null,
  )
  const currentStep = computed(() =>
    tour.value?.steps[state.value.stepIndex] ?? null,
  )

  async function goToStep(index: number): Promise<void> {
    const activeTour = tour.value
    if (!activeTour) return
    state.value.stepIndex = Math.max(0, Math.min(index, activeTour.steps.length - 1))
    state.value.completed = false
    const step = activeTour.steps[state.value.stepIndex]
    if (route.fullPath !== step.path) await navigateTo(step.path)
  }

  async function startTour(id: GuidedTourId): Promise<void> {
    state.value = { id, stepIndex: 0, active: true, completed: false }
    await goToStep(0)
  }

  async function nextStep(): Promise<void> {
    if (!tour.value) return
    if (state.value.stepIndex === tour.value.steps.length - 1) {
      state.value = { id: null, stepIndex: 0, active: false, completed: false }
      await navigateTo('/guide')
      return
    }
    await goToStep(state.value.stepIndex + 1)
  }

  async function previousStep(): Promise<void> {
    if (state.value.stepIndex > 0) {
      await goToStep(state.value.stepIndex - 1)
    }
  }

  function completeCurrentStep(actionKey?: string, target?: string): void {
    const step = currentStep.value
    if (!state.value.active || !step || state.value.completed) return
    if (target && step.target !== target) return
    if (step.interaction === 'action' && step.actionKey !== actionKey) return
    if (step.interaction !== 'action' && actionKey) return
    state.value.completed = true
  }

  function closeTour(): void {
    state.value = { id: null, stepIndex: 0, active: false, completed: false }
  }

  return {
    state,
    tour,
    currentStep,
    startTour,
    nextStep,
    previousStep,
    completeCurrentStep,
    closeTour,
  }
}
