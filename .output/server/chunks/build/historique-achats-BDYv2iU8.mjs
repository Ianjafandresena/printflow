import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { a as formatDate, f as formatMoney } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, computed, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';
import { History } from 'lucide-vue-next';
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

// app/pages/historique-achats.vue?vue&type=script&setup=true&lang.ts
var historique_achats_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "historique-achats",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Historique des achats | PrintFlow" });
		useApi();
		const orders = ref([]);
		const loading = ref(true);
		const errorMessage = ref("");
		const orderStatusLabels = {
			DRAFT: "Brouillon",
			PENDING_VALIDATION: "À valider",
			VALIDATED: "Validée",
			SENT: "Envoyée",
			PARTIALLY_RECEIVED: "Partiellement reçue",
			RECEIVED: "Réceptionnée",
			CANCELLED: "Annulée",
			SUBMITTED: "Envoyée",
			CONFIRMED: "Confirmée"
		};
		const entries = computed(() => orders.value.flatMap((order) => {
			const rows = [{
				id: order.id,
				kind: "Commande",
				date: order.createdAt,
				reference: order.reference,
				supplier: order.supplier.name,
				detail: `${order.items.length} article(s) · ${order.createdBy ? `${order.createdBy.firstName} ${order.createdBy.lastName}` : "—"}`,
				amount: order.total,
				status: orderStatusLabels[order.status] ?? order.status,
				className: ["RECEIVED"].includes(order.status) ? "paid" : order.status === "CANCELLED" ? "neutral" : "progress"
			}];
			for (const receipt of order.receipts ?? []) rows.push({
				id: receipt.id,
				kind: "Réception",
				date: receipt.receivedAt,
				reference: receipt.reference,
				supplier: order.supplier.name,
				detail: receipt.items.map((line) => `${line.productName}: ${line.acceptedQuantity} accepté(s), ${line.rejectedQuantity} refusé(s)`).join(" · ") || receipt.observations || "—",
				amount: null,
				status: receipt.status === "VALIDATED" ? "Validée" : receipt.status === "DRAFT" ? "Brouillon" : "Annulée",
				className: receipt.status === "VALIDATED" ? "paid" : receipt.status === "DRAFT" ? "progress" : "neutral"
			});
			for (const invoice of order.invoices ?? []) {
				rows.push({
					id: invoice.id,
					kind: "Facture",
					date: invoice.createdAt,
					reference: invoice.invoiceNumber,
					supplier: order.supplier.name,
					detail: `Commande ${order.reference}`,
					amount: invoice.total,
					status: invoice.status === "VALIDATED" ? "Validée" : invoice.status === "DISPUTED" ? "Contestée" : "À vérifier",
					className: invoice.status === "VALIDATED" ? "paid" : invoice.status === "DISPUTED" ? "neutral" : "progress"
				});
				for (const payment of invoice.payments) rows.push({
					id: payment.id,
					kind: "Paiement",
					date: payment.paidAt,
					reference: payment.reference || invoice.invoiceNumber,
					supplier: order.supplier.name,
					detail: `${invoice.invoiceNumber} · ${payment.paymentMethod}`,
					amount: payment.amount,
					status: "Enregistré",
					className: "paid"
				});
			}
			return rows;
		}).sort((a, b) => b.date.localeCompare(a.date)));
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Historique des achats",
				subtitle: "Commandes, réceptions, factures et règlements conservés pour la traçabilité."
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Journal d’approvisionnement</h2><p>${ssrInterpolate(entries.value.length)} opération(s)</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>Actualiser</button></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement…</div>`);
			else if (entries.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(History), { size: 28 }, null, _parent));
				_push(`<strong>Aucune opération d’achat enregistrée</strong></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Opération</th><th>Référence</th><th>Fournisseur</th><th>Détail</th><th>Montant</th><th>Statut</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(entries.value, (entry) => {
					_push(`<tr><td>${ssrInterpolate(unref(formatDate)(entry.date, {
						dateStyle: "short",
						timeStyle: "short"
					}))}</td><td>${ssrInterpolate(entry.kind)}</td><td><strong>${ssrInterpolate(entry.reference)}</strong></td><td>${ssrInterpolate(entry.supplier)}</td><td>${ssrInterpolate(entry.detail)}</td><td>${ssrInterpolate(entry.amount === null ? "—" : unref(formatMoney)(entry.amount))}</td><td><span class="${ssrRenderClass([entry.className, "badge"])}">${ssrInterpolate(entry.status)}</span></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/historique-achats.vue
var _sfc_setup = historique_achats_vue_vue_type_script_setup_true_lang_default.setup;
historique_achats_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/historique-achats.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var historique_achats_default = historique_achats_vue_vue_type_script_setup_true_lang_default;

export { historique_achats_default as default };
//# sourceMappingURL=historique-achats-BDYv2iU8.mjs.map
