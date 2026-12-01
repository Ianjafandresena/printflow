import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, computed, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';
import { Banknote } from 'lucide-vue-next';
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

// app/pages/paiements-fournisseurs.vue?vue&type=script&setup=true&lang.ts
var paiements_fournisseurs_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "paiements-fournisseurs",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Paiements fournisseurs | PrintFlow" });
		useApi();
		const orders = ref([]);
		const loading = ref(true);
		const saving = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		const invoiceId = ref("");
		const amount = ref(null);
		const paymentMethod = ref("CASH");
		const paidDate = ref((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
		const reference = ref("");
		const observations = ref("");
		const paymentMethods = [
			{
				value: "CASH",
				label: "Espèces"
			},
			{
				value: "MOBILE_MONEY",
				label: "Mobile money"
			},
			{
				value: "BANK_TRANSFER",
				label: "Virement bancaire"
			},
			{
				value: "CHECK",
				label: "Chèque"
			},
			{
				value: "OTHER",
				label: "Autre"
			}
		];
		const paymentMethodLabels = Object.fromEntries(paymentMethods.map((method) => [method.value, method.label]));
		const invoices = computed(() => orders.value.flatMap((order) => (order.invoices ?? []).map((invoice) => ({
			order,
			invoice
		}))));
		const invoiceOptions = computed(() => invoices.value.filter(({ invoice }) => invoice.status === "VALIDATED" && balance(invoice) > 0).map(({ order, invoice }) => ({
			value: invoice.id,
			label: invoice.invoiceNumber,
			secondary: `${order.supplier.name} · Solde ${formatMoney(balance(invoice))}`
		})));
		const selectedInvoice = computed(() => invoices.value.find((entry) => entry.invoice.id === invoiceId.value) ?? null);
		function paidAmount(invoice) {
			return invoice.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
		}
		function balance(invoice) {
			return Math.max(0, Number(invoice.total) - paidAmount(invoice));
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Paiements fournisseurs",
				subtitle: "Enregistrez les règlements partiels ou complets et suivez le solde de chaque facture."
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(`<section class="panel form-panel"><h2>Enregistrer un règlement</h2><form class="business-form"><label class="form-wide">Facture validée à régler `);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: invoiceId.value,
				"onUpdate:modelValue": ($event) => invoiceId.value = $event,
				options: invoiceOptions.value,
				"aria-label": "Facture à payer",
				placeholder: "Choisir une facture"
			}, null, _parent));
			_push(`</label>`);
			if (selectedInvoice.value) _push(`<p class="form-wide empty-select">${ssrInterpolate(selectedInvoice.value.order.reference)} · ${ssrInterpolate(selectedInvoice.value.order.supplier.name)} · Total ${ssrInterpolate(unref(formatMoney)(selectedInvoice.value.invoice.total))} · Déjà payé ${ssrInterpolate(unref(formatMoney)(paidAmount(selectedInvoice.value.invoice)))} · Solde ${ssrInterpolate(unref(formatMoney)(balance(selectedInvoice.value.invoice)))}</p>`);
			else _push(`<!---->`);
			_push(`<label>Montant du règlement (Ar)<input${ssrRenderAttr("value", amount.value)} type="number" min="0.01" step="0.01"${ssrRenderAttr("max", selectedInvoice.value ? balance(selectedInvoice.value.invoice) : void 0)} required></label><label>Mode de paiement `);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: paymentMethod.value,
				"onUpdate:modelValue": ($event) => paymentMethod.value = $event,
				options: paymentMethods,
				"aria-label": "Mode de règlement",
				searchable: false
			}, null, _parent));
			_push(`</label><label>Date du paiement<input${ssrRenderAttr("value", paidDate.value)} type="date" required></label><label>Référence du paiement<input${ssrRenderAttr("value", reference.value)} maxlength="120"></label><label class="form-wide">Observations<textarea rows="2" maxlength="4000">${ssrInterpolate(observations.value)}</textarea></label><div class="form-actions form-wide"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !invoiceId.value) ? " disabled" : ""}>Enregistrer le paiement</button></div></form></section><section class="panel data-panel"><div class="panel-heading"><div><h2>Suivi des règlements</h2><p>Les paiements validés ne peuvent dépasser le solde restant.</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>Actualiser</button></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement…</div>`);
			else if (invoices.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(Banknote), { size: 28 }, null, _parent));
				_push(`<strong>Aucune facture trouvée</strong></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Facture</th><th>Fournisseur</th><th>Total</th><th>Déjà payé</th><th>Reste à payer</th><th>Historique des paiements</th><th>Statut</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(invoices.value, (entry) => {
					_push(`<tr><td><strong>${ssrInterpolate(entry.invoice.invoiceNumber)}</strong><span>${ssrInterpolate(entry.order.reference)}</span></td><td>${ssrInterpolate(entry.order.supplier.name)}</td><td>${ssrInterpolate(unref(formatMoney)(entry.invoice.total))}</td><td>${ssrInterpolate(unref(formatMoney)(paidAmount(entry.invoice)))}</td><td><strong>${ssrInterpolate(unref(formatMoney)(balance(entry.invoice)))}</strong></td><td>`);
					if (entry.invoice.payments.length) {
						_push(`<details class="line-details"><summary>${ssrInterpolate(entry.invoice.payments.length)} versement(s)</summary><!--[-->`);
						ssrRenderList$2(entry.invoice.payments, (payment) => {
							_push(`<div>${ssrInterpolate(unref(formatDate)(payment.paidAt, { dateStyle: "short" }))} · ${ssrInterpolate(unref(formatMoney)(payment.amount))} · ${ssrInterpolate(unref(paymentMethodLabels)[payment.paymentMethod] || payment.paymentMethod)}${ssrInterpolate(payment.reference ? ` · ${payment.reference}` : "")}</div>`);
						});
						_push(`<!--]--></details>`);
					} else _push(`<span class="muted-text">Aucun règlement</span>`);
					_push(`</td><td><span class="${ssrRenderClass([entry.invoice.status === "VALIDATED" ? balance(entry.invoice) ? "progress" : "paid" : "neutral", "badge"])}">${ssrInterpolate(entry.invoice.status === "VALIDATED" ? balance(entry.invoice) ? "Partiellement payée" : "Payée" : "Facture non validée")}</span></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/paiements-fournisseurs.vue
var _sfc_setup = paiements_fournisseurs_vue_vue_type_script_setup_true_lang_default.setup;
paiements_fournisseurs_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/paiements-fournisseurs.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var paiements_fournisseurs_default = paiements_fournisseurs_vue_vue_type_script_setup_true_lang_default;

export { paiements_fournisseurs_default as default };
//# sourceMappingURL=paiements-fournisseurs-BpvdNT7d.mjs.map
