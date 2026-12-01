import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi, b as useAuth, a as useRoute } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { p as productUnitLabels } from './domain-D9v7k8Bd.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, computed, withCtx, unref, openBlock, createBlock, createVNode, createTextVNode, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';
import { Plus, RefreshCw, Download, ShoppingCart, X } from 'lucide-vue-next';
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

// app/pages/ventes.vue?vue&type=script&setup=true&lang.ts
var ventes_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ventes",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Ventes | PrintFlow" });
		useApi();
		useAuth();
		const { role: workspaceRole } = useWorkspaceRole();
		const route = useRoute();
		const products = ref([]);
		const sales = ref([]);
		const lines = ref([{
			productId: "",
			quantity: 1,
			unitType: "BASE"
		}]);
		const customerName = ref("");
		const paymentMethod = ref("CASH");
		const showForm = ref(true);
		const paymentSale = ref(null);
		const receiptSale = ref(null);
		const collectMethod = ref("CASH");
		ref("");
		const loading = ref(true);
		const productsLoadFailed = ref(false);
		const saving = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		const search = ref("");
		const from = ref("");
		const to = ref("");
		const paymentFilter = ref("");
		const statusFilter = ref("");
		const exporting = ref(false);
		const view = computed(() => route.query.view === "history" ? "history" : "operations");
		const paymentLabels = {
			CASH: "Espèces",
			MOBILE_MONEY: "Mobile money",
			BANK_TRANSFER: "Virement",
			CREDIT: "Crédit"
		};
		const paymentOptions = Object.entries(paymentLabels).map(([value, label]) => ({
			value,
			label
		}));
		const paymentFilterOptions = [{
			value: "",
			label: "Tous"
		}, ...paymentOptions];
		const collectPaymentOptions = paymentOptions.filter((option) => option.value !== "CREDIT");
		const statusOptions = [
			{
				value: "",
				label: "Tous"
			},
			{
				value: "PAID",
				label: "Payée"
			},
			{
				value: "PENDING",
				label: "À payer"
			},
			{
				value: "REFUNDED",
				label: "Remboursée"
			}
		];
		const availableProducts = computed(() => products.value.filter((product) => product.stockQuantity > 0));
		function selectedProduct(productId) {
			return products.value.find((product) => product.id === productId);
		}
		function saleUnitOptions(product) {
			const options = [{
				value: "BASE",
				label: `${productUnitLabels[product.unitCode]} · ${formatMoney(product.unitPrice)}`
			}];
			if (product.packageName && product.packagePrice) options.push({
				value: "PACK",
				label: `${product.packageName} (${product.packageQuantity} ${productUnitLabels[product.unitCode]}) · ${formatMoney(product.packagePrice)}`
			});
			return options;
		}
		const productOptions = computed(() => availableProducts.value.map((product) => ({
			value: product.id,
			label: product.name,
			secondary: `${formatMoney(product.unitPrice)} / ${productUnitLabels[product.unitCode]} · stock ${product.stockQuantity}`
		})));
		const estimatedTotal = computed(() => lines.value.reduce((total, line) => {
			const product = selectedProduct(line.productId);
			const price = line.unitType === "PACK" ? product?.packagePrice : product?.unitPrice;
			return total + (price ? Number(price) * line.quantity : 0);
		}, 0));
		const isAdmin = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const filteredSales = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return sales.value.filter((sale) => {
				const day = sale.createdAt.slice(0, 10);
				return (!term || [
					sale.reference,
					sale.customerName ?? "",
					...sale.items.map((item) => item.productName)
				].some((value) => value.toLocaleLowerCase().includes(term))) && (!from.value || day >= from.value) && (!to.value || day <= to.value) && (!paymentFilter.value || sale.paymentMethod === paymentFilter.value) && (!statusFilter.value || sale.status === statusFilter.value);
			});
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: view.value === "history" ? "Historique des ventes" : "Opérations de vente",
				subtitle: "Enregistrez les ventes et consultez les opérations enregistrées"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (view.value === "operations") {
							_push(`<button class="primary-button"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showForm.value ? "Fermer" : "Nouvelle vente")}</button>`);
						} else _push(`<!---->`);
					} else return [view.value === "operations" ? (openBlock(), createBlock("button", {
						key: 0,
						class: "primary-button",
						onClick: ($event) => showForm.value = !showForm.value
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(showForm.value ? "Fermer" : "Nouvelle vente"), 1)], 8, ["onClick"])) : createCommentVNode("", true)];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			if (view.value === "operations" && showForm.value) {
				_push(`<section class="panel form-panel"><div class="panel-heading"><div><h2>Enregistrer une vente</h2><p>Le stock sera mis à jour à la validation.</p></div></div><form class="business-form"><label class="form-wide">Client (facultatif)<input${ssrRenderAttr("value", customerName.value)} maxlength="160" placeholder="Nom du client"></label><div class="form-wide sale-lines">`);
				if (availableProducts.value.length) {
					_push(`<!--[--><!--[-->`);
					ssrRenderList$2(lines.value, (line, index) => {
						_push(`<div class="sale-line"><label>Produit `);
						_push(ssrRenderComponent(_component_SearchSelect, {
							modelValue: line.productId,
							"onUpdate:modelValue": [($event) => line.productId = $event, ($event) => {
								line.quantity = 1;
								line.unitType = "BASE";
							}],
							options: productOptions.value,
							"aria-label": "Choisir un produit pour la vente",
							placeholder: "Choisir un produit",
							"search-placeholder": "Rechercher un produit…",
							"empty-message": "Aucun produit trouvé."
						}, null, _parent));
						_push(`</label>`);
						if (selectedProduct(line.productId)?.packageName) {
							_push(`<label>Conditionnement `);
							_push(ssrRenderComponent(_component_SearchSelect, {
								modelValue: line.unitType,
								"onUpdate:modelValue": [($event) => line.unitType = $event, ($event) => line.quantity = 1],
								options: saleUnitOptions(selectedProduct(line.productId)),
								"aria-label": "Conditionnement de vente",
								searchable: false
							}, null, _parent));
							_push(`</label>`);
						} else _push(`<!---->`);
						_push(`<label>Quantité<input${ssrRenderAttr("value", line.quantity)} type="number" min="0.001"${ssrRenderAttr("step", line.unitType === "PACK" ? 1 : .001)} required></label>`);
						if (lines.value.length > 1) {
							_push(`<button class="icon-button remove-line" type="button" aria-label="Retirer la ligne">`);
							_push(ssrRenderComponent(unref(X), { size: 17 }, null, _parent));
							_push(`</button>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--><button class="text-button add-line" type="button">`);
					_push(ssrRenderComponent(unref(Plus), { size: 15 }, null, _parent));
					_push(` Ajouter un article</button><!--]-->`);
				} else _push(`<p class="empty-select" role="status">${ssrInterpolate(loading.value ? "Chargement des produits…" : productsLoadFailed.value ? "Impossible de charger les produits." : "Aucun produit disponible.")}</p>`);
				_push(`</div><label>Mode de paiement`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: paymentMethod.value,
					"onUpdate:modelValue": ($event) => paymentMethod.value = $event,
					options: unref(paymentOptions),
					"aria-label": "Mode de paiement",
					searchable: false
				}, null, _parent));
				_push(`</label><div class="sale-total"><span>Total estimé</span><strong>${ssrInterpolate(unref(formatMoney)(estimatedTotal.value))}</strong></div><div class="form-actions form-wide"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !availableProducts.value.length) ? " disabled" : ""}>${ssrInterpolate(saving.value ? "Enregistrement…" : "Valider la vente")}</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			if (view.value === "history") {
				_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Historique des ventes</h2><p>${ssrInterpolate(filteredSales.value.length)} vente(s) affichée(s) sur ${ssrInterpolate(sales.value.length)} chargée(s)</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !filteredSales.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Référence, client, produit…"></label><label>Du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label><label>Paiement`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: paymentFilter.value,
					"onUpdate:modelValue": ($event) => paymentFilter.value = $event,
					options: paymentFilterOptions,
					"aria-label": "Filtrer par paiement",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label><label>Statut`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: statusFilter.value,
					"onUpdate:modelValue": ($event) => statusFilter.value = $event,
					options: statusOptions,
					"aria-label": "Filtrer par statut",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label></div>`);
				if (loading.value) _push(`<div class="data-message">Chargement des ventes…</div>`);
				else if (filteredSales.value.length === 0) {
					_push(`<div class="empty-state">`);
					_push(ssrRenderComponent(unref(ShoppingCart), { size: 28 }, null, _parent));
					_push(`<strong>Aucune vente enregistrée</strong><span>Les ventes apparaîtront ici une fois saisies.</span></div>`);
				} else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Référence</th><th>Date</th><th>Employé</th><th>Articles</th><th>Paiement</th><th>Total</th><th>Statut</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredSales.value, (sale) => {
						_push(`<tr><td><strong>${ssrInterpolate(sale.reference)}</strong><span>${ssrInterpolate(sale.customerName || "Client comptoir")}</span></td><td>${ssrInterpolate(unref(formatDate)(sale.createdAt, {
							dateStyle: "short",
							timeStyle: "short"
						}))}</td><td>${ssrInterpolate(sale.employee ? `${sale.employee.firstName} ${sale.employee.lastName}` : "Vous")}</td><td><details class="line-details"><summary>${ssrInterpolate(sale.items.length)} article(s)</summary><!--[-->`);
						ssrRenderList$2(sale.items, (item) => {
							_push(`<div>${ssrInterpolate(item.quantity)} ${ssrInterpolate(item.unitLabel)} × ${ssrInterpolate(item.productName)} · ${ssrInterpolate(unref(formatMoney)(item.subtotal))}</div>`);
						});
						_push(`<!--]--></details></td><td>${ssrInterpolate(paymentLabels[sale.paymentMethod])}</td><td><strong>${ssrInterpolate(unref(formatMoney)(sale.total))}</strong></td><td><span class="${ssrRenderClass([sale.status === "PAID" ? "paid" : sale.status === "REFUNDED" ? "neutral" : "progress", "badge"])}">${ssrInterpolate(sale.status === "PAID" ? "Payée" : sale.status === "REFUNDED" ? "Remboursée" : "À payer")}</span>`);
						if (sale.refunds?.length) _push(`<span class="muted-text">${ssrInterpolate(sale.refunds[0]?.reason)} · ${ssrInterpolate(unref(formatDate)(sale.refunds[0]?.refundedAt ?? sale.createdAt))}</span>`);
						else _push(`<!---->`);
						_push(`</td><td class="row-actions"><button class="table-action">Reçu</button>`);
						if (sale.status === "PENDING") _push(`<button class="table-action">Encaisser</button>`);
						else _push(`<!---->`);
						if (isAdmin.value && sale.status === "PAID") _push(`<button class="table-action danger">Rembourser</button>`);
						else _push(`<!---->`);
						_push(`</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			if (paymentSale.value) {
				_push(`<section class="panel form-panel"><h2>Encaisser ${ssrInterpolate(paymentSale.value.reference)} · ${ssrInterpolate(unref(formatMoney)(paymentSale.value.total))}</h2><form class="business-form"><label>Mode de paiement reçu`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: collectMethod.value,
					"onUpdate:modelValue": ($event) => collectMethod.value = $event,
					options: unref(collectPaymentOptions),
					"aria-label": "Mode de paiement reçu",
					searchable: false
				}, null, _parent));
				_push(`</label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Confirmer le paiement</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			if (receiptSale.value) {
				_push(`<section class="receipt-panel" aria-label="Reçu de vente"><div class="receipt-brand">`);
				_push(ssrRenderComponent(unref(ShoppingCart), { size: 20 }, null, _parent));
				_push(`<strong>PrintFlow</strong></div><h2>Reçu de vente</h2><p>N° ${ssrInterpolate(receiptSale.value.reference)}</p><div class="receipt-row"><span>Client</span><strong>${ssrInterpolate(receiptSale.value.customerName || "Client comptoir")}</strong></div><div class="receipt-row"><span>Date</span><strong>${ssrInterpolate(unref(formatDate)(receiptSale.value.createdAt, {
					dateStyle: "short",
					timeStyle: "short"
				}))}</strong></div><!--[-->`);
				ssrRenderList$2(receiptSale.value.items, (item) => {
					_push(`<div class="receipt-row"><span>${ssrInterpolate(item.quantity)} ${ssrInterpolate(item.unitLabel)} × ${ssrInterpolate(item.productName)}</span><strong>${ssrInterpolate(unref(formatMoney)(item.subtotal))}</strong></div>`);
				});
				_push(`<!--]--><div class="receipt-row"><span>Paiement</span><strong>${ssrInterpolate(receiptSale.value.status === "PENDING" ? "Crédit · à payer" : paymentLabels[receiptSale.value.paymentMethod])}</strong></div><div class="receipt-total"><span>Total</span><strong>${ssrInterpolate(unref(formatMoney)(receiptSale.value.total))}</strong></div><button class="primary-button no-print">Imprimer le reçu</button><button class="secondary-button no-print">Fermer</button></section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/ventes.vue
var _sfc_setup = ventes_vue_vue_type_script_setup_true_lang_default.setup;
ventes_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/ventes.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ventes_default = ventes_vue_vue_type_script_setup_true_lang_default;

export { ventes_default as default };
//# sourceMappingURL=ventes-BNM70Vn4.mjs.map
