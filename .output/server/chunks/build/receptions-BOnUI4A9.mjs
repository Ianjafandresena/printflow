import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { p as productUnitLabels } from './domain-D9v7k8Bd.mjs';
import { a as formatDate } from './format-Cl37YJzi.mjs';
import { u as useGuidedTour } from './useGuidedTour-BTqPKqWG.mjs';
import { defineComponent, ref, computed, watch, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrRenderClass, ssrIncludeBooleanAttr, ssrLooseContain } from 'vue/server-renderer';
import { Truck } from 'lucide-vue-next';
import 'nostics';
import 'unhead/utils';
import 'nostics/formatters/ansi';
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
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';

// app/pages/receptions.vue?vue&type=script&setup=true&lang.ts
var receptions_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "receptions",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Réceptions | PrintFlow" });
		useApi();
		useGuidedTour();
		const orders = ref([]);
		const loading = ref(true);
		const saving = ref(false);
		const savingId = ref("");
		const errorMessage = ref("");
		const notice = ref("");
		const selectedOrderId = ref("");
		const receivedDate = ref((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
		const deliveryNote = ref("");
		const observations = ref("");
		const excessAuthorized = ref(false);
		const receiptLines = ref([]);
		const orderOptions = computed(() => orders.value.filter((order) => ["SENT", "PARTIALLY_RECEIVED"].includes(order.status)).map((order) => ({
			value: order.id,
			label: order.reference,
			secondary: order.supplier.name
		})));
		const selectedOrder = computed(() => orders.value.find((order) => order.id === selectedOrderId.value) ?? null);
		const receipts = computed(() => orders.value.flatMap((order) => (order.receipts ?? []).map((receipt) => ({
			order,
			receipt
		}))).sort((left, right) => right.receipt.createdAt.localeCompare(left.receipt.createdAt)));
		const latestDraftReceiptId = computed(() => receipts.value.find((entry) => entry.receipt.status === "DRAFT")?.receipt.id ?? "");
		const receiptStatusLabels = {
			DRAFT: "Brouillon",
			VALIDATED: "Validée",
			CANCELLED: "Annulée"
		};
		const receiptStatusClass = {
			DRAFT: "progress",
			VALIDATED: "paid",
			CANCELLED: "neutral"
		};
		watch(selectedOrderId, () => {
			const order = selectedOrder.value;
			receiptLines.value = order?.items.map((item) => {
				const acceptedPreviously = (order.receipts ?? []).filter((receipt) => receipt.status === "VALIDATED").flatMap((receipt) => receipt.items).filter((line) => line.purchaseOrderItemId === item.id).reduce((sum, line) => sum + line.acceptedQuantity, 0);
				return {
					purchaseOrderItemId: item.id,
					productName: item.productName,
					unitLabel: item.product ? productUnitLabels[item.product.unitCode] : item.unitLabel,
					orderedQuantity: item.baseQuantity,
					acceptedPreviously,
					acceptedQuantity: Math.max(0, item.baseQuantity - acceptedPreviously),
					rejectedQuantity: 0,
					observations: ""
				};
			}) ?? [];
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Réceptions",
				subtitle: "Contrôlez chaque livraison séparément; seul le stock accepté et validé est intégré."
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(`<section class="panel form-panel" data-tour-scope="receipt-form"><h2 data-tour="receipt-entry-form">Enregistrer une livraison</h2><p class="subtitle">La commande ne change pas le stock. Seules les quantités acceptées d’une réception validée y sont ajoutées.</p><form class="business-form"><label class="form-wide" data-tour="receipt-order-select">Commande envoyée `);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: selectedOrderId.value,
				"onUpdate:modelValue": ($event) => selectedOrderId.value = $event,
				options: orderOptions.value,
				"aria-label": "Commande à réceptionner",
				placeholder: "Choisir une commande",
				searchable: true
			}, null, _parent));
			_push(`</label>`);
			if (selectedOrder.value) {
				_push(`<!--[--><label data-tour="receipt-date">Date de réception<input${ssrRenderAttr("value", receivedDate.value)} type="date" required></label><label data-tour="receipt-delivery-note">Numéro du bon de livraison<input${ssrRenderAttr("value", deliveryNote.value)} maxlength="120"></label><label class="form-wide" data-tour="receipt-observations">Observations générales<textarea rows="2" maxlength="4000">${ssrInterpolate(observations.value)}</textarea></label><div class="form-wide table-wrap"><table><thead><tr><th>Produit</th><th>Commandé</th><th>Déjà accepté</th><th>Accepté aujourd’hui</th><th>Refusé / endommagé</th><th>Observations</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(receiptLines.value, (line, index) => {
					_push(`<tr><td><strong>${ssrInterpolate(line.productName)}</strong><span>${ssrInterpolate(line.unitLabel)}</span></td><td>${ssrInterpolate(line.orderedQuantity)}</td><td>${ssrInterpolate(line.acceptedPreviously)}</td><td><input${ssrRenderAttr("value", line.acceptedQuantity)} type="number" min="0" step="0.001"${ssrRenderAttr("data-tour", index === 0 ? "receipt-accepted-quantity" : void 0)}></td><td><input${ssrRenderAttr("value", line.rejectedQuantity)} type="number" min="0" step="0.001"${ssrRenderAttr("data-tour", index === 0 ? "receipt-rejected-quantity" : void 0)}></td><td><input${ssrRenderAttr("value", line.observations)} maxlength="2000"></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div><label data-tour="receipt-excess-toggle" class="${ssrRenderClass([{ "is-enabled": excessAuthorized.value }, "form-wide package-toggle"])}"><input${ssrIncludeBooleanAttr(Array.isArray(excessAuthorized.value) ? ssrLooseContain(excessAuthorized.value, null) : excessAuthorized.value) ? " checked" : ""} class="package-toggle-input" type="checkbox" role="switch"${ssrRenderAttr("aria-checked", excessAuthorized.value)}><span class="package-switch-track" aria-hidden="true"><span class="package-switch-thumb"></span></span><span class="package-toggle-copy"><strong>Autoriser explicitement une réception excédentaire</strong><small>À activer seulement après accord du responsable.</small></span><span class="package-toggle-state">${ssrInterpolate(excessAuthorized.value ? "Autorisé" : "Bloqué")}</span></label><div class="form-actions form-wide"><button class="primary-button" data-tour="receipt-draft-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Enregistrer en brouillon</button></div><!--]-->`);
			} else _push(`<!---->`);
			_push(`</form></section><section class="panel data-panel" data-tour-scope="receipt-history-panel"><div class="panel-heading"><div><h2>Historique des réceptions</h2><p>Une réception validée est comptabilisée une seule fois.</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>Actualiser</button></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement…</div>`);
			else if (receipts.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(Truck), { size: 28 }, null, _parent));
				_push(`<strong>Aucune réception enregistrée</strong></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Réception</th><th>Commande</th><th>Date</th><th>Articles acceptés / refusés</th><th>Statut</th><th>Action</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(receipts.value, (entry) => {
					_push(`<tr><td><strong>${ssrInterpolate(entry.receipt.reference)}</strong><span>${ssrInterpolate(entry.receipt.deliveryNote || "Sans bon de livraison")}</span></td><td>${ssrInterpolate(entry.order.reference)} · ${ssrInterpolate(entry.order.supplier.name)}</td><td>${ssrInterpolate(unref(formatDate)(entry.receipt.receivedAt, { dateStyle: "short" }))}</td><td><!--[-->`);
					ssrRenderList$2(entry.receipt.items, (line) => {
						_push(`<div>${ssrInterpolate(line.productName)} : ${ssrInterpolate(line.acceptedQuantity)} accepté(s), ${ssrInterpolate(line.rejectedQuantity)} refusé(s)</div>`);
					});
					_push(`<!--]--></td><td><span class="${ssrRenderClass([receiptStatusClass[entry.receipt.status], "badge"])}">${ssrInterpolate(receiptStatusLabels[entry.receipt.status])}</span></td><td>`);
					if (entry.receipt.status === "DRAFT") _push(`<button class="table-action"${ssrRenderAttr("data-tour", entry.receipt.id === latestDraftReceiptId.value ? "receipt-validate-button" : void 0)}${ssrIncludeBooleanAttr(savingId.value === entry.receipt.id) ? " disabled" : ""}>Valider et intégrer au stock</button>`);
					else _push(`<!---->`);
					if (entry.receipt.status !== "CANCELLED") _push(`<button class="table-action danger"${ssrIncludeBooleanAttr(savingId.value === entry.receipt.id) ? " disabled" : ""}>Annuler</button>`);
					else _push(`<!---->`);
					if (entry.receipt.status === "CANCELLED") _push(`<span class="muted-text">Annulée</span>`);
					else _push(`<!---->`);
					_push(`</td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/receptions.vue
var _sfc_setup = receptions_vue_vue_type_script_setup_true_lang_default.setup;
receptions_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/receptions.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var receptions_default = receptions_vue_vue_type_script_setup_true_lang_default;

export { receptions_default as default };
//# sourceMappingURL=receptions-BOnUI4A9.mjs.map
