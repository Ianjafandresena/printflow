import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { _ as _plugin_vue_export_helper_default, a as useRoute, u as useApi, b as useAuth, c as useCompanyContext, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, computed, ref, watch, mergeProps, withCtx, unref, openBlock, createBlock, createVNode, createTextVNode, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderStyle, ssrRenderClass } from 'vue/server-renderer';
import { Plus, RefreshCw, Package, X, History } from 'lucide-vue-next';

// app/components/StockNavigation.vue?vue&type=script&setup=true&lang.ts
var StockNavigation_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "StockNavigation",
	__ssrInlineRender: true,
	setup(__props) {
		const auth = useAuth();
		const companyContext = useCompanyContext();
		const managerRoles = [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER"
		];
		const isManager = computed(() => {
			if (auth.user.value?.requiresCompanyContext) {
				const role = companyContext.current.value?.membership.role;
				return Boolean(role && managerRoles.includes(role));
			}
			return ["ADMIN", "MANAGER"].includes(auth.user.value?.role ?? "");
		});
		const items = computed(() => [
			{
				label: "État des stocks",
				to: "/gestion-stock/etat"
			},
			...isManager.value ? [{
				label: "Mouvements",
				to: "/gestion-stock/mouvements"
			}, {
				label: "Inventaires",
				to: "/gestion-stock/inventaires"
			}] : [],
			{
				label: "Alertes",
				to: "/gestion-stock/alertes"
			}
		]);
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<nav${ssrRenderAttrs(mergeProps({
				class: "stock-subnav",
				"aria-label": "Sections de gestion de stock"
			}, _attrs))} data-v-468367cf><!--[-->`);
			ssrRenderList$2(items.value, (item) => {
				_push(ssrRenderComponent(_component_NuxtLink, {
					key: item.to,
					to: item.to,
					"exact-active-class": item.to === "/gestion-stock" ? "stock-tab-active" : void 0,
					"active-class": "stock-tab-active"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(item.label)}`);
						else return [createTextVNode(toDisplayString(item.label), 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></nav>`);
		};
	}
});
// app/components/StockNavigation.vue
var _sfc_setup$2 = StockNavigation_vue_vue_type_script_setup_true_lang_default.setup;
StockNavigation_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/StockNavigation.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var StockNavigation_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(StockNavigation_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-468367cf"]]), { __name: "StockNavigation" });
// app/components/StockPagination.vue?vue&type=script&setup=true&lang.ts
var StockPagination_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "StockPagination",
	__ssrInlineRender: true,
	props: {
		page: {},
		pageSize: {},
		total: {},
		disabled: { type: Boolean }
	},
	emits: ["change"],
	setup(__props) {
		const props = __props;
		const start = computed(() => (props.page - 1) * props.pageSize + 1);
		const end = computed(() => Math.min(props.page * props.pageSize, props.total));
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.total > __props.pageSize) _push(`<div${ssrRenderAttrs(mergeProps({ class: "stock-pagination" }, _attrs))} data-v-e2520299><span data-v-e2520299>${ssrInterpolate(start.value)}–${ssrInterpolate(end.value)} sur ${ssrInterpolate(__props.total)}</span><div data-v-e2520299><button class="secondary-button"${ssrIncludeBooleanAttr(__props.disabled || __props.page <= 1) ? " disabled" : ""} data-v-e2520299>Précédent</button><button class="secondary-button"${ssrIncludeBooleanAttr(__props.disabled || end.value >= __props.total) ? " disabled" : ""} data-v-e2520299>Suivant</button></div></div>`);
			else _push(`<!---->`);
		};
	}
});
// app/components/StockPagination.vue
var _sfc_setup$1 = StockPagination_vue_vue_type_script_setup_true_lang_default.setup;
StockPagination_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/StockPagination.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var StockPagination_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(StockPagination_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-e2520299"]]), { __name: "StockPagination" });
// app/components/StockWorkspace.vue?vue&type=script&setup=true&lang.ts
var pageSize = 20;
var StockWorkspace_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "StockWorkspace",
	__ssrInlineRender: true,
	setup(__props) {
		const route = useRoute();
		const api = useApi();
		const auth = useAuth();
		const companyContext = useCompanyContext();
		const view = computed(() => {
			const suffix = route.path.split("/").filter(Boolean).pop();
			return suffix === "gestion-stock" ? "dashboard" : suffix === "etat" ? "state" : suffix === "alertes" ? "alerts" : suffix === "mouvements" ? "movements" : suffix === "entrees" ? "entries" : suffix === "sorties" ? "exits" : suffix === "transferts" ? "transfers" : "counts";
		});
		const headings = {
			dashboard: {
				title: "Gestion de stock",
				subtitle: "Vue d’ensemble des quantités, mouvements et alertes",
				action: ""
			},
			state: {
				title: "État des stocks",
				subtitle: "Quantités disponibles par produit et dépôt",
				action: ""
			},
			alerts: {
				title: "Alertes de stock",
				subtitle: "Produits en rupture ou sous leur seuil minimum",
				action: ""
			},
			movements: {
				title: "Mouvements de stock",
				subtitle: "Journal complet des entrées, sorties et transferts",
				action: ""
			},
			entries: {
				title: "Entrées de stock",
				subtitle: "Saisissez les entrées hors réception des achats",
				action: "Nouvelle entrée"
			},
			exits: {
				title: "Sorties de stock",
				subtitle: "Enregistrez les consommations et autres sorties hors ventes",
				action: "Nouvelle sortie"
			},
			transfers: {
				title: "Transferts entre dépôts",
				subtitle: "Déplacez des quantités sans les compter comme consommation",
				action: "Nouveau transfert"
			},
			counts: {
				title: "Inventaires physiques",
				subtitle: "Comparez le stock théorique au comptage réel",
				action: "Démarrer un inventaire"
			}
		};
		const heading = computed(() => headings[view.value]);
		const isSaasUser = computed(() => Boolean(auth.user.value?.requiresCompanyContext));
		const role = computed(() => isSaasUser.value ? companyContext.current.value?.membership.role : auth.user.value?.role);
		const canManage = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER",
			"ADMIN"
		].includes(role.value ?? ""));
		const locations = ref([]);
		const products = ref([]);
		const suppliers = ref([]);
		const printingJobs = ref([]);
		const supplierReturnSources = ref([]);
		const exitDrafts = ref({
			items: [],
			total: 0,
			page: 1,
			pageSize: 20
		});
		const movementUsers = ref([]);
		const dashboard = ref(null);
		const result = ref({
			items: [],
			total: 0,
			page: 1,
			pageSize: 20
		});
		const selectedMovement = ref(null);
		const editingDraft = ref(null);
		const selectedProductStock = ref(null);
		const selectedCount = ref(null);
		const page = ref(1);
		const loading = ref(false);
		const draftsLoading = ref(false);
		const saving = ref(false);
		const exporting = ref(false);
		const showForm = ref(true);
		const showLocationForm = ref(false);
		const showReverseForm = ref(false);
		const notice = ref("");
		const errorMessage = ref("");
		const search = ref("");
		const category = ref("");
		const status = ref("");
		const typeFilter = ref("");
		const originFilter = ref("");
		const productFilter = ref("");
		const userFilter = ref("");
		const sort = ref("name");
		const direction = ref("asc");
		const locationId = ref("");
		const sourceLocationId = ref("");
		const destinationLocationId = ref("");
		const from = ref((/* @__PURE__ */ new Date(Date.now() - 25056e5)).toISOString().slice(0, 10));
		const to = ref((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
		const entryType = ref("MANUAL_ENTRY");
		const exitType = ref("INTERNAL_CONSUMPTION");
		const supplierId = ref("");
		const purchaseReceiptId = ref("");
		const reason = ref("");
		const reference = ref("");
		const destination = ref("");
		const sourceId = ref("");
		const comment = ref("");
		const newLocationName = ref("");
		const lines = ref([{
			productId: "",
			quantity: 1
		}]);
		const idempotencyKey = ref("");
		const idempotencyFingerprint = ref("");
		const reverseReason = ref("");
		const reverseComment = ref("");
		const draftPage = ref(1);
		const movementLabels = {
			SALE: "Vente",
			REFUND: "Remboursement",
			RECEIPT: "Réception d’achat",
			ADJUSTMENT: "Ajustement",
			MANUAL_ENTRY: "Entrée manuelle",
			INTERNAL_CONSUMPTION: "Consommation interne",
			PRODUCTION_CONSUMPTION: "Consommation de production",
			LOSS: "Perte / détérioration",
			EXPIRY: "Péremption",
			SUPPLIER_RETURN: "Retour fournisseur",
			CUSTOMER_RETURN: "Retour client",
			TRANSFER_IN: "Transfert entrant",
			TRANSFER_OUT: "Transfert sortant",
			INVENTORY_ADJUSTMENT: "Régularisation d’inventaire",
			OPENING_BALANCE: "Stock initial",
			REVERSAL: "Contre-passation"
		};
		const sourceLabels = {
			SALE: "Vente",
			PURCHASE_RECEIPT: "Réception d’achat",
			STOCK_ENTRY: "Entrée manuelle",
			PRINTING_JOB: "Commande d’impression",
			STOCK_TRANSFER: "Transfert",
			STOCK_COUNT: "Inventaire",
			SUPPLIER_RETURN: "Retour fournisseur",
			STOCK_EXIT_REVERSAL: "Contre-passation de sortie"
		};
		const selectedReturnSource = computed(() => supplierReturnSources.value.find((source) => source.id === purchaseReceiptId.value));
		const exitProductOptions = computed(() => exitType.value === "SUPPLIER_RETURN" ? (selectedReturnSource.value?.items ?? []).map((item) => ({
			id: item.productId,
			name: item.productName,
			sku: item.sku,
			remainingQuantity: item.remainingQuantity
		})) : products.value.map((product) => ({
			id: product.id,
			name: product.name,
			sku: product.sku
		})));
		const selectedLocationName = computed(() => locations.value.find((item) => item.id === locationId.value)?.name ?? "Dépôt principal");
		const maxFlow = computed(() => Math.max(1, ...(dashboard.value?.flow ?? []).flatMap((point) => [point.entries, point.exits])));
		const maxExit = computed(() => Math.max(1, ...(dashboard.value?.exitsByType ?? []).map((item) => item.quantity)));
		const maxValue = computed(() => Math.max(1, ...(dashboard.value?.valueTrend ?? []).map((item) => Number(item.value))));
		const stockBalances = ref([]);
		function quantity(value) {
			return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 3 }).format(Number(value));
		}
		function signedQuantity(value) {
			const number = Number(value);
			return `${number > 0 ? "+" : ""}${quantity(number)}`;
		}
		function shortDate(value) {
			return new Intl.DateTimeFormat("fr-FR", {
				day: "2-digit",
				month: "2-digit"
			}).format(new Date(value));
		}
		function barHeight(value, maximum) {
			return `${value === 0 ? 2 : Math.max(7, value / maximum * 100)}%`;
		}
		function movementQuery() {
			const params = new URLSearchParams({
				page: String(page.value),
				pageSize: String(pageSize)
			});
			if (search.value) params.set("search", search.value);
			if (view.value === "entries") params.set("type", "MANUAL_ENTRY,CUSTOMER_RETURN");
			if (view.value === "exits") params.set("type", "INTERNAL_CONSUMPTION,PRODUCTION_CONSUMPTION,LOSS,EXPIRY,SUPPLIER_RETURN,OTHER");
			if (view.value === "movements") {
				if (from.value) params.set("from", from.value);
				if (to.value) params.set("to", to.value);
				if (typeFilter.value) params.set("type", typeFilter.value);
				if (originFilter.value) params.set("origin", originFilter.value);
				if (productFilter.value) params.set("productId", productFilter.value);
				if (userFilter.value) params.set("userId", userFilter.value);
				if (locationId.value) params.set("locationId", locationId.value);
			}
			return params.toString();
		}
		async function loadLocations() {
			locations.value = await api.request("/stock/locations");
			if (!locationId.value && !["dashboard", "movements"].includes(view.value)) locationId.value = locations.value.find((item) => item.isDefault)?.id ?? locations.value[0]?.id ?? "";
		}
		async function loadProducts() {
			products.value = await api.request("/products");
			products.value = products.value.filter((product) => product.isActive && product.isStockTracked);
		}
		async function loadSuppliers() {
			suppliers.value = await api.request("/suppliers?includeInactive=true");
		}
		async function loadSupplierReturnSources() {
			if (!supplierId.value) {
				supplierReturnSources.value = [];
				purchaseReceiptId.value = "";
				return;
			}
			const params = new URLSearchParams({ supplierId: supplierId.value });
			supplierReturnSources.value = await api.request(`/stock/supplier-return-sources?${params.toString()}`);
			if (!supplierReturnSources.value.some((source) => source.id === purchaseReceiptId.value)) purchaseReceiptId.value = "";
		}
		async function loadExitDrafts() {
			draftsLoading.value = true;
			try {
				exitDrafts.value = await api.request(`/stock/exits?page=${draftPage.value}&pageSize=20`);
			} finally {
				draftsLoading.value = false;
			}
		}
		async function loadDashboard() {
			if (!locations.value.length) await loadLocations();
			const params = new URLSearchParams({
				from: from.value,
				to: to.value
			});
			if (locationId.value) params.set("locationId", locationId.value);
			dashboard.value = await api.request(`/stock/dashboard?${params.toString()}`);
		}
		async function loadState() {
			if (!locations.value.length) await loadLocations();
			const params = new URLSearchParams({
				page: String(page.value),
				pageSize: String(pageSize),
				sort: sort.value,
				direction: direction.value
			});
			if (locationId.value) params.set("locationId", locationId.value);
			if (search.value) params.set("search", search.value);
			if (category.value) params.set("category", category.value);
			if (view.value === "alerts") {
				const alerts = await api.request(`/stock/alerts?${params.toString()}`);
				result.value = alerts;
			} else {
				if (status.value) params.set("status", status.value);
				result.value = await api.request(`/stock/state?${params.toString()}`);
			}
		}
		async function loadMovements() {
			if (!locations.value.length) await loadLocations();
			const query = movementQuery();
			result.value = await api.request(`/stock/movements?${query}`);
		}
		async function loadTransfers() {
			if (!locations.value.length) await loadLocations();
			result.value = await api.request(`/stock/transfers?page=${page.value}&pageSize=${pageSize}`);
		}
		async function loadCounts() {
			if (!locations.value.length) await loadLocations();
			result.value = await api.request(`/stock/counts?page=${page.value}&pageSize=${pageSize}`);
		}
		async function loadStockBalances() {
			const allItems = [];
			let currentPage = 1;
			let total = 0;
			do {
				const params = new URLSearchParams({
					page: String(currentPage),
					pageSize: "100"
				});
				if (sourceLocationId.value) params.set("locationId", sourceLocationId.value);
				const stock = await api.request(`/stock/state?${params.toString()}`);
				allItems.push(...stock.items);
				total = stock.total;
				currentPage += 1;
			} while (allItems.length < total);
			stockBalances.value = allItems.map((item) => ({
				productId: item.id,
				quantity: item.quantity
			}));
		}
		async function loadPage() {
			loading.value = true;
			errorMessage.value = "";
			try {
				if (view.value === "dashboard") {
					await Promise.all([loadLocations(), loadDashboard()]);
					return;
				}
				if (view.value === "state" || view.value === "alerts") {
					await Promise.all([loadLocations(), loadState()]);
					return;
				}
				if ([
					"movements",
					"entries",
					"exits"
				].includes(view.value)) {
					await Promise.all([loadLocations(), loadMovements()]);
					if (view.value === "movements") {
						const [loadedProducts, loadedUsers] = await Promise.all([api.request("/products"), api.request("/stock/movement-users")]);
						products.value = loadedProducts;
						movementUsers.value = loadedUsers;
					}
					if (view.value === "entries" || view.value === "exits") {
						await loadProducts();
						if (view.value === "exits" && canManage.value) {
							await loadExitDrafts();
							if (exitType.value === "PRODUCTION_CONSUMPTION") await loadPrintingJobs();
							if (exitType.value === "SUPPLIER_RETURN") {
								await loadSuppliers();
								if (supplierId.value) await loadSupplierReturnSources();
							}
						}
					}
					return;
				}
				if (view.value === "transfers") {
					await Promise.all([
						loadLocations(),
						loadProducts(),
						loadTransfers()
					]);
					await loadStockBalances();
					return;
				}
				await Promise.all([loadLocations(), loadCounts()]);
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		function setPage(nextPage) {
			page.value = nextPage;
			loadPage();
		}
		function sortIndicator(column) {
			return sort.value === column ? direction.value === "asc" ? "↑" : "↓" : "";
		}
		function toggleForm() {
			if (showForm.value) {
				closeForm();
				return;
			}
			if (view.value === "exits") resetForm();
			showForm.value = true;
		}
		function closeForm() {
			showForm.value = false;
			if (view.value === "exits") resetForm();
		}
		function resetForm() {
			reason.value = "";
			reference.value = "";
			destination.value = "";
			sourceId.value = "";
			supplierId.value = "";
			purchaseReceiptId.value = "";
			supplierReturnSources.value = [];
			comment.value = "";
			lines.value = [{
				productId: "",
				quantity: 1
			}];
			editingDraft.value = null;
			idempotencyKey.value = "";
			idempotencyFingerprint.value = "";
		}
		function remainingReturnQuantity(productId) {
			return selectedReturnSource.value?.items.find((item) => item.productId === productId)?.remainingQuantity;
		}
		function draftLinesSummary(draft) {
			return draft.lines.map((line) => `${line.product?.name ?? "Produit"} : ${quantity(line.quantity)}`).join(" · ");
		}
		function setDraftPage(nextPage) {
			draftPage.value = nextPage;
			loadExitDrafts().catch((error) => {
				errorMessage.value = getApiErrorMessage(error);
			});
		}
		function isManualExit(type) {
			return [
				"INTERNAL_CONSUMPTION",
				"PRODUCTION_CONSUMPTION",
				"LOSS",
				"EXPIRY",
				"SUPPLIER_RETURN",
				"OTHER"
			].includes(type);
		}
		async function loadPrintingJobs() {
			try {
				printingJobs.value = await api.request("/printing-jobs");
			} catch (error) {
				printingJobs.value = [];
				errorMessage.value = `Impossible de charger les commandes d’impression : ${getApiErrorMessage(error)}`;
			}
		}
		function availableQuantity(productId) {
			return quantity(stockBalances.value.find((item) => item.productId === productId)?.quantity ?? 0);
		}
		function countDelta(item) {
			return item.countedQuantity === null ? 0 : Number(item.countedQuantity) - Number(item.expectedQuantity);
		}
		watch(sourceLocationId, async (id) => {
			if (id && view.value === "transfers") {
				destinationLocationId.value = locations.value.find((item) => item.id !== id)?.id ?? "";
				try {
					await loadStockBalances();
				} catch (error) {
					errorMessage.value = getApiErrorMessage(error);
				}
			}
		});
		watch(locationId, async (id) => {
			if (id && view.value === "transfers" && !sourceLocationId.value) sourceLocationId.value = id;
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_StockNavigation = StockNavigation_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_NuxtLink = NuxtLink;
			const _component_StockPagination = StockPagination_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "stock-workspace" }, _attrs))} data-v-ba905c7b>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: heading.value.title,
				subtitle: heading.value.subtitle
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (canManage.value && view.value === "transfers") {
							_push(`<button class="secondary-button" data-v-ba905c7b${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 16 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showLocationForm.value ? "Fermer" : "Nouveau dépôt")}</button>`);
						} else _push(`<!---->`);
						if (canManage.value && [
							"entries",
							"exits",
							"transfers",
							"counts"
						].includes(view.value)) {
							_push(`<button class="primary-button" data-v-ba905c7b${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 16 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showForm.value ? "Fermer" : heading.value.action)}</button>`);
						} else _push(`<!---->`);
						_push(`<button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""} data-v-ba905c7b${_scopeId}>`);
						_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent, _scopeId));
						_push(` Actualiser </button>`);
					} else return [
						canManage.value && view.value === "transfers" ? (openBlock(), createBlock("button", {
							key: 0,
							class: "secondary-button",
							onClick: ($event) => showLocationForm.value = !showLocationForm.value
						}, [createVNode(unref(Plus), { size: 16 }), createTextVNode(" " + toDisplayString(showLocationForm.value ? "Fermer" : "Nouveau dépôt"), 1)], 8, ["onClick"])) : createCommentVNode("", true),
						canManage.value && [
							"entries",
							"exits",
							"transfers",
							"counts"
						].includes(view.value) ? (openBlock(), createBlock("button", {
							key: 1,
							class: "primary-button",
							onClick: toggleForm
						}, [createVNode(unref(Plus), { size: 16 }), createTextVNode(" " + toDisplayString(showForm.value ? "Fermer" : heading.value.action), 1)])) : createCommentVNode("", true),
						createVNode("button", {
							class: "filter-button",
							disabled: loading.value,
							onClick: loadPage
						}, [createVNode(unref(RefreshCw), { size: 15 }), createTextVNode(" Actualiser ")], 8, ["disabled"])
					];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_StockNavigation, null, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			if (view.value === "dashboard") {
				_push(`<!--[--><section class="panel stock-period-filters" data-v-ba905c7b><label data-v-ba905c7b>Dépôt <select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, "") : ssrLooseEqual(locationId.value, "")) ? " selected" : ""}>Tous les dépôts</option><!--[-->`);
				ssrRenderList$2(locations.value, (location) => {
					_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, location.id) : ssrLooseEqual(locationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
				});
				_push(`<!--]--></select></label><label data-v-ba905c7b>Du<input${ssrRenderAttr("value", from.value)} type="date" data-v-ba905c7b></label><label data-v-ba905c7b>Au<input${ssrRenderAttr("value", to.value)} type="date" data-v-ba905c7b></label></section>`);
				if (loading.value && !dashboard.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement du tableau de bord…</div>`);
				else if (dashboard.value) {
					_push(`<!--[--><section class="stock-metric-grid" data-v-ba905c7b><article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Produits suivis</span><strong data-v-ba905c7b>${ssrInterpolate(dashboard.value.trackedProducts)}</strong></article><article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Valeur du stock</span><strong data-v-ba905c7b>${ssrInterpolate(dashboard.value.stockValue === null ? "Non disponible" : unref(formatMoney)(dashboard.value.stockValue))}</strong>`);
					if (dashboard.value.unknownCostCount) _push(`<small data-v-ba905c7b>${ssrInterpolate(dashboard.value.unknownCostCount)} produit(s) sans coût connu</small>`);
					else _push(`<!---->`);
					_push(`</article>`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: "/gestion-stock/alertes",
						class: "panel stock-metric metric-warning"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span data-v-ba905c7b${_scopeId}>En rupture</span><strong data-v-ba905c7b${_scopeId}>${ssrInterpolate(dashboard.value.outOfStock)}</strong>`);
							else return [createVNode("span", null, "En rupture"), createVNode("strong", null, toDisplayString(dashboard.value.outOfStock), 1)];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: "/gestion-stock/alertes",
						class: "panel stock-metric metric-caution"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span data-v-ba905c7b${_scopeId}>Sous le seuil</span><strong data-v-ba905c7b${_scopeId}>${ssrInterpolate(dashboard.value.belowMinimum)}</strong>`);
							else return [createVNode("span", null, "Sous le seuil"), createVNode("strong", null, toDisplayString(dashboard.value.belowMinimum), 1)];
						}),
						_: 1
					}, _parent));
					_push(`<article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Entrées de la période</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(dashboard.value.entries))}</strong></article><article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Sorties de la période</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(dashboard.value.exits))}</strong></article><article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Consommation interne</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(dashboard.value.internalConsumption))}</strong></article><article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Consommation production</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(dashboard.value.productionConsumption))}</strong></article><article class="panel stock-metric" data-v-ba905c7b><span data-v-ba905c7b>Pertes et péremptions</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(dashboard.value.losses))}</strong></article></section><section class="stock-chart-grid" data-v-ba905c7b><article class="panel stock-chart" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Entrées et sorties</h2><p data-v-ba905c7b>Quantités enregistrées chaque jour sur la période</p></div></div>`);
					if (dashboard.value.flow.length) {
						_push(`<div class="flow-chart" data-v-ba905c7b><!--[-->`);
						ssrRenderList$2(dashboard.value.flow, (day) => {
							_push(`<div class="flow-day" data-v-ba905c7b><span class="flow-bars" data-v-ba905c7b><i class="flow-entry" style="${ssrRenderStyle({ height: barHeight(day.entries, maxFlow.value) })}"${ssrRenderAttr("title", `Entrées : ${quantity(day.entries)}`)} data-v-ba905c7b></i><i class="flow-exit" style="${ssrRenderStyle({ height: barHeight(day.exits, maxFlow.value) })}"${ssrRenderAttr("title", `Sorties : ${quantity(day.exits)}`)} data-v-ba905c7b></i></span><small data-v-ba905c7b>${ssrInterpolate(shortDate(day.date))}</small></div>`);
						});
						_push(`<!--]--></div>`);
					} else _push(`<div class="stock-empty" data-v-ba905c7b>Aucun mouvement enregistré sur cette période.</div>`);
					_push(`<div class="chart-legend" data-v-ba905c7b><span data-v-ba905c7b><i class="flow-entry" data-v-ba905c7b></i> Entrées</span><span data-v-ba905c7b><i class="flow-exit" data-v-ba905c7b></i> Sorties</span></div></article><article class="panel stock-chart" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Sorties par motif</h2><p data-v-ba905c7b>Hors transferts entre dépôts</p></div></div>`);
					if (dashboard.value.exitsByType.length) {
						_push(`<div class="stock-breakdown" data-v-ba905c7b><!--[-->`);
						ssrRenderList$2(dashboard.value.exitsByType, (item) => {
							_push(`<div class="breakdown-row" data-v-ba905c7b><span data-v-ba905c7b>${ssrInterpolate(movementLabels[item.type] ?? item.type)}</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(item.quantity))}</strong><i data-v-ba905c7b><b style="${ssrRenderStyle({ width: barHeight(item.quantity, maxExit.value) })}" data-v-ba905c7b></b></i></div>`);
						});
						_push(`<!--]--></div>`);
					} else _push(`<div class="stock-empty" data-v-ba905c7b>Aucune sortie enregistrée sur cette période.</div>`);
					_push(`</article><article class="panel stock-chart value-chart" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Évolution de la valeur</h2><p data-v-ba905c7b>Uniquement à partir des instantanés enregistrés</p></div></div>`);
					if (dashboard.value.valueTrend.length) {
						_push(`<div class="value-trend" data-v-ba905c7b><!--[-->`);
						ssrRenderList$2(dashboard.value.valueTrend, (point) => {
							_push(`<div class="value-point" data-v-ba905c7b><span style="${ssrRenderStyle({ height: barHeight(Number(point.value), maxValue.value) })}"${ssrRenderAttr("title", unref(formatMoney)(point.value))} data-v-ba905c7b></span><small data-v-ba905c7b>${ssrInterpolate(shortDate(point.date))}</small></div>`);
						});
						_push(`<!--]--></div>`);
					} else _push(`<div class="stock-empty" data-v-ba905c7b>Aucun historique de valorisation disponible pour cette période.</div>`);
					_push(`</article></section><section class="panel data-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Derniers mouvements</h2><p data-v-ba905c7b>Les transferts restent exclus des consommations</p></div>`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						class: "text-button",
						to: "/gestion-stock/mouvements"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Voir l’historique`);
							else return [createTextVNode("Voir l’historique")];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
					if (dashboard.value.recentMovements.length) {
						_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Date</th><th data-v-ba905c7b>Produit</th><th data-v-ba905c7b>Type</th><th data-v-ba905c7b>Quantité</th><th data-v-ba905c7b>Dépôt</th><th data-v-ba905c7b>Utilisateur</th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
						ssrRenderList$2(dashboard.value.recentMovements, (movement) => {
							_push(`<tr data-v-ba905c7b><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(movement.createdAt, {
								dateStyle: "short",
								timeStyle: "short"
							}))}</td><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(movement.product.name)}</strong><span data-v-ba905c7b>${ssrInterpolate(movement.product.sku)}</span></td><td data-v-ba905c7b>${ssrInterpolate(movementLabels[movement.type] ?? movement.type)}</td><td data-v-ba905c7b>${ssrInterpolate(signedQuantity(movement.quantityChange))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.location?.name ?? "—")}</td><td data-v-ba905c7b>${ssrInterpolate(movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "—")}</td></tr>`);
						});
						_push(`<!--]--></tbody></table></div>`);
					} else _push(`<div class="stock-empty" data-v-ba905c7b>Aucun mouvement enregistré.</div>`);
					_push(`</section><!--]-->`);
				} else _push(`<!---->`);
				_push(`<!--]-->`);
			} else if (view.value === "state" || view.value === "alerts") {
				_push(`<!--[--><section class="panel data-panel"${ssrRenderAttr("data-tour-scope", view.value === "alerts" ? "stock-alerts-panel" : view.value === "state" ? "stock-state-panel" : void 0)} data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2${ssrRenderAttr("data-tour", view.value === "alerts" ? "stock-alerts-heading" : void 0)} data-v-ba905c7b>${ssrInterpolate(view.value === "alerts" ? "Alertes de stock" : "État des stocks")}</h2><p data-v-ba905c7b>${ssrInterpolate(result.value.total)} produit(s) · quantités du dépôt sélectionné</p></div><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !result.value.total) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button></div><div class="table-filters stock-filters"${ssrRenderAttr("data-tour", view.value === "alerts" ? "stock-alert-filters" : view.value === "state" ? "stock-state-filters" : void 0)} data-v-ba905c7b><label data-v-ba905c7b>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Nom ou référence" data-v-ba905c7b></label><label data-v-ba905c7b>Catégorie<input${ssrRenderAttr("value", category.value)} type="search" placeholder="Toutes les catégories" data-v-ba905c7b></label><label data-v-ba905c7b>Dépôt<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, "") : ssrLooseEqual(locationId.value, "")) ? " selected" : ""}>Dépôt principal</option><!--[-->`);
				ssrRenderList$2(locations.value, (location) => {
					_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, location.id) : ssrLooseEqual(locationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
				});
				_push(`<!--]--></select></label>`);
				if (view.value === "state") _push(`<label data-v-ba905c7b>État<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "") : ssrLooseEqual(status.value, "")) ? " selected" : ""}>Tous</option><option value="available" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "available") : ssrLooseEqual(status.value, "available")) ? " selected" : ""}>Disponible</option><option value="low" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "low") : ssrLooseEqual(status.value, "low")) ? " selected" : ""}>Stock faible</option><option value="out" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "out") : ssrLooseEqual(status.value, "out")) ? " selected" : ""}>Rupture</option></select></label>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (loading.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement de l’état du stock…</div>`);
				else if (result.value.items.length === 0) {
					_push(`<div class="empty-state" data-v-ba905c7b>`);
					_push(ssrRenderComponent(unref(Package), { size: 28 }, null, _parent));
					_push(`<strong data-v-ba905c7b>${ssrInterpolate(view.value === "alerts" ? "Aucune alerte de stock" : "Aucun produit suivi")}</strong><span data-v-ba905c7b>${ssrInterpolate(view.value === "alerts" ? "Aucun produit n’a atteint son seuil minimum." : "Les produits suivis apparaîtront ici.")}</span></div>`);
				} else {
					_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Référence ${ssrInterpolate(sortIndicator("sku"))}</button></th><th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Produit ${ssrInterpolate(sortIndicator("name"))}</button></th><th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Catégorie ${ssrInterpolate(sortIndicator("category"))}</button></th><th data-v-ba905c7b>Dépôt</th><th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Disponible ${ssrInterpolate(sortIndicator("quantity"))}</button></th><th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Seuil ${ssrInterpolate(sortIndicator("minimumStock"))}</button></th>`);
					if (canManage.value) _push(`<th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Coût moyen ${ssrInterpolate(sortIndicator("unitCost"))}</button></th>`);
					else _push(`<th data-v-ba905c7b>Coût moyen</th>`);
					if (canManage.value) _push(`<th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>Valeur ${ssrInterpolate(sortIndicator("stockValue"))}</button></th>`);
					else _push(`<th data-v-ba905c7b>Valeur</th>`);
					_push(`<th data-v-ba905c7b><button class="stock-sort" data-v-ba905c7b>État ${ssrInterpolate(sortIndicator("status"))}</button></th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(result.value.items, (item) => {
						_push(`<tr data-v-ba905c7b><td data-v-ba905c7b>${ssrInterpolate(item.sku)}</td><td data-v-ba905c7b><button class="stock-product-link" data-v-ba905c7b>${ssrInterpolate(item.name)}</button><span data-v-ba905c7b>${ssrInterpolate(item.unitCode)}</span></td><td data-v-ba905c7b>${ssrInterpolate(item.category || "—")}</td><td data-v-ba905c7b>${ssrInterpolate(selectedLocationName.value)}</td><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(quantity(item.quantity))} ${ssrInterpolate(item.unitCode)}</strong></td><td data-v-ba905c7b>${ssrInterpolate(quantity(item.minimumStock))}</td><td data-v-ba905c7b>${ssrInterpolate(item.unitCost === null ? "—" : unref(formatMoney)(item.unitCost))}</td><td data-v-ba905c7b>${ssrInterpolate(item.stockValue === null ? "—" : unref(formatMoney)(item.stockValue))}</td><td data-v-ba905c7b><span${ssrRenderAttr("data-tour", view.value === "alerts" && item.id === result.value.items[0]?.id ? "stock-alert-status" : void 0)} class="${ssrRenderClass([item.status === "out" ? "critical" : item.status === "low" ? "progress" : "paid", "badge"])}" data-v-ba905c7b>${ssrInterpolate(item.status === "out" ? "Rupture" : item.status === "low" ? "Stock faible" : "Disponible")}</span></td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(ssrRenderComponent(_component_StockPagination, {
					page: result.value.page,
					"page-size": result.value.pageSize,
					total: result.value.total,
					disabled: loading.value,
					onChange: setPage
				}, null, _parent));
				_push(`</section>`);
				if (selectedProductStock.value) {
					_push(`<section class="panel stock-detail" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Historique du stock · ${ssrInterpolate(selectedProductStock.value.product.name)}</h2><p data-v-ba905c7b>${ssrInterpolate(selectedProductStock.value.product.sku)} · seuil d’alerte ${ssrInterpolate(quantity(selectedProductStock.value.product.minimumStock))}</p></div><button class="icon-button" aria-label="Fermer la fiche stock" data-v-ba905c7b>`);
					_push(ssrRenderComponent(unref(X), { size: 17 }, null, _parent));
					_push(`</button></div><div class="stock-location-cards" data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(selectedProductStock.value.locations, (balance) => {
						_push(`<article data-v-ba905c7b><span data-v-ba905c7b>${ssrInterpolate(balance.name)}</span><strong data-v-ba905c7b>${ssrInterpolate(quantity(balance.quantity))} ${ssrInterpolate(selectedProductStock.value.product.unitCode)}</strong><small data-v-ba905c7b>Valeur : ${ssrInterpolate(balance.stockValue === null ? "—" : unref(formatMoney)(balance.stockValue))}</small></article>`);
					});
					_push(`<!--]--></div>`);
					if (selectedProductStock.value.movements.length) {
						_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Date</th><th data-v-ba905c7b>Mouvement</th><th data-v-ba905c7b>Quantité</th><th data-v-ba905c7b>Dépôt</th><th data-v-ba905c7b>Origine</th><th data-v-ba905c7b>Utilisateur</th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
						ssrRenderList$2(selectedProductStock.value.movements, (movement) => {
							_push(`<tr data-v-ba905c7b><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(movement.createdAt, {
								dateStyle: "short",
								timeStyle: "short"
							}))}</td><td data-v-ba905c7b>${ssrInterpolate(movementLabels[movement.type] ?? movement.type)}</td><td data-v-ba905c7b>${ssrInterpolate(signedQuantity(movement.quantityChange))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.location?.name ?? "—")}</td><td data-v-ba905c7b>${ssrInterpolate(movement.operation?.sourceReference || sourceLabels[movement.operation?.sourceType ?? ""] || movement.operation?.sourceType || "—")}</td><td data-v-ba905c7b>${ssrInterpolate(movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "—")}</td></tr>`);
						});
						_push(`<!--]--></tbody></table></div>`);
					} else _push(`<div class="stock-empty" data-v-ba905c7b>Aucun mouvement enregistré pour ce produit.</div>`);
					_push(`</section>`);
				} else _push(`<!---->`);
				_push(`<!--]-->`);
			} else if (view.value === "movements") {
				_push(`<!--[--><nav class="movement-actions" aria-label="Opérations de stock" data-v-ba905c7b>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: "/gestion-stock/mouvements",
					"exact-active-class": "active"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Historique`);
						else return [createTextVNode("Historique")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, { to: "/gestion-stock/entrees" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Nouvelle entrée`);
						else return [createTextVNode("Nouvelle entrée")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, { to: "/gestion-stock/sorties" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Nouvelle sortie`);
						else return [createTextVNode("Nouvelle sortie")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, { to: "/gestion-stock/transferts" }, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Nouveau transfert`);
						else return [createTextVNode("Nouveau transfert")];
					}),
					_: 1
				}, _parent));
				_push(`</nav><section class="panel data-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Historique des mouvements</h2><p data-v-ba905c7b>${ssrInterpolate(result.value.total)} mouvement(s) · pagination côté serveur</p></div><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !result.value.total) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button></div><div class="table-filters stock-filters" data-v-ba905c7b><label data-v-ba905c7b>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Produit, référence, opération ou utilisateur" data-v-ba905c7b></label><label data-v-ba905c7b>Du<input${ssrRenderAttr("value", from.value)} type="date" data-v-ba905c7b></label><label data-v-ba905c7b>Au<input${ssrRenderAttr("value", to.value)} type="date" data-v-ba905c7b></label><label data-v-ba905c7b>Produit<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(productFilter.value) ? ssrLooseContain(productFilter.value, "") : ssrLooseEqual(productFilter.value, "")) ? " selected" : ""}>Tous les produits</option><!--[-->`);
				ssrRenderList$2(products.value, (product) => {
					_push(`<option${ssrRenderAttr("value", product.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(productFilter.value) ? ssrLooseContain(productFilter.value, product.id) : ssrLooseEqual(productFilter.value, product.id)) ? " selected" : ""}>${ssrInterpolate(product.sku)} · ${ssrInterpolate(product.name)}</option>`);
				});
				_push(`<!--]--></select></label><label data-v-ba905c7b>Type<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "") : ssrLooseEqual(typeFilter.value, "")) ? " selected" : ""}>Tous les types</option><!--[-->`);
				ssrRenderList$2(movementLabels, (label, type) => {
					_push(`<option${ssrRenderAttr("value", type)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, type) : ssrLooseEqual(typeFilter.value, type)) ? " selected" : ""}>${ssrInterpolate(label)}</option>`);
				});
				_push(`<!--]--></select></label><label data-v-ba905c7b>Dépôt<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, "") : ssrLooseEqual(locationId.value, "")) ? " selected" : ""}>Tous les dépôts</option><!--[-->`);
				ssrRenderList$2(locations.value, (location) => {
					_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, location.id) : ssrLooseEqual(locationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
				});
				_push(`<!--]--></select></label><label data-v-ba905c7b>Utilisateur<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(userFilter.value) ? ssrLooseContain(userFilter.value, "") : ssrLooseEqual(userFilter.value, "")) ? " selected" : ""}>Tous les utilisateurs</option><!--[-->`);
				ssrRenderList$2(movementUsers.value, (user) => {
					_push(`<option${ssrRenderAttr("value", user.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(userFilter.value) ? ssrLooseContain(userFilter.value, user.id) : ssrLooseEqual(userFilter.value, user.id)) ? " selected" : ""}>${ssrInterpolate(user.firstName)} ${ssrInterpolate(user.lastName)}</option>`);
				});
				_push(`<!--]--></select></label><label data-v-ba905c7b>Origine<select data-v-ba905c7b><option value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "") : ssrLooseEqual(originFilter.value, "")) ? " selected" : ""}>Toutes les origines</option><option value="SALE" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "SALE") : ssrLooseEqual(originFilter.value, "SALE")) ? " selected" : ""}>Vente</option><option value="PURCHASE_RECEIPT" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "PURCHASE_RECEIPT") : ssrLooseEqual(originFilter.value, "PURCHASE_RECEIPT")) ? " selected" : ""}>Réception d’achat</option><option value="STOCK_ENTRY" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "STOCK_ENTRY") : ssrLooseEqual(originFilter.value, "STOCK_ENTRY")) ? " selected" : ""}>Entrée manuelle</option><option value="PRINTING_JOB" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "PRINTING_JOB") : ssrLooseEqual(originFilter.value, "PRINTING_JOB")) ? " selected" : ""}>Commande d’impression</option><option value="SUPPLIER_RETURN" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "SUPPLIER_RETURN") : ssrLooseEqual(originFilter.value, "SUPPLIER_RETURN")) ? " selected" : ""}>Retour fournisseur</option><option value="STOCK_EXIT_REVERSAL" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "STOCK_EXIT_REVERSAL") : ssrLooseEqual(originFilter.value, "STOCK_EXIT_REVERSAL")) ? " selected" : ""}>Contre-passation</option><option value="STOCK_TRANSFER" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "STOCK_TRANSFER") : ssrLooseEqual(originFilter.value, "STOCK_TRANSFER")) ? " selected" : ""}>Transfert</option><option value="STOCK_COUNT" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(originFilter.value) ? ssrLooseContain(originFilter.value, "STOCK_COUNT") : ssrLooseEqual(originFilter.value, "STOCK_COUNT")) ? " selected" : ""}>Inventaire</option></select></label></div>`);
				if (loading.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement des mouvements…</div>`);
				else if (result.value.items.length === 0) {
					_push(`<div class="empty-state" data-v-ba905c7b>`);
					_push(ssrRenderComponent(unref(History), { size: 28 }, null, _parent));
					_push(`<strong data-v-ba905c7b>Aucun mouvement trouvé</strong><span data-v-ba905c7b>Essayez d’élargir les filtres ou enregistrez une opération de stock.</span></div>`);
				} else {
					_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Date</th><th data-v-ba905c7b>Référence</th><th data-v-ba905c7b>Produit</th><th data-v-ba905c7b>Type</th><th data-v-ba905c7b>Quantité</th><th data-v-ba905c7b>Dépôt</th><th data-v-ba905c7b>Coût</th><th data-v-ba905c7b>Utilisateur</th><th data-v-ba905c7b>Origine</th><th data-v-ba905c7b>Statut</th><th data-v-ba905c7b></th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(result.value.items, (movement) => {
						_push(`<tr data-v-ba905c7b><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(movement.createdAt, {
							dateStyle: "short",
							timeStyle: "short"
						}))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.reference || "—")}</td><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(movement.product?.name ?? "—")}</strong><span data-v-ba905c7b>${ssrInterpolate(movement.product?.sku ?? "")}</span></td><td data-v-ba905c7b>${ssrInterpolate(movementLabels[movement.type] ?? movement.type)}</td><td data-v-ba905c7b>${ssrInterpolate(signedQuantity(movement.quantityChange))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.location?.name ?? "—")}</td><td data-v-ba905c7b>${ssrInterpolate(movement.unitCost === null ? "—" : unref(formatMoney)(movement.unitCost))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "—")}</td><td data-v-ba905c7b>${ssrInterpolate(movement.operation?.sourceReference || sourceLabels[movement.operation?.sourceType ?? ""] || movement.operation?.sourceType || "—")}</td><td data-v-ba905c7b><span class="${ssrRenderClass([movement.operation?.status === "REVERSED" ? "neutral" : "done", "badge"])}" data-v-ba905c7b>${ssrInterpolate(movement.operation?.status === "REVERSED" ? "Contre-passé" : "Validé")}</span></td><td data-v-ba905c7b><button class="table-action" data-v-ba905c7b>Détail</button></td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(ssrRenderComponent(_component_StockPagination, {
					page: result.value.page,
					"page-size": result.value.pageSize,
					total: result.value.total,
					disabled: loading.value,
					onChange: setPage
				}, null, _parent));
				_push(`</section>`);
				if (selectedMovement.value) {
					_push(`<section class="panel stock-detail" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Détail du mouvement</h2><p data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.reference || selectedMovement.value.id)}</p></div><button class="icon-button" aria-label="Fermer le détail" data-v-ba905c7b>`);
					_push(ssrRenderComponent(unref(X), { size: 17 }, null, _parent));
					_push(`</button></div><dl data-v-ba905c7b><div data-v-ba905c7b><dt data-v-ba905c7b>Produit</dt><dd data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.product?.name)}</dd></div><div data-v-ba905c7b><dt data-v-ba905c7b>Type</dt><dd data-v-ba905c7b>${ssrInterpolate(movementLabels[selectedMovement.value.type] ?? selectedMovement.value.type)}</dd></div><div data-v-ba905c7b><dt data-v-ba905c7b>Statut</dt><dd data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.operation?.status === "REVERSED" ? "Contre-passé" : "Validé")}</dd></div><div data-v-ba905c7b><dt data-v-ba905c7b>Raison</dt><dd data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.reason || "—")}</dd></div><div data-v-ba905c7b><dt data-v-ba905c7b>Commentaire</dt><dd data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.operation?.comment || "—")}</dd></div><div data-v-ba905c7b><dt data-v-ba905c7b>Origine</dt><dd data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.operation?.sourceReference || sourceLabels[selectedMovement.value.operation?.sourceType ?? ""] || selectedMovement.value.operation?.sourceType || "—")}</dd></div><div data-v-ba905c7b><dt data-v-ba905c7b>Dépôt</dt><dd data-v-ba905c7b>${ssrInterpolate(selectedMovement.value.location?.name || "—")}</dd></div></dl>`);
					if (showReverseForm.value) _push(`<form class="business-form stock-reversal-form" data-v-ba905c7b><label data-v-ba905c7b>Motif de correction<input${ssrRenderAttr("value", reverseReason.value)} minlength="3" maxlength="100" required data-v-ba905c7b></label><label data-v-ba905c7b>Commentaire facultatif<input${ssrRenderAttr("value", reverseComment.value)} maxlength="1000" data-v-ba905c7b></label><p class="form-wide" data-v-ba905c7b>La contre-passation remettra les quantités en stock et conservera les deux opérations dans l’historique.</p><div class="form-actions form-wide" data-v-ba905c7b><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(saving.value ? "Contre-passation…" : "Confirmer la contre-passation")}</button><button class="secondary-button" type="button" data-v-ba905c7b>Annuler</button></div></form>`);
					else if (canManage.value && selectedMovement.value.operation?.status === "POSTED" && isManualExit(selectedMovement.value.operation.type)) _push(`<button class="secondary-button"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>Contre-passer cette sortie</button>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else _push(`<!---->`);
				_push(`<!--]-->`);
			} else if (view.value === "entries" || view.value === "exits") {
				_push(`<!--[-->`);
				if (showForm.value && canManage.value) {
					_push(`<section class="panel form-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>${ssrInterpolate(view.value === "entries" ? "Enregistrer une entrée" : editingDraft.value ? `Modifier le brouillon ${editingDraft.value.reference}` : "Préparer une sortie")}</h2><p data-v-ba905c7b>${ssrInterpolate(view.value === "entries" ? "Pour une entrée qui ne provient pas d’une réception d’achat." : "Enregistrer le brouillon ne modifie pas le stock. La sortie ne sera appliquée qu’après validation.")}</p></div></div><form class="business-form stock-operation-form" data-v-ba905c7b><label data-v-ba905c7b>Dépôt<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, "") : ssrLooseEqual(locationId.value, "")) ? " selected" : ""}>Choisir un dépôt</option><!--[-->`);
					ssrRenderList$2(locations.value, (location) => {
						_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, location.id) : ssrLooseEqual(locationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
					});
					_push(`<!--]--></select></label>`);
					if (view.value === "entries") _push(`<label data-v-ba905c7b>Motif<select data-v-ba905c7b><option value="MANUAL_ENTRY" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(entryType.value) ? ssrLooseContain(entryType.value, "MANUAL_ENTRY") : ssrLooseEqual(entryType.value, "MANUAL_ENTRY")) ? " selected" : ""}>Entrée manuelle</option><option value="CUSTOMER_RETURN" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(entryType.value) ? ssrLooseContain(entryType.value, "CUSTOMER_RETURN") : ssrLooseEqual(entryType.value, "CUSTOMER_RETURN")) ? " selected" : ""}>Retour client réutilisable</option></select></label>`);
					else _push(`<label data-v-ba905c7b>Motif<select data-v-ba905c7b><option value="INTERNAL_CONSUMPTION" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(exitType.value) ? ssrLooseContain(exitType.value, "INTERNAL_CONSUMPTION") : ssrLooseEqual(exitType.value, "INTERNAL_CONSUMPTION")) ? " selected" : ""}>Consommation interne</option><option value="PRODUCTION_CONSUMPTION" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(exitType.value) ? ssrLooseContain(exitType.value, "PRODUCTION_CONSUMPTION") : ssrLooseEqual(exitType.value, "PRODUCTION_CONSUMPTION")) ? " selected" : ""}>Consommation de production</option><option value="LOSS" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(exitType.value) ? ssrLooseContain(exitType.value, "LOSS") : ssrLooseEqual(exitType.value, "LOSS")) ? " selected" : ""}>Perte ou détérioration</option><option value="EXPIRY" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(exitType.value) ? ssrLooseContain(exitType.value, "EXPIRY") : ssrLooseEqual(exitType.value, "EXPIRY")) ? " selected" : ""}>Péremption</option><option value="SUPPLIER_RETURN" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(exitType.value) ? ssrLooseContain(exitType.value, "SUPPLIER_RETURN") : ssrLooseEqual(exitType.value, "SUPPLIER_RETURN")) ? " selected" : ""}>Retour fournisseur</option><option value="OTHER" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(exitType.value) ? ssrLooseContain(exitType.value, "OTHER") : ssrLooseEqual(exitType.value, "OTHER")) ? " selected" : ""}>Autre</option></select></label>`);
					if (view.value === "exits" && exitType.value === "SUPPLIER_RETURN") {
						_push(`<label data-v-ba905c7b>Fournisseur<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(supplierId.value) ? ssrLooseContain(supplierId.value, "") : ssrLooseEqual(supplierId.value, "")) ? " selected" : ""}>Choisir un fournisseur</option><!--[-->`);
						ssrRenderList$2(suppliers.value, (supplier) => {
							_push(`<option${ssrRenderAttr("value", supplier.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(supplierId.value) ? ssrLooseContain(supplierId.value, supplier.id) : ssrLooseEqual(supplierId.value, supplier.id)) ? " selected" : ""}>${ssrInterpolate(supplier.name)}${ssrInterpolate(supplier.isActive ? "" : " (inactif)")}</option>`);
						});
						_push(`<!--]--></select></label>`);
					} else _push(`<!---->`);
					if (view.value === "exits" && exitType.value === "SUPPLIER_RETURN") {
						_push(`<label data-v-ba905c7b>Réception d’origine<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(purchaseReceiptId.value) ? ssrLooseContain(purchaseReceiptId.value, "") : ssrLooseEqual(purchaseReceiptId.value, "")) ? " selected" : ""}>Choisir une réception validée</option><!--[-->`);
						ssrRenderList$2(supplierReturnSources.value, (receipt) => {
							_push(`<option${ssrRenderAttr("value", receipt.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(purchaseReceiptId.value) ? ssrLooseContain(purchaseReceiptId.value, receipt.id) : ssrLooseEqual(purchaseReceiptId.value, receipt.id)) ? " selected" : ""}>${ssrInterpolate(receipt.reference)} · ${ssrInterpolate(receipt.purchaseOrderReference)} · ${ssrInterpolate(shortDate(receipt.receivedAt))}</option>`);
						});
						_push(`<!--]--></select></label>`);
					} else if (view.value === "exits" && exitType.value === "INTERNAL_CONSUMPTION") _push(`<label data-v-ba905c7b>Service ou destination<input${ssrRenderAttr("value", destination.value)} maxlength="160" placeholder="Administration, entretien…" data-v-ba905c7b></label>`);
					else if (view.value === "exits" && exitType.value === "PRODUCTION_CONSUMPTION") {
						_push(`<label data-v-ba905c7b>Commande d’impression<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(sourceId.value) ? ssrLooseContain(sourceId.value, "") : ssrLooseEqual(sourceId.value, "")) ? " selected" : ""}>Choisir une commande</option><!--[-->`);
						ssrRenderList$2(printingJobs.value, (job) => {
							_push(`<option${ssrRenderAttr("value", job.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(sourceId.value) ? ssrLooseContain(sourceId.value, job.id) : ssrLooseEqual(sourceId.value, job.id)) ? " selected" : ""}>${ssrInterpolate(job.reference)} · ${ssrInterpolate(job.customerName || "Client")}</option>`);
						});
						_push(`<!--]--></select></label>`);
					} else _push(`<!---->`);
					_push(`<label data-v-ba905c7b>Référence (facultative)<input${ssrRenderAttr("value", reference.value)} maxlength="80" placeholder="Bon, document, référence externe" data-v-ba905c7b></label><label class="form-wide" data-v-ba905c7b>Justification<input${ssrRenderAttr("value", reason.value)} maxlength="100" minlength="3" required${ssrRenderAttr("placeholder", view.value === "entries" ? "Ex. Don de papier" : "Ex. Impression de documents internes")} data-v-ba905c7b></label><div class="form-wide stock-line-list" data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(lines.value, (line, index) => {
						_push(`<div class="stock-line" data-v-ba905c7b><label data-v-ba905c7b>Produit<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(line.productId) ? ssrLooseContain(line.productId, "") : ssrLooseEqual(line.productId, "")) ? " selected" : ""}>Choisir un produit</option><!--[-->`);
						ssrRenderList$2(exitProductOptions.value, (product) => {
							_push(`<option${ssrRenderAttr("value", product.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(line.productId) ? ssrLooseContain(line.productId, product.id) : ssrLooseEqual(line.productId, product.id)) ? " selected" : ""}>${ssrInterpolate(product.sku)} · ${ssrInterpolate(product.name)}${ssrInterpolate(exitType.value === "SUPPLIER_RETURN" ? ` · retour possible ${quantity(product.remainingQuantity ?? 0)}` : "")}</option>`);
						});
						_push(`<!--]--></select></label><label data-v-ba905c7b>Quantité<input${ssrRenderAttr("value", line.quantity)} type="number" min="0.001"${ssrRenderAttr("max", exitType.value === "SUPPLIER_RETURN" ? remainingReturnQuantity(line.productId) : void 0)} step="0.001" required data-v-ba905c7b></label>`);
						if (view.value === "entries") _push(`<label data-v-ba905c7b>Coût unitaire (Ar)<input${ssrRenderAttr("value", line.unitCost)} type="number" min="0" step="0.01" data-v-ba905c7b></label>`);
						else _push(`<!---->`);
						if (lines.value.length > 1) {
							_push(`<button class="icon-button" type="button" aria-label="Retirer ce produit" data-v-ba905c7b>`);
							_push(ssrRenderComponent(unref(X), { size: 16 }, null, _parent));
							_push(`</button>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--><button class="text-button" type="button" data-v-ba905c7b>`);
					_push(ssrRenderComponent(unref(Plus), { size: 15 }, null, _parent));
					_push(` Ajouter un produit</button></div><label class="form-wide" data-v-ba905c7b>Commentaire (facultatif)<textarea maxlength="1000" rows="3" data-v-ba905c7b>${ssrInterpolate(comment.value)}</textarea></label><div class="form-wide stock-confirmation" data-v-ba905c7b><strong data-v-ba905c7b>Récapitulatif</strong><span data-v-ba905c7b>${ssrInterpolate(lines.value.filter((line) => line.productId).length)} produit(s) · ${ssrInterpolate(view.value === "entries" ? "entrée validée immédiatement" : "sortie en attente de validation")} · dépôt ${ssrInterpolate(selectedLocationName.value)}`);
					if (exitType.value === "SUPPLIER_RETURN" && selectedReturnSource.value) _push(`<!--[--> · réception ${ssrInterpolate(selectedReturnSource.value.reference)} · fournisseur ${ssrInterpolate(selectedReturnSource.value.supplierName)}<!--]-->`);
					else _push(`<!---->`);
					_push(`</span></div><div class="form-actions form-wide" data-v-ba905c7b><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !products.value.length || view.value === "exits" && exitType.value === "SUPPLIER_RETURN" && !selectedReturnSource.value) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(saving.value ? "Enregistrement…" : view.value === "entries" ? "Valider l’entrée" : editingDraft.value ? "Enregistrer les modifications" : "Enregistrer le brouillon")}</button><button class="secondary-button" type="button" data-v-ba905c7b>Annuler</button></div></form></section>`);
				} else _push(`<!---->`);
				if (view.value === "exits" && canManage.value) {
					_push(`<section class="panel data-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Brouillons et sorties abandonnées</h2><p data-v-ba905c7b>${ssrInterpolate(exitDrafts.value.total)} opération(s) · les brouillons n’ont aucune incidence sur le stock</p></div></div>`);
					if (draftsLoading.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement des brouillons…</div>`);
					else if (!exitDrafts.value.items.length) _push(`<div class="stock-empty" data-v-ba905c7b>Aucune sortie en brouillon.</div>`);
					else {
						_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Référence</th><th data-v-ba905c7b>Motif</th><th data-v-ba905c7b>Dépôt</th><th data-v-ba905c7b>Produits et quantités</th><th data-v-ba905c7b>Origine / destination</th><th data-v-ba905c7b>Créée le</th><th data-v-ba905c7b>Actions</th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
						ssrRenderList$2(exitDrafts.value.items, (draft) => {
							_push(`<tr data-v-ba905c7b><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(draft.reference)}</strong><span class="${ssrRenderClass([draft.status === "DRAFT" ? "progress" : "neutral", "badge"])}" data-v-ba905c7b>${ssrInterpolate(draft.status === "DRAFT" ? "Brouillon" : "Abandonnée")}</span></td><td data-v-ba905c7b>${ssrInterpolate(movementLabels[draft.type] ?? draft.type)}</td><td data-v-ba905c7b>${ssrInterpolate(draft.location?.name ?? "—")}</td><td data-v-ba905c7b>${ssrInterpolate(draftLinesSummary(draft))}</td><td data-v-ba905c7b>${ssrInterpolate(draft.destination || draft.sourceReference || "—")}</td><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(draft.createdAt, {
								dateStyle: "short",
								timeStyle: "short"
							}))}</td>`);
							if (draft.status === "DRAFT") _push(`<td class="stock-draft-actions" data-v-ba905c7b><button class="table-action"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>Modifier</button><button class="table-action"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>Valider</button><button class="table-action danger-text"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>Abandonner</button></td>`);
							else _push(`<td data-v-ba905c7b>—</td>`);
							_push(`</tr>`);
						});
						_push(`<!--]--></tbody></table></div>`);
					}
					_push(ssrRenderComponent(_component_StockPagination, {
						page: exitDrafts.value.page,
						"page-size": exitDrafts.value.pageSize,
						total: exitDrafts.value.total,
						disabled: draftsLoading.value,
						onChange: setDraftPage
					}, null, _parent));
					_push(`</section>`);
				} else _push(`<!---->`);
				_push(`<section class="panel data-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>${ssrInterpolate(view.value === "entries" ? "Entrées récentes" : "Sorties récentes")}</h2><p data-v-ba905c7b>Les opérations validées sont consultables dans l’historique complet.</p></div>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					class: "text-button",
					to: "/gestion-stock/mouvements"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Historique complet`);
						else return [createTextVNode("Historique complet")];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
				if (loading.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement des mouvements…</div>`);
				else if (result.value.items.length === 0) _push(`<div class="stock-empty" data-v-ba905c7b>Aucune opération enregistrée.</div>`);
				else {
					_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Date</th><th data-v-ba905c7b>Référence</th><th data-v-ba905c7b>Produit</th><th data-v-ba905c7b>Motif</th><th data-v-ba905c7b>Quantité</th><th data-v-ba905c7b>Dépôt</th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(result.value.items, (movement) => {
						_push(`<tr data-v-ba905c7b><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(movement.createdAt, {
							dateStyle: "short",
							timeStyle: "short"
						}))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.operation?.sourceReference || movement.reference || "—")}</td><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(movement.product?.name ?? "—")}</strong><span data-v-ba905c7b>${ssrInterpolate(movement.product?.sku ?? "")}</span></td><td data-v-ba905c7b>${ssrInterpolate(movementLabels[movement.type] ?? movement.reason ?? movement.type)}</td><td data-v-ba905c7b>${ssrInterpolate(signedQuantity(movement.quantityChange))}</td><td data-v-ba905c7b>${ssrInterpolate(movement.location?.name ?? "—")}</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section><!--]-->`);
			} else if (view.value === "transfers") {
				_push(`<!--[-->`);
				if (showLocationForm.value && canManage.value) _push(`<section class="panel form-panel" data-v-ba905c7b><h2 data-v-ba905c7b>Ajouter un dépôt</h2><form class="business-form" data-v-ba905c7b><label data-v-ba905c7b>Nom du dépôt<input${ssrRenderAttr("value", newLocationName.value)} maxlength="100" minlength="2" required placeholder="Ex. Atelier, réserve" data-v-ba905c7b></label><div class="form-actions" data-v-ba905c7b><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(saving.value ? "Création…" : "Créer le dépôt")}</button><button class="secondary-button" type="button" data-v-ba905c7b>Annuler</button></div></form></section>`);
				else _push(`<!---->`);
				if (showForm.value && canManage.value) {
					_push(`<section class="panel form-panel" data-v-ba905c7b><h2 data-v-ba905c7b>Nouveau transfert</h2><form class="business-form stock-operation-form" data-v-ba905c7b><label data-v-ba905c7b>Dépôt source<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(sourceLocationId.value) ? ssrLooseContain(sourceLocationId.value, "") : ssrLooseEqual(sourceLocationId.value, "")) ? " selected" : ""}>Choisir le dépôt source</option><!--[-->`);
					ssrRenderList$2(locations.value, (location) => {
						_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(sourceLocationId.value) ? ssrLooseContain(sourceLocationId.value, location.id) : ssrLooseEqual(sourceLocationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
					});
					_push(`<!--]--></select></label><label data-v-ba905c7b>Dépôt destinataire<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(destinationLocationId.value) ? ssrLooseContain(destinationLocationId.value, "") : ssrLooseEqual(destinationLocationId.value, "")) ? " selected" : ""}>Choisir le dépôt destinataire</option><!--[-->`);
					ssrRenderList$2(locations.value.filter((item) => item.id !== sourceLocationId.value), (location) => {
						_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(destinationLocationId.value) ? ssrLooseContain(destinationLocationId.value, location.id) : ssrLooseEqual(destinationLocationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
					});
					_push(`<!--]--></select></label><div class="form-wide stock-line-list" data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(lines.value, (line, index) => {
						_push(`<div class="stock-line" data-v-ba905c7b><label data-v-ba905c7b>Produit<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(line.productId) ? ssrLooseContain(line.productId, "") : ssrLooseEqual(line.productId, "")) ? " selected" : ""}>Choisir un produit</option><!--[-->`);
						ssrRenderList$2(products.value, (product) => {
							_push(`<option${ssrRenderAttr("value", product.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(line.productId) ? ssrLooseContain(line.productId, product.id) : ssrLooseEqual(line.productId, product.id)) ? " selected" : ""}>${ssrInterpolate(product.sku)} · ${ssrInterpolate(product.name)} · ${ssrInterpolate(availableQuantity(product.id))} disponible(s)</option>`);
						});
						_push(`<!--]--></select></label><label data-v-ba905c7b>Quantité<input${ssrRenderAttr("value", line.quantity)} type="number" min="0.001" step="0.001" required data-v-ba905c7b></label>`);
						if (lines.value.length > 1) {
							_push(`<button class="icon-button" type="button" aria-label="Retirer ce produit" data-v-ba905c7b>`);
							_push(ssrRenderComponent(unref(X), { size: 16 }, null, _parent));
							_push(`</button>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--><button class="text-button" type="button" data-v-ba905c7b>`);
					_push(ssrRenderComponent(unref(Plus), { size: 15 }, null, _parent));
					_push(` Ajouter un produit</button></div><label class="form-wide" data-v-ba905c7b>Commentaire<textarea maxlength="1000" rows="2" data-v-ba905c7b>${ssrInterpolate(comment.value)}</textarea></label><div class="form-wide stock-confirmation" data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(lines.value.filter((line) => line.productId).length)} produit(s) à déplacer</strong><span data-v-ba905c7b>Le transfert déplace le stock sans le comptabiliser comme une consommation.</span></div><div class="form-actions form-wide" data-v-ba905c7b><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(saving.value ? "Validation…" : "Valider le transfert")}</button><button class="secondary-button" type="button" data-v-ba905c7b>Annuler</button></div></form></section>`);
				} else _push(`<!---->`);
				_push(`<section class="panel data-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Historique des transferts</h2><p data-v-ba905c7b>${ssrInterpolate(result.value.total)} transfert(s) enregistré(s)</p></div></div>`);
				if (loading.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement des transferts…</div>`);
				else if (!result.value.items.length) _push(`<div class="stock-empty" data-v-ba905c7b>Aucun transfert enregistré.</div>`);
				else {
					_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Date</th><th data-v-ba905c7b>Référence</th><th data-v-ba905c7b>Statut</th><th data-v-ba905c7b>Commentaire</th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(result.value.items, (transfer) => {
						_push(`<tr data-v-ba905c7b><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(transfer.createdAt, {
							dateStyle: "short",
							timeStyle: "short"
						}))}</td><td data-v-ba905c7b>${ssrInterpolate(transfer.reference)}</td><td data-v-ba905c7b><span class="${ssrRenderClass([transfer.status === "REVERSED" ? "neutral" : "done", "badge"])}" data-v-ba905c7b>${ssrInterpolate(transfer.status === "REVERSED" ? "Contre-passé" : "Validé")}</span></td><td data-v-ba905c7b>${ssrInterpolate(transfer.comment || "—")}</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(ssrRenderComponent(_component_StockPagination, {
					page: result.value.page,
					"page-size": result.value.pageSize,
					total: result.value.total,
					disabled: loading.value,
					onChange: setPage
				}, null, _parent));
				_push(`</section><!--]-->`);
			} else if (view.value === "counts") {
				_push(`<!--[-->`);
				if (showForm.value && canManage.value && !selectedCount.value) {
					_push(`<section class="panel form-panel" data-v-ba905c7b><h2 data-v-ba905c7b>Démarrer un inventaire physique</h2><form class="business-form" data-v-ba905c7b><label data-v-ba905c7b>Dépôt<select required data-v-ba905c7b><option disabled value="" data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, "") : ssrLooseEqual(locationId.value, "")) ? " selected" : ""}>Choisir un dépôt</option><!--[-->`);
					ssrRenderList$2(locations.value, (location) => {
						_push(`<option${ssrRenderAttr("value", location.id)} data-v-ba905c7b${ssrIncludeBooleanAttr(Array.isArray(locationId.value) ? ssrLooseContain(locationId.value, location.id) : ssrLooseEqual(locationId.value, location.id)) ? " selected" : ""}>${ssrInterpolate(location.name)}</option>`);
					});
					_push(`<!--]--></select></label><label data-v-ba905c7b>Commentaire (facultatif)<input${ssrRenderAttr("value", comment.value)} maxlength="1000" data-v-ba905c7b></label><div class="form-actions form-wide" data-v-ba905c7b><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>${ssrInterpolate(saving.value ? "Création…" : "Créer le comptage")}</button></div></form></section>`);
				} else _push(`<!---->`);
				if (selectedCount.value) {
					_push(`<section class="panel form-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Inventaire ${ssrInterpolate(selectedCount.value.reference)}</h2><p data-v-ba905c7b>${ssrInterpolate(selectedCount.value.location?.name)} · ${ssrInterpolate(selectedCount.value.status === "DRAFT" ? "Brouillon" : selectedCount.value.status === "VALIDATED" ? "Validé" : "Annulé")}</p></div><button class="secondary-button" data-v-ba905c7b>Fermer</button></div><div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Produit</th><th data-v-ba905c7b>Quantité théorique</th><th data-v-ba905c7b>Quantité comptée</th><th data-v-ba905c7b>Écart</th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(selectedCount.value.items, (item) => {
						_push(`<tr data-v-ba905c7b><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(item.product?.name)}</strong><span data-v-ba905c7b>${ssrInterpolate(item.product?.sku)}</span></td><td data-v-ba905c7b>${ssrInterpolate(quantity(item.expectedQuantity))} ${ssrInterpolate(item.product?.unitCode)}</td><td data-v-ba905c7b>`);
						if (selectedCount.value.status === "DRAFT") _push(`<input${ssrRenderAttr("value", item.countedQuantity)} class="stock-count-input" type="number" min="0" step="0.001" data-v-ba905c7b>`);
						else _push(`<span data-v-ba905c7b>${ssrInterpolate(item.countedQuantity === null ? "—" : quantity(item.countedQuantity))}</span>`);
						_push(`</td><td class="${ssrRenderClass(countDelta(item) < 0 ? "negative-value" : countDelta(item) > 0 ? "positive-value" : "")}" data-v-ba905c7b>${ssrInterpolate(item.countedQuantity === null ? "—" : signedQuantity(countDelta(item)))}</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
					if (selectedCount.value.status === "DRAFT") _push(`<div class="form-actions stock-count-actions" data-v-ba905c7b><button class="secondary-button"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>Enregistrer le comptage</button><button class="primary-button"${ssrIncludeBooleanAttr(saving.value || selectedCount.value.items.some((item) => item.countedQuantity === null)) ? " disabled" : ""} data-v-ba905c7b>Valider les régularisations</button><button class="text-button danger-text"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""} data-v-ba905c7b>Annuler l’inventaire</button></div>`);
					else _push(`<!---->`);
					_push(`</section>`);
				} else _push(`<!---->`);
				_push(`<section class="panel data-panel" data-v-ba905c7b><div class="panel-heading" data-v-ba905c7b><div data-v-ba905c7b><h2 data-v-ba905c7b>Inventaires précédents</h2><p data-v-ba905c7b>${ssrInterpolate(result.value.total)} inventaire(s)</p></div></div>`);
				if (loading.value) _push(`<div class="data-message" data-v-ba905c7b>Chargement des inventaires…</div>`);
				else if (!result.value.items.length) _push(`<div class="stock-empty" data-v-ba905c7b>Aucun inventaire enregistré.</div>`);
				else {
					_push(`<div class="table-wrap" data-v-ba905c7b><table data-v-ba905c7b><thead data-v-ba905c7b><tr data-v-ba905c7b><th data-v-ba905c7b>Référence</th><th data-v-ba905c7b>Date</th><th data-v-ba905c7b>Dépôt</th><th data-v-ba905c7b>Statut</th><th data-v-ba905c7b></th></tr></thead><tbody data-v-ba905c7b><!--[-->`);
					ssrRenderList$2(result.value.items, (count) => {
						_push(`<tr data-v-ba905c7b><td data-v-ba905c7b><strong data-v-ba905c7b>${ssrInterpolate(count.reference)}</strong></td><td data-v-ba905c7b>${ssrInterpolate(unref(formatDate)(count.createdAt, {
							dateStyle: "short",
							timeStyle: "short"
						}))}</td><td data-v-ba905c7b>${ssrInterpolate(count.location?.name ?? "—")}</td><td data-v-ba905c7b><span class="${ssrRenderClass([count.status === "VALIDATED" ? "done" : count.status === "DRAFT" ? "progress" : "neutral", "badge"])}" data-v-ba905c7b>${ssrInterpolate(count.status === "VALIDATED" ? "Validé" : count.status === "DRAFT" ? "Brouillon" : "Annulé")}</span></td><td data-v-ba905c7b><button class="table-action" data-v-ba905c7b>Ouvrir</button></td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(ssrRenderComponent(_component_StockPagination, {
					page: result.value.page,
					"page-size": result.value.pageSize,
					total: result.value.total,
					disabled: loading.value,
					onChange: setPage
				}, null, _parent));
				_push(`</section><!--]-->`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/StockWorkspace.vue
var _sfc_setup = StockWorkspace_vue_vue_type_script_setup_true_lang_default.setup;
StockWorkspace_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/StockWorkspace.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var StockWorkspace_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(StockWorkspace_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-ba905c7b"]]), { __name: "StockWorkspace" });

export { StockWorkspace_default as S };
//# sourceMappingURL=StockWorkspace-SwFRzBbm.mjs.map
