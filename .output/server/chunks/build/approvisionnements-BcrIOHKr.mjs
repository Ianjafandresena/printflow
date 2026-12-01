import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { a as useRoute, u as useApi, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { p as productUnitLabels } from './domain-D9v7k8Bd.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { u as useGuidedTour } from './useGuidedTour-BTqPKqWG.mjs';
import { defineComponent, ref, computed, withCtx, unref, openBlock, createBlock, createVNode, createTextVNode, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderAttr, ssrLooseContain, ssrRenderClass, ssrLooseEqual } from 'vue/server-renderer';
import { Plus, RefreshCw, Download, Truck, X } from 'lucide-vue-next';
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

// app/pages/approvisionnements.vue?vue&type=script&setup=true&lang.ts
var approvisionnements_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "approvisionnements",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Approvisionnements | PrintFlow" });
		const route = useRoute();
		const api = useApi();
		useGuidedTour();
		const suppliers = ref([]);
		const catalog = ref([]);
		const quoteCatalog = ref([]);
		const products = ref([]);
		const inactiveProductCount = ref(0);
		const orders = ref([]);
		const draftOrder = ref(null);
		const draftLines = ref([]);
		const productsLoadFailed = ref(false);
		const planLines = ref([]);
		const loadingSuppliers = ref(true);
		const loadingProducts = ref(true);
		const loadingQuotes = ref(false);
		const quoteError = ref("");
		const supplierLoadFailed = ref(false);
		const supplierId = ref("");
		const expectedDeliveryDate = ref("");
		const lines = ref([{
			catalogItemId: "",
			quantity: 1,
			unitType: "BASE"
		}]);
		const showForm = ref(true);
		const loadingCatalog = ref(false);
		const catalogLoadFailed = ref(false);
		const loadingOrders = ref(true);
		const saving = ref(false);
		const savingId = ref("");
		const errorMessage = ref("");
		const notice = ref("");
		const search = ref("");
		const from = ref("");
		const to = ref("");
		const supplierFilter = ref("");
		const statusFilter = ref("");
		const exporting = ref(false);
		const view = computed(() => route.query.view === "history" ? "history" : "operations");
		const selectableCatalog = computed(() => catalog.value.filter((item) => (item.unitPrice || item.packagePrice) && item.availabilityStatus !== "OUT_OF_STOCK" && (item.availabilityStatus === "ON_ORDER" || item.availableQuantity === null || item.availableQuantity > 0)));
		const supplierOptions = computed(() => suppliers.value.map((supplier) => ({
			value: supplier.id,
			label: supplier.name,
			secondary: supplier.email ?? supplier.phone ?? void 0
		})));
		const supplierFilterOptions = computed(() => [{
			value: "",
			label: "Tous les fournisseurs"
		}, ...supplierOptions.value]);
		const catalogOptions = computed(() => selectableCatalog.value.map((item) => ({
			value: item.id,
			label: item.product.name,
			secondary: `${item.unitPrice ? `${formatMoney(item.unitPrice)} / ${productUnitLabels[item.product.unitCode]}` : `${item.packageName} · ${formatMoney(item.packagePrice)}`} · ${item.availableQuantity === null ? "disponibilité à confirmer" : `${item.availableQuantity} ${productUnitLabels[item.product.unitCode]} disponible(s)`}`
		})));
		const draftCatalogOptions = computed(() => catalog.value.map((item) => ({
			value: item.id,
			label: item.product.name,
			secondary: `${item.availabilityStatus === "AVAILABLE" ? "Disponible" : item.availabilityStatus === "ON_ORDER" ? "Sur commande" : "En rupture"} · ${item.unitPrice ? `${formatMoney(item.unitPrice)} / ${productUnitLabels[item.product.unitCode]}` : `${item.packageName ?? "Conditionnement"} · ${formatMoney(item.packagePrice ?? 0)}`}`
		})));
		function purchaseQuantityFor(line, catalogItem, unitType) {
			const minimum = catalogItem.minimumOrderQuantity ?? 0;
			if (unitType === "PACK") {
				const packSize = catalogItem.packageQuantity;
				return Math.max(Math.ceil(line.targetQuantity / packSize), Math.ceil(minimum / packSize));
			}
			return Math.round(Math.max(line.targetQuantity, minimum) * 1e3) / 1e3;
		}
		function makeOffer(line, catalogItem, supplier, unitType, unitPrice) {
			const purchaseQuantity = purchaseQuantityFor(line, catalogItem, unitType);
			const receivedQuantity = unitType === "PACK" ? purchaseQuantity * catalogItem.packageQuantity : purchaseQuantity;
			const status = catalogItem.availabilityStatus;
			const enoughStock = catalogItem.availableQuantity === null || catalogItem.availableQuantity >= receivedQuantity;
			const selectable = status === "ON_ORDER" || status === "AVAILABLE" && enoughStock;
			return {
				catalogItem,
				supplier,
				unitType,
				unitPrice,
				baseUnitPrice: unitType === "PACK" ? unitPrice / catalogItem.packageQuantity : unitPrice,
				totalCost: unitPrice * purchaseQuantity,
				purchaseQuantity,
				receivedQuantity,
				selectable,
				key: `${catalogItem.id}:${unitType}`
			};
		}
		function offersFor(line) {
			const offers = [];
			for (const catalogItem of quoteCatalog.value) {
				if (catalogItem.productId !== line.product.id) continue;
				const supplier = suppliers.value.find((item) => item.id === catalogItem.supplierId);
				if (!supplier) continue;
				if (catalogItem.unitPrice) offers.push(makeOffer(line, catalogItem, supplier, "BASE", Number(catalogItem.unitPrice)));
				if (catalogItem.packageName && catalogItem.packageQuantity && catalogItem.packagePrice) offers.push(makeOffer(line, catalogItem, supplier, "PACK", Number(catalogItem.packagePrice)));
			}
			return offers.sort((left, right) => {
				const priority = (offer) => {
					if (offer.selectable && offer.catalogItem.availabilityStatus === "AVAILABLE") return 0;
					if (offer.selectable) return 1;
					if (offer.catalogItem.availabilityStatus === "AVAILABLE") return 2;
					return 3;
				};
				return priority(left) - priority(right) || left.baseUnitPrice - right.baseUnitPrice || left.totalCost - right.totalCost;
			});
		}
		function bestOfferKey(line) {
			return offersFor(line).find((offer) => offer.selectable && offer.catalogItem.availabilityStatus === "AVAILABLE")?.key ?? "";
		}
		function chosenOffer(line) {
			const offers = offersFor(line);
			return offers.find((offer) => offer.key === line.offerKey && offer.selectable) ?? offers.find((offer) => offer.selectable) ?? null;
		}
		function offerStatusLabel(line, offer) {
			if (offer.catalogItem.availabilityStatus === "OUT_OF_STOCK") return "En rupture";
			if (offer.catalogItem.availabilityStatus === "ON_ORDER") return "Sur commande";
			if (!offer.selectable) return `Disponible : ${offer.catalogItem.availableQuantity} ${productUnitLabels[line.product.unitCode]} · quantité insuffisante`;
			return offer.catalogItem.availableQuantity === null ? "Disponible · quantité à confirmer" : `Disponible : ${offer.catalogItem.availableQuantity} ${productUnitLabels[line.product.unitCode]}`;
		}
		function effectiveOfferTotal(line, offer) {
			return (line.unitPriceOverride ?? offer.unitPrice) * offer.purchaseQuantity;
		}
		function refreshLineOffer(line) {
			if (!offersFor(line).some((offer) => offer.key === line.offerKey && offer.selectable)) line.offerKey = offersFor(line).find((offer) => offer.selectable)?.key ?? "";
		}
		function selectedCatalogItem(catalogItemId) {
			return selectableCatalog.value.find((item) => item.id === catalogItemId);
		}
		function catalogItemById(catalogItemId) {
			return catalog.value.find((item) => item.id === catalogItemId);
		}
		function purchaseUnitOptions(item) {
			const options = [];
			if (item.unitPrice) options.push({
				value: "BASE",
				label: `${productUnitLabels[item.product.unitCode]} · ${formatMoney(item.unitPrice)}`
			});
			if (item.packageName && item.packagePrice) options.push({
				value: "PACK",
				label: `${item.packageName} (${item.packageQuantity} ${productUnitLabels[item.product.unitCode]}) · ${formatMoney(item.packagePrice)}`
			});
			return options;
		}
		const proFormaGroups = computed(() => {
			const groups = /* @__PURE__ */ new Map();
			for (const line of planLines.value.filter((item) => item.selected && item.targetQuantity > 0)) {
				const offer = chosenOffer(line);
				if (!offer) continue;
				const purchaseQuantity = offer.purchaseQuantity;
				const receivedQuantity = offer.receivedQuantity;
				const unitPrice = line.unitPriceOverride ?? offer.unitPrice;
				const subtotal = effectiveOfferTotal(line, offer);
				const existing = groups.get(offer.supplier.id) ?? {
					supplier: offer.supplier,
					lines: [],
					total: 0
				};
				existing.lines.push({
					product: line.product,
					offer,
					targetQuantity: line.targetQuantity,
					purchaseQuantity,
					receivedQuantity,
					unitPrice,
					subtotal
				});
				existing.total += subtotal;
				groups.set(offer.supplier.id, existing);
			}
			return [...groups.values()].sort((left, right) => left.supplier.name.localeCompare(right.supplier.name));
		});
		const statusLabels = {
			DRAFT: "Brouillon",
			PENDING_VALIDATION: "À valider",
			VALIDATED: "Validée",
			SENT: "Envoyée",
			PARTIALLY_RECEIVED: "Partiellement reçue",
			SUBMITTED: "Envoyée",
			CONFIRMED: "Confirmée",
			RECEIVED: "Réceptionnée",
			CANCELLED: "Annulée"
		};
		const statusFilterOptions = [{
			value: "",
			label: "Tous"
		}, ...Object.entries(statusLabels).map(([value, label]) => ({
			value,
			label
		}))];
		const statusClass = {
			DRAFT: "neutral",
			PENDING_VALIDATION: "progress",
			VALIDATED: "progress",
			SENT: "progress",
			PARTIALLY_RECEIVED: "progress",
			SUBMITTED: "progress",
			CONFIRMED: "progress",
			RECEIVED: "paid",
			CANCELLED: "neutral"
		};
		const terminalLabels = {
			DRAFT: "À valider",
			PENDING_VALIDATION: "À valider",
			VALIDATED: "À envoyer",
			SENT: "En cours",
			PARTIALLY_RECEIVED: "Réception partielle",
			RECEIVED: "Stock mis à jour",
			CANCELLED: "Clôturée"
		};
		const nextStatuses = {
			DRAFT: ["PENDING_VALIDATION", "CANCELLED"],
			PENDING_VALIDATION: [
				"DRAFT",
				"VALIDATED",
				"CANCELLED"
			],
			VALIDATED: ["SENT", "CANCELLED"],
			SENT: ["CANCELLED"],
			PARTIALLY_RECEIVED: [],
			SUBMITTED: ["CONFIRMED", "CANCELLED"],
			CONFIRMED: ["CANCELLED"],
			RECEIVED: [],
			CANCELLED: []
		};
		const { role: workspaceRole } = useWorkspaceRole();
		const canManageOrders = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const filteredOrders = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return orders.value.filter((order) => {
				const day = order.createdAt.slice(0, 10);
				return (!term || [
					order.reference,
					order.supplier.name,
					...order.items.map((item) => item.productName)
				].some((value) => value.toLocaleLowerCase().includes(term))) && (!from.value || day >= from.value) && (!to.value || day <= to.value) && (!supplierFilter.value || order.supplierId === supplierFilter.value) && (!statusFilter.value || order.status === statusFilter.value);
			});
		});
		function canUpdate(order) {
			return canManageOrders.value;
		}
		function incomingQuantity(productId) {
			return orders.value.filter((order) => [
				"VALIDATED",
				"SENT",
				"PARTIALLY_RECEIVED"
			].includes(order.status)).reduce((sum, order) => {
				const receivedByItem = /* @__PURE__ */ new Map();
				for (const receipt of order.receipts ?? []) {
					if (receipt.status !== "VALIDATED") continue;
					for (const line of receipt.items) receivedByItem.set(line.purchaseOrderItemId, (receivedByItem.get(line.purchaseOrderItemId) ?? 0) + line.acceptedQuantity);
				}
				return sum + order.items.filter((item) => item.productId === productId).reduce((itemSum, item) => itemSum + Math.max(0, item.baseQuantity - (receivedByItem.get(item.id) ?? 0)), 0);
			}, 0);
		}
		function forecastStock(product) {
			return product.stockQuantity + incomingQuantity(product.id);
		}
		function initializePlanLines() {
			planLines.value = products.value.map((product) => {
				const stockTarget = product.maximumStock ?? product.minimumStock;
				const forecast = forecastStock(product);
				const targetQuantity = Math.max(0, Math.round((stockTarget - forecast) * 1e3) / 1e3);
				return {
					product,
					selected: forecast <= product.minimumStock && targetQuantity > 0,
					targetQuantity,
					offerKey: "",
					unitPriceOverride: null
				};
			});
		}
		async function loadOrders() {
			loadingOrders.value = true;
			try {
				orders.value = await api.request("/purchase-orders");
				if (products.value.length) initializePlanLines();
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loadingOrders.value = false;
			}
		}
		async function loadProducts() {
			loadingProducts.value = true;
			productsLoadFailed.value = false;
			try {
				const allProducts = await api.request("/products?includeInactive=true");
				products.value = allProducts.filter((product) => product.isActive);
				inactiveProductCount.value = allProducts.length - products.value.length;
				if (!loadingOrders.value) initializePlanLines();
			} catch (error) {
				products.value = [];
				inactiveProductCount.value = 0;
				productsLoadFailed.value = true;
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loadingProducts.value = false;
			}
		}
		async function loadQuotes() {
			if (!suppliers.value.length) {
				quoteCatalog.value = [];
				return;
			}
			loadingQuotes.value = true;
			quoteError.value = "";
			try {
				const results = await Promise.allSettled(suppliers.value.map((supplier) => api.request(`/suppliers/${supplier.id}/catalog`)));
				const failed = results.filter((result) => result.status === "rejected");
				quoteCatalog.value = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
				for (const line of planLines.value) refreshLineOffer(line);
				if (failed.length) quoteError.value = `Les tarifs de ${failed.length} fournisseur(s) n’ont pas pu être chargés. Vérifiez la connexion puis relancez la comparaison.`;
			} finally {
				loadingQuotes.value = false;
			}
		}
		async function loadSuppliers() {
			loadingSuppliers.value = true;
			supplierLoadFailed.value = false;
			try {
				suppliers.value = await api.request("/suppliers");
			} catch (error) {
				suppliers.value = [];
				supplierLoadFailed.value = true;
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loadingSuppliers.value = false;
			}
		}
		async function onSupplierChange() {
			catalog.value = [];
			lines.value = [{
				catalogItemId: "",
				quantity: 1,
				unitType: "BASE"
			}];
			if (!supplierId.value) return;
			loadingCatalog.value = true;
			catalogLoadFailed.value = false;
			errorMessage.value = "";
			try {
				catalog.value = await api.request(`/suppliers/${supplierId.value}/catalog`);
			} catch (error) {
				catalog.value = [];
				catalogLoadFailed.value = true;
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loadingCatalog.value = false;
			}
		}
		function updateDraftLine(line) {
			const item = catalogItemById(line.catalogItemId);
			if (!item) return;
			const preferredType = item.unitPrice ? "BASE" : "PACK";
			line.unitType = preferredType;
			line.unitPrice = Number(preferredType === "PACK" ? item.packagePrice : item.unitPrice);
		}
		function updateDraftUnitType(line) {
			const item = catalogItemById(line.catalogItemId);
			if (!item) return;
			const price = line.unitType === "PACK" ? item.packagePrice : item.unitPrice;
			if (price) line.unitPrice = Number(price);
		}
		function toggleForm() {
			showForm.value = !showForm.value;
			if (!showForm.value) closeForm();
		}
		function closeForm() {
			showForm.value = false;
			supplierId.value = "";
			expectedDeliveryDate.value = "";
			catalog.value = [];
			lines.value = [{
				catalogItemId: "",
				quantity: 1,
				unitType: "BASE"
			}];
		}
		async function updateStatus(id, status) {
			savingId.value = id;
			errorMessage.value = "";
			try {
				await api.request(`/purchase-orders/${id}/status`, {
					method: "PATCH",
					body: { status }
				});
				notice.value = status === "CANCELLED" ? "La commande a été annulée avec sa trace conservée." : "Statut mis à jour. Le stock ne change qu’à la validation d’une réception.";
				await Promise.all([
					loadOrders(),
					loadSuppliers(),
					loadProducts(),
					loadQuotes()
				]);
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				savingId.value = "";
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_NuxtLink = NuxtLink;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: view.value === "history" ? "Commandes fournisseurs" : "Besoins de réapprovisionnement",
				subtitle: "Planifiez les achats à partir du stock et des commandes en cours"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (view.value === "operations" && canManageOrders.value) {
							_push(`<button class="primary-button"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showForm.value ? "Fermer" : "Nouvelle commande")}</button>`);
						} else _push(`<!---->`);
					} else return [view.value === "operations" && canManageOrders.value ? (openBlock(), createBlock("button", {
						key: 0,
						class: "primary-button",
						onClick: toggleForm
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(showForm.value ? "Fermer" : "Nouvelle commande"), 1)])) : createCommentVNode("", true)];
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
			if (view.value === "operations") {
				_push(`<section class="panel data-panel procurement-needs-panel" data-tour-scope="procurement-needs-panel"><div class="panel-heading"><div><h2 data-tour="procurement-needs-panel">Comparateur de fournisseurs</h2><p>Choisissez les produits à réapprovisionner. Les prix sont ramenés à l’unité de stock.</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loadingQuotes.value || !suppliers.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(loadingQuotes.value ? "Comparaison…" : "Comparer les tarifs")}</button><button class="secondary-button" data-tour="procurement-proforma-button"${ssrIncludeBooleanAttr(!proFormaGroups.value.length) ? " disabled" : ""} title="Sélectionnez un produit et une offre fournisseur pour préparer le PDF.">`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` Imprimer le préformat PDF</button></div></div><p class="procurement-proforma-hint" data-tour="proforma-how-to"> Préformat = document indicatif imprimable en PDF. Il se prépare après sélection d’un produit et d’une offre; créer un brouillon fournisseur est une étape distincte. </p>`);
				if (loadingProducts.value) _push(`<div class="data-message">Chargement des produits…</div>`);
				else if (products.value.length === 0) {
					_push(`<div class="empty-state" data-tour="procurement-need-row">`);
					_push(ssrRenderComponent(unref(Truck), { size: 28 }, null, _parent));
					_push(`<strong>${ssrInterpolate(productsLoadFailed.value ? "Impossible de charger les produits" : inactiveProductCount.value ? "Aucun produit actif" : "Aucun produit enregistré dans cette base")}</strong>`);
					if (productsLoadFailed.value) _push(`<span>Vérifiez la connexion à l’API.</span>`);
					else if (inactiveProductCount.value) _push(`<span>${ssrInterpolate(inactiveProductCount.value)} produit(s) sont archivés. Réactivez-les depuis le catalogue pour les commander.</span>`);
					else _push(`<span>Si tes produits existent ailleurs, vérifie que le front et l’API utilisent la même base de données.</span>`);
					if (!productsLoadFailed.value) _push(ssrRenderComponent(_component_NuxtLink, {
						class: "secondary-button link-button",
						to: "/produits"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Ouvrir le catalogue`);
							else return [createTextVNode("Ouvrir le catalogue")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</div>`);
				} else {
					_push(`<div class="table-wrap"><table><thead><tr><th>À commander</th><th>Produit</th><th>Stock prévisionnel</th><th>Quantité à acheter</th><th>Comparaison fournisseurs</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(planLines.value, (line, index) => {
						_push(`<tr${ssrRenderAttr("data-tour", index === 0 ? "procurement-need-row" : void 0)}><td><input${ssrIncludeBooleanAttr(Array.isArray(line.selected) ? ssrLooseContain(line.selected, null) : line.selected) ? " checked" : ""} type="checkbox"${ssrRenderAttr("data-tour", index === 0 ? "procurement-need-select" : void 0)}${ssrRenderAttr("aria-label", `Sélectionner ${line.product.name}`)}></td><td><strong>${ssrInterpolate(line.product.name)}</strong><span>${ssrInterpolate(line.product.sku)} · Seuil min. : ${ssrInterpolate(line.product.minimumStock)} · Cible : ${ssrInterpolate(line.product.maximumStock ?? line.product.minimumStock)} ${ssrInterpolate(unref(productUnitLabels)[line.product.unitCode])}</span></td><td>${ssrInterpolate(line.product.stockQuantity)} ${ssrInterpolate(unref(productUnitLabels)[line.product.unitCode])}<span>En commande : ${ssrInterpolate(incomingQuantity(line.product.id))}</span><span>Prévision : ${ssrInterpolate(forecastStock(line.product))} ${ssrInterpolate(unref(productUnitLabels)[line.product.unitCode])}</span></td><td><input${ssrRenderAttr("value", line.targetQuantity)} type="number" min="0.001" step="0.001"${ssrRenderAttr("data-tour", index === 0 ? "procurement-need-quantity" : void 0)}${ssrRenderAttr("aria-label", `Quantité à acheter pour ${line.product.name}`)}></td><td>`);
						if (line.selected) {
							_push(`<div class="offer-choices"><!--[-->`);
							ssrRenderList$2(offersFor(line), (offer) => {
								_push(`<label class="${ssrRenderClass([{
									"is-best": offer.key === bestOfferKey(line),
									"is-unavailable": !offer.selectable
								}, "offer-choice"])}"><input${ssrIncludeBooleanAttr(ssrLooseEqual(line.offerKey, offer.key)) ? " checked" : ""} type="radio"${ssrRenderAttr("name", `offer-${line.product.id}`)}${ssrRenderAttr("value", offer.key)}${ssrIncludeBooleanAttr(!offer.selectable) ? " disabled" : ""}${ssrRenderAttr("data-tour", offer.key === _ctx.guidedOfferKey(line) ? "procurement-need-offer" : void 0)}><span class="offer-choice-info"><strong>${ssrInterpolate(offer.supplier.name)} `);
								if (offer.key === bestOfferKey(line)) _push(`<small>Meilleur prix disponible</small>`);
								else _push(`<!---->`);
								_push(`</strong><span>${ssrInterpolate(unref(formatMoney)(offer.baseUnitPrice))} / ${ssrInterpolate(unref(productUnitLabels)[line.product.unitCode])} · Total ${ssrInterpolate(unref(formatMoney)(effectiveOfferTotal(line, offer)))}</span><span>${ssrInterpolate(offerStatusLabel(line, offer))} · Minimum ${ssrInterpolate(offer.catalogItem.minimumOrderQuantity ?? "aucun")} ${ssrInterpolate(unref(productUnitLabels)[line.product.unitCode])} · Délai ${ssrInterpolate(offer.supplier.usualLeadTimeDays ?? "à confirmer")} j · Tarif du ${ssrInterpolate(unref(formatDate)(offer.catalogItem.updatedAt, { dateStyle: "short" }))}</span></span></label>`);
							});
							_push(`<!--]-->`);
							if (offersFor(line).length === 0) {
								_push(`<p class="muted-text"> Aucune offre enregistrée pour ce produit. `);
								_push(ssrRenderComponent(_component_NuxtLink, { to: "/fournisseurs" }, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(`Ajouter les tarifs fournisseur`);
										else return [createTextVNode("Ajouter les tarifs fournisseur")];
									}),
									_: 2
								}, _parent));
								_push(`</p>`);
							} else _push(`<!---->`);
							if (chosenOffer(line)) _push(`<label class="offer-price-override"> Prix de commande par ${ssrInterpolate(chosenOffer(line)?.unitType === "PACK" ? chosenOffer(line)?.catalogItem.packageName : unref(productUnitLabels)[line.product.unitCode])} (Ar) <input type="number" min="0.01" step="0.01"${ssrRenderAttr("value", line.unitPriceOverride ?? "")}${ssrRenderAttr("placeholder", String(chosenOffer(line)?.unitPrice ?? ""))}><small>Facultatif : vide pour conserver le tarif fournisseur enregistré.</small></label>`);
							else _push(`<!---->`);
							_push(`</div>`);
						} else _push(`<span class="muted-text">Sélectionnez ce produit pour comparer les offres.</span>`);
						_push(`</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				if (quoteError.value) _push(`<p class="empty-select" role="status">${ssrInterpolate(quoteError.value)}</p>`);
				else _push(`<!---->`);
				if (proFormaGroups.value.length) {
					_push(`<div class="quote-summary"><h3>Récapitulatif recommandé</h3><!--[-->`);
					ssrRenderList$2(proFormaGroups.value, (group) => {
						_push(`<div class="quote-summary-row"><span><strong>${ssrInterpolate(group.supplier.name)}</strong> · ${ssrInterpolate(group.lines.length)} produit(s)</span><strong>${ssrInterpolate(unref(formatMoney)(group.total))}</strong></div>`);
					});
					_push(`<!--]--><label class="quote-delivery-date" data-tour="procurement-delivery-date">Date de livraison prévue<input${ssrRenderAttr("value", expectedDeliveryDate.value)} type="date"></label><p>Chaque fournisseur recevra son propre brouillon. Le stock reste inchangé tant que la réception n’est pas validée.</p>`);
					if (canManageOrders.value) _push(`<button class="primary-button" data-tour="procurement-order-draft-button" type="button"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>${ssrInterpolate(saving.value ? "Création des brouillons…" : `Créer ${proFormaGroups.value.length} brouillon(s) fournisseur`)}</button>`);
					else _push(`<!---->`);
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</section>`);
			} else _push(`<!---->`);
			if (view.value === "operations" && showForm.value && canManageOrders.value) {
				_push(`<section class="panel form-panel"><div class="panel-heading"><div><h2>Créer un bon de commande</h2><p>La commande est d’abord créée en brouillon. Elle ne modifie jamais le stock.</p></div></div><form class="business-form">`);
				if (loadingSuppliers.value) _push(`<label class="form-wide">Fournisseur <span class="empty-select">Chargement des fournisseurs…</span></label>`);
				else if (suppliers.value.length) {
					_push(`<label class="form-wide">Fournisseur `);
					_push(ssrRenderComponent(_component_SearchSelect, {
						modelValue: supplierId.value,
						"onUpdate:modelValue": [($event) => supplierId.value = $event, onSupplierChange],
						options: supplierOptions.value,
						"aria-label": "Fournisseur de la commande",
						placeholder: "Choisir un fournisseur",
						"search-placeholder": "Rechercher un fournisseur…",
						"empty-message": "Aucun fournisseur trouvé."
					}, null, _parent));
					_push(`</label>`);
				} else if (supplierLoadFailed.value) _push(`<p class="empty-select form-wide" role="status">Impossible de charger les fournisseurs.</p>`);
				else _push(`<p class="empty-select form-wide" role="status">Aucun fournisseur disponible.</p>`);
				if (supplierId.value) _push(`<label>Date de livraison prévue<input${ssrRenderAttr("value", expectedDeliveryDate.value)} type="date"></label>`);
				else _push(`<!---->`);
				if (supplierId.value) {
					_push(`<div class="form-wide purchase-lines">`);
					if (loadingCatalog.value) _push(`<p class="data-message">Chargement du catalogue fournisseur…</p>`);
					else if (selectableCatalog.value.length) {
						_push(`<!--[--><!--[-->`);
						ssrRenderList$2(lines.value, (line, index) => {
							_push(`<div class="purchase-line"><label>Article du catalogue `);
							_push(ssrRenderComponent(_component_SearchSelect, {
								modelValue: line.catalogItemId,
								"onUpdate:modelValue": [($event) => line.catalogItemId = $event, ($event) => line.unitType = selectedCatalogItem(line.catalogItemId)?.unitPrice ? "BASE" : "PACK"],
								options: catalogOptions.value,
								"aria-label": "Article de la commande",
								placeholder: "Choisir un article",
								"search-placeholder": "Rechercher un article…",
								"empty-message": "Aucun article trouvé."
							}, null, _parent));
							_push(`</label>`);
							if (selectedCatalogItem(line.catalogItemId)?.packageName) {
								_push(`<label>Conditionnement `);
								_push(ssrRenderComponent(_component_SearchSelect, {
									modelValue: line.unitType,
									"onUpdate:modelValue": ($event) => line.unitType = $event,
									options: purchaseUnitOptions(selectedCatalogItem(line.catalogItemId)),
									"aria-label": "Conditionnement d’achat",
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
					} else if (catalogLoadFailed.value) _push(`<p class="empty-select" role="status">Impossible de charger les articles du fournisseur.</p>`);
					else _push(`<p class="empty-select" role="status">Aucun article disponible pour ce fournisseur.</p>`);
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`<div class="form-actions form-wide"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !selectableCatalog.value.length) ? " disabled" : ""}>${ssrInterpolate(saving.value ? "Enregistrement…" : "Créer le brouillon")}</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			if (view.value === "history") {
				_push(`<section class="panel data-panel" data-tour="purchase-order-history" data-tour-scope="purchase-order-panel"><div class="panel-heading"><div><h2>Commandes fournisseurs</h2><p>${ssrInterpolate(filteredOrders.value.length)} commande(s) affichée(s) sur ${ssrInterpolate(orders.value.length)} chargée(s)</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loadingOrders.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !filteredOrders.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Référence, fournisseur, article…"></label><label>Du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label><label>Fournisseur `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: supplierFilter.value,
					"onUpdate:modelValue": ($event) => supplierFilter.value = $event,
					options: supplierFilterOptions.value,
					"aria-label": "Filtrer par fournisseur",
					placeholder: "Tous les fournisseurs",
					"search-placeholder": "Rechercher un fournisseur…",
					"empty-message": "Aucun fournisseur trouvé."
				}, null, _parent));
				_push(`</label><label>Statut`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: statusFilter.value,
					"onUpdate:modelValue": ($event) => statusFilter.value = $event,
					options: statusFilterOptions,
					"aria-label": "Filtrer par statut de commande",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label></div>`);
				if (loadingOrders.value) _push(`<div class="data-message">Chargement des commandes…</div>`);
				else if (filteredOrders.value.length === 0) {
					_push(`<div class="empty-state">`);
					_push(ssrRenderComponent(unref(Truck), { size: 28 }, null, _parent));
					_push(`<strong>Aucune commande fournisseur</strong><span>Créez une commande pour réapprovisionner le stock.</span></div>`);
				} else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Référence</th><th>Fournisseur</th><th>Articles</th><th>Montant total</th><th>Livraison prévue</th><th>Statut</th><th>Action</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredOrders.value, (order) => {
						_push(`<tr><td><strong>${ssrInterpolate(order.reference)}</strong><span>${ssrInterpolate(order.createdBy ? `${order.createdBy.firstName} ${order.createdBy.lastName}` : "—")}</span></td><td>${ssrInterpolate(order.supplier.name)}</td><td><details class="line-details"><summary>${ssrInterpolate(order.items.length)} article(s)</summary><!--[-->`);
						ssrRenderList$2(order.items, (item) => {
							_push(`<div>${ssrInterpolate(item.quantity)} ${ssrInterpolate(item.unitLabel)} × ${ssrInterpolate(item.productName)} · ${ssrInterpolate(unref(formatMoney)(item.subtotal))}</div>`);
						});
						_push(`<!--]--></details></td><td><strong>${ssrInterpolate(unref(formatMoney)(order.total))}</strong></td><td>${ssrInterpolate(order.expectedDeliveryDate ? unref(formatDate)(order.expectedDeliveryDate, { dateStyle: "short" }) : "—")}<span>Créée le ${ssrInterpolate(unref(formatDate)(order.createdAt, { dateStyle: "short" }))}</span></td><td><span data-tour="purchase-order-status" class="${ssrRenderClass([statusClass[order.status], "badge"])}">${ssrInterpolate(statusLabels[order.status])}</span></td><td>`);
						if (canManageOrders.value && order.status === "DRAFT") _push(`<button class="table-action" type="button">Modifier</button>`);
						else _push(`<!---->`);
						if (canManageOrders.value && order.status === "DRAFT") _push(`<button class="table-action danger" type="button"${ssrIncludeBooleanAttr(savingId.value === order.id) ? " disabled" : ""}>Supprimer</button>`);
						else _push(`<!---->`);
						if (canUpdate() && nextStatuses[order.status].length) _push(ssrRenderComponent(_component_SearchSelect, {
							class: "inline-select",
							"model-value": order.status,
							options: nextStatuses[order.status].map((status) => ({
								value: status,
								label: statusLabels[status]
							})),
							disabled: savingId.value === order.id,
							"aria-label": "Mettre à jour la commande",
							searchable: false,
							"onUpdate:modelValue": ($event) => updateStatus(order.id, $event)
						}, null, _parent));
						else _push(`<!---->`);
						if (["SENT", "PARTIALLY_RECEIVED"].includes(order.status)) _push(ssrRenderComponent(_component_NuxtLink, {
							class: "table-action",
							to: "/receptions"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Réceptionner`);
								else return [createTextVNode("Réceptionner")];
							}),
							_: 2
						}, _parent));
						else _push(`<!---->`);
						if (![
							"DRAFT",
							"PENDING_VALIDATION",
							"CANCELLED"
						].includes(order.status)) _push(ssrRenderComponent(_component_NuxtLink, {
							class: "table-action",
							to: "/factures-fournisseurs"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Factures`);
								else return [createTextVNode("Factures")];
							}),
							_: 2
						}, _parent));
						else _push(`<!---->`);
						if (!canUpdate() || !nextStatuses[order.status].length) _push(`<span class="muted-text">${ssrInterpolate(terminalLabels[order.status] || "Lecture seule")}</span>`);
						else _push(`<!---->`);
						_push(`</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			if (view.value === "history" && draftOrder.value) {
				_push(`<section class="panel form-panel"><div class="panel-heading"><div><h2>Modifier le brouillon ${ssrInterpolate(draftOrder.value.reference)}</h2><p>${ssrInterpolate(draftOrder.value.supplier.name)} · le stock ne change pas</p></div><button class="secondary-button" type="button">Fermer</button></div><form class="purchase-form form-grid"><label class="form-wide">Date de livraison prévue<input${ssrRenderAttr("value", expectedDeliveryDate.value)} type="date"></label><div class="form-wide">`);
				if (draftLines.value.length) {
					_push(`<div class="purchase-lines"><!--[-->`);
					ssrRenderList$2(draftLines.value, (line, index) => {
						_push(`<div class="line-entry"><label>Article `);
						_push(ssrRenderComponent(_component_SearchSelect, {
							modelValue: line.catalogItemId,
							"onUpdate:modelValue": [($event) => line.catalogItemId = $event, ($event) => updateDraftLine(line)],
							options: draftCatalogOptions.value,
							"aria-label": "Article du brouillon",
							placeholder: "Choisir un article"
						}, null, _parent));
						_push(`</label>`);
						if (catalogItemById(line.catalogItemId)) {
							_push(`<label>Conditionnement `);
							_push(ssrRenderComponent(_component_SearchSelect, {
								modelValue: line.unitType,
								"onUpdate:modelValue": [($event) => line.unitType = $event, ($event) => updateDraftUnitType(line)],
								options: purchaseUnitOptions(catalogItemById(line.catalogItemId)),
								"aria-label": "Conditionnement du brouillon",
								searchable: false
							}, null, _parent));
							_push(`</label>`);
						} else _push(`<!---->`);
						_push(`<label>Quantité<input${ssrRenderAttr("value", line.quantity)} type="number" min="0.001"${ssrRenderAttr("step", line.unitType === "PACK" ? 1 : .001)} required></label><label>Prix unitaire<input${ssrRenderAttr("value", line.unitPrice)} type="number" min="0.01" step="0.01" required></label>`);
						if (draftLines.value.length > 1) {
							_push(`<button class="icon-button remove-line" type="button" aria-label="Retirer la ligne">`);
							_push(ssrRenderComponent(unref(X), { size: 17 }, null, _parent));
							_push(`</button>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<p class="empty-select">Aucun article dans le catalogue de ce fournisseur.</p>`);
				_push(`<button class="text-button add-line" type="button"${ssrIncludeBooleanAttr(!draftCatalogOptions.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Plus), { size: 15 }, null, _parent));
				_push(` Ajouter un article</button></div><div class="form-actions form-wide"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !draftLines.value.length) ? " disabled" : ""}>${ssrInterpolate(saving.value ? "Enregistrement…" : "Enregistrer le brouillon")}</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/approvisionnements.vue
var _sfc_setup = approvisionnements_vue_vue_type_script_setup_true_lang_default.setup;
approvisionnements_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/approvisionnements.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var approvisionnements_default = approvisionnements_vue_vue_type_script_setup_true_lang_default;

export { approvisionnements_default as default };
//# sourceMappingURL=approvisionnements-BcrIOHKr.mjs.map
