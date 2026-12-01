import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, c as useCompanyContext } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { u as useGuidedTour, g as guidedTours } from './useGuidedTour-BTqPKqWG.mjs';
import { defineComponent, computed, unref, withCtx, createTextVNode, createVNode, resolveDynamicComponent, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderClass, ssrRenderVNode, ssrInterpolate } from 'vue/server-renderer';
import { Package, ClipboardList, Printer, Truck, BookOpen, ArrowRight } from 'lucide-vue-next';
import '../_/nitro.mjs';
import 'unhead/server';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import 'nostics';
import 'unhead/utils';
import 'nostics/formatters/ansi';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';

// app/pages/guide.vue?vue&type=script&setup=true&lang.ts
var guide_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "guide",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Guide | PrintFlow" });
		const auth = useAuth();
		const companyContext = useCompanyContext();
		useGuidedTour();
		const allTopics = [
			{
				id: "stock",
				title: "Voir l’état du stock",
				description: "Repérez les ruptures et les produits sous le seuil, puis consultez leur historique.",
				icon: Package,
				tone: "blue",
				audience: "Tous les rôles"
			},
			{
				id: "product",
				title: "Créer un produit",
				description: "Renseignez l’unité, le stock initial, le seuil d’alerte et le stock cible.",
				icon: Package,
				tone: "violet",
				audience: "Responsables"
			},
			{
				id: "replenishment",
				title: "Réapprovisionner",
				description: "Comprenez les besoins, comparez les offres et suivez les brouillons fournisseurs.",
				icon: ClipboardList,
				tone: "orange",
				audience: "Achats"
			},
			{
				id: "proforma",
				title: "Imprimer un préformat",
				description: "Préparez un document indicatif avant de créer la commande officielle.",
				icon: Printer,
				tone: "green",
				audience: "Achats"
			},
			{
				id: "receipt",
				title: "Réceptionner une livraison",
				description: "Saisissez les quantités acceptées et refusées sans confondre commande et stock.",
				icon: Truck,
				tone: "blue",
				audience: "Achats"
			}
		];
		const availableTopics = computed(() => allTopics.filter((topic) => {
			const role = auth.user.value?.requiresCompanyContext ? companyContext.current.value?.membership.role : auth.user.value?.role;
			const canManagePurchases = [
				"OWNER",
				"COMPANY_ADMIN",
				"ADMIN",
				"MANAGER"
			].includes(role ?? "");
			if (topic.id === "product") return canManagePurchases;
			if ([
				"replenishment",
				"proforma",
				"receipt"
			].includes(topic.id)) return canManagePurchases;
			return true;
		}));
		const topicStepCount = (id) => guidedTours[id].steps.length;
		const topics = computed(() => availableTopics.value.map((topic) => ({
			...topic,
			steps: topicStepCount(topic.id)
		})));
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Guide PrintFlow",
				subtitle: "Choisissez un sujet et suivez le tutoriel interactif dans l’application."
			}, null, _parent));
			_push(`<section class="guide-welcome panel"><div class="guide-welcome-icon">`);
			_push(ssrRenderComponent(unref(BookOpen), { size: 24 }, null, _parent));
			_push(`</div><div><h2>Que souhaitez-vous apprendre ?</h2><p>Chaque guide vous accompagne dans les vrais écrans : les zones hors sujet sont floutées et les champs concernés restent interactifs.</p><p class="guide-practice-notice">Les actions « Créer », « Enregistrer » et « Valider » réalisent une vraie opération. Vous pouvez passer une étape ou fermer le guide à tout moment.</p></div></section><section class="guide-topic-grid" aria-label="Tutoriels disponibles"><!--[-->`);
			ssrRenderList$2(topics.value, (topic) => {
				_push(`<article class="panel guide-topic-card"><div class="${ssrRenderClass([topic.tone, "guide-topic-icon"])}">`);
				ssrRenderVNode(_push, createVNode(resolveDynamicComponent(topic.icon), { size: 20 }, null), _parent);
				_push(`</div><span class="guide-topic-meta">${ssrInterpolate(topic.steps)} étapes · ${ssrInterpolate(topic.audience)}</span><h2>${ssrInterpolate(topic.title)}</h2><p>${ssrInterpolate(topic.description)}</p><button class="primary-button" type="button"> Commencer le guide `);
				_push(ssrRenderComponent(unref(ArrowRight), { size: 15 }, null, _parent));
				_push(`</button></article>`);
			});
			_push(`<!--]--></section><section class="panel guide-proforma-panel"><div><span class="guide-eyebrow">Raccourci</span><h2>Où créer un préformat fournisseur ?</h2><p> Ouvrez <strong>Approvisionnements → Besoins</strong>, sélectionnez un produit et une offre, puis cliquez sur <strong>Imprimer le préformat PDF</strong>. Le bon de commande officiel se crée séparément avec <strong>Créer un brouillon fournisseur</strong>. </p></div>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				class: "primary-button link-button",
				to: "/approvisionnements?view=operations"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(` Ouvrir les besoins `);
						_push(ssrRenderComponent(unref(ArrowRight), { size: 15 }, null, _parent, _scopeId));
					} else return [createTextVNode(" Ouvrir les besoins "), createVNode(unref(ArrowRight), { size: 15 })];
				}),
				_: 1
			}, _parent));
			_push(`</section><section class="guide-rules"><div class="panel guide-rule-card"><h2>`);
			_push(ssrRenderComponent(unref(Package), { size: 18 }, null, _parent));
			_push(` Règles essentielles du stock</h2><ul><li>Une vente diminue immédiatement le stock; une vente impossible si le stock est insuffisant.</li><li>Une commande fournisseur et une facture ne modifient jamais le stock.</li><li>Seules les quantités acceptées d’une réception validée augmentent le stock.</li><li>Les corrections et réceptions sont historisées dans les mouvements de stock.</li></ul></div><div class="panel guide-rule-card"><h2>`);
			_push(ssrRenderComponent(unref(ClipboardList), { size: 18 }, null, _parent));
			_push(` Calcul des besoins</h2><p> Le seuil minimum déclenche l’alerte. La quantité proposée vise le stock maximum, après prise en compte du stock actuel et des quantités restantes déjà commandées. Vous pouvez ajuster cette quantité avant de préparer les brouillons. </p>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				class: "text-button",
				to: "/produits?view=operations&stock=alerts"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Voir les produits à surveiller`);
					else return [createTextVNode("Voir les produits à surveiller")];
				}),
				_: 1
			}, _parent));
			_push(`</div></section></div>`);
		};
	}
});
// app/pages/guide.vue
var _sfc_setup = guide_vue_vue_type_script_setup_true_lang_default.setup;
guide_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/guide.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var guide_default = guide_vue_vue_type_script_setup_true_lang_default;

export { guide_default as default };
//# sourceMappingURL=guide-CmVWBd94.mjs.map
