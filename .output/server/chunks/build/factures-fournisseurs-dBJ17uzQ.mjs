import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { a as formatDate, f as formatMoney } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, computed, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';
import { FileText } from 'lucide-vue-next';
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

// app/pages/factures-fournisseurs.vue?vue&type=script&setup=true&lang.ts
var factures_fournisseurs_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "factures-fournisseurs",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Factures fournisseurs | PrintFlow" });
		useApi();
		const orders = ref([]);
		const loading = ref(true);
		const saving = ref(false);
		const savingId = ref("");
		const errorMessage = ref("");
		const notice = ref("");
		const orderId = ref("");
		const invoiceNumber = ref("");
		const total = ref(null);
		const invoiceDate = ref("");
		const dueDate = ref("");
		const observations = ref("");
		const orderOptions = computed(() => orders.value.filter((order) => ![
			"DRAFT",
			"PENDING_VALIDATION",
			"CANCELLED"
		].includes(order.status)).map((order) => ({
			value: order.id,
			label: order.reference,
			secondary: order.supplier.name
		})));
		const invoices = computed(() => orders.value.flatMap((order) => (order.invoices ?? []).map((invoice) => ({
			order,
			invoice
		}))).sort((a, b) => b.invoice.createdAt.localeCompare(a.invoice.createdAt)));
		const invoiceStatusLabels = {
			TO_VERIFY: "À vérifier",
			VALIDATED: "Validée",
			DISPUTED: "Contestée"
		};
		const invoiceStatusClass = {
			TO_VERIFY: "progress",
			VALIDATED: "paid",
			DISPUTED: "neutral"
		};
		function paidAmount(invoice) {
			return invoice.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
		}
		function balance(invoice) {
			return Math.max(0, Number(invoice.total) - paidAmount(invoice));
		}
		function paymentStatus(invoice) {
			return paidAmount(invoice) <= 0 ? "Non payée" : balance(invoice) <= 0 ? "Payée" : "Partiellement payée";
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Factures fournisseurs",
				subtitle: "Contrôlez chaque facture par rapport aux quantités acceptées avant validation."
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(`<section class="panel form-panel"><h2>Enregistrer une facture</h2><form class="business-form"><label class="form-wide">Commande fournisseur `);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: orderId.value,
				"onUpdate:modelValue": ($event) => orderId.value = $event,
				options: orderOptions.value,
				"aria-label": "Commande de la facture",
				placeholder: "Choisir une commande"
			}, null, _parent));
			_push(`</label><label>Numéro de facture<input${ssrRenderAttr("value", invoiceNumber.value)} maxlength="100" required></label><label>Montant total (Ar)<input${ssrRenderAttr("value", total.value)} type="number" min="0.01" step="0.01" required></label><label>Date de facture<input${ssrRenderAttr("value", invoiceDate.value)} type="date"></label><label>Date d’échéance<input${ssrRenderAttr("value", dueDate.value)} type="date"></label><label class="form-wide">Observations<textarea rows="2" maxlength="4000">${ssrInterpolate(observations.value)}</textarea></label><div class="form-actions form-wide"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !orderId.value) ? " disabled" : ""}>Enregistrer à vérifier</button></div></form></section><section class="panel data-panel"><div class="panel-heading"><div><h2>Registre des factures</h2><p>Une commande peut comporter plusieurs factures.</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>Actualiser</button></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement…</div>`);
			else if (invoices.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(FileText), { size: 28 }, null, _parent));
				_push(`<strong>Aucune facture fournisseur</strong></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Facture</th><th>Commande / fournisseur</th><th>Montant</th><th>Paiements</th><th>Solde</th><th>Statut</th><th>Action</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(invoices.value, (entry) => {
					_push(`<tr><td><strong>${ssrInterpolate(entry.invoice.invoiceNumber)}</strong><span>${ssrInterpolate(entry.invoice.invoiceDate ? unref(formatDate)(entry.invoice.invoiceDate, { dateStyle: "short" }) : "Date non précisée")}`);
					if (entry.invoice.dueDate) _push(`<!--[--> · Échéance ${ssrInterpolate(unref(formatDate)(entry.invoice.dueDate, { dateStyle: "short" }))}<!--]-->`);
					else _push(`<!---->`);
					_push(`</span></td><td>${ssrInterpolate(entry.order.reference)}<span>${ssrInterpolate(entry.order.supplier.name)}</span></td><td><strong>${ssrInterpolate(unref(formatMoney)(entry.invoice.total))}</strong></td><td>${ssrInterpolate(unref(formatMoney)(paidAmount(entry.invoice)))}</td><td><strong>${ssrInterpolate(unref(formatMoney)(balance(entry.invoice)))}</strong></td><td><span class="${ssrRenderClass([invoiceStatusClass[entry.invoice.status], "badge"])}">${ssrInterpolate(invoiceStatusLabels[entry.invoice.status])}</span><span>${ssrInterpolate(paymentStatus(entry.invoice))}</span></td><td>`);
					if (entry.invoice.status === "TO_VERIFY" || entry.invoice.status === "DISPUTED") _push(`<button class="table-action"${ssrIncludeBooleanAttr(savingId.value === entry.invoice.id) ? " disabled" : ""}>Valider</button>`);
					else _push(`<!---->`);
					if (entry.invoice.status === "TO_VERIFY") _push(`<button class="table-action danger"${ssrIncludeBooleanAttr(savingId.value === entry.invoice.id) ? " disabled" : ""}>Contester</button>`);
					else _push(`<!---->`);
					if (entry.invoice.status === "VALIDATED" && balance(entry.invoice) > 0) _push(ssrRenderComponent(_component_NuxtLink, {
						class: "table-action",
						to: "/paiements-fournisseurs"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Enregistrer un paiement`);
							else return [createTextVNode("Enregistrer un paiement")];
						}),
						_: 2
					}, _parent));
					else _push(`<!---->`);
					_push(`</td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/factures-fournisseurs.vue
var _sfc_setup = factures_fournisseurs_vue_vue_type_script_setup_true_lang_default.setup;
factures_fournisseurs_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/factures-fournisseurs.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var factures_fournisseurs_default = factures_fournisseurs_vue_vue_type_script_setup_true_lang_default;

export { factures_fournisseurs_default as default };
//# sourceMappingURL=factures-fournisseurs-dBJ17uzQ.mjs.map
