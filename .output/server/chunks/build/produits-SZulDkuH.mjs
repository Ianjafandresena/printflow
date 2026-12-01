import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, a as useRoute, u as useApi, g as getApiErrorMessage, n as navigateTo } from '../virtual/entry.mjs';
import { u as useGuidedTour } from './useGuidedTour-BTqPKqWG.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { p as productUnitLabels } from './domain-D9v7k8Bd.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, computed, ref, reactive, watch, createSlots, withCtx, unref, createVNode, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrRenderClass } from 'vue/server-renderer';
import { Plus, PackageOpen, RefreshCw, Download } from 'lucide-vue-next';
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

// app/pages/produits.vue?vue&type=script&setup=true&lang.ts
var produits_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "produits",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Produits | PrintFlow" });
		useAuth();
		const route = useRoute();
		const api = useApi();
		useGuidedTour();
		const { role: workspaceRole } = useWorkspaceRole();
		const canManage = computed(() => {
			return [
				"OWNER",
				"COMPANY_ADMIN",
				"MANAGER",
				"ADMIN"
			].includes(workspaceRole.value ?? "");
		});
		const view = computed(() => route.query.view === "history" ? "history" : "operations");
		const products = ref([]);
		const categories = ref([]);
		const stockMovements = ref([]);
		const loading = ref(true);
		const loadingCategories = ref(false);
		const categoriesLoadFailed = ref(false);
		const saving = ref(false);
		const loadingMovements = ref(false);
		const formOpen = ref(false);
		const editingId = ref("");
		const errorMessage = ref("");
		const notice = ref("");
		const productSearch = ref("");
		const stockFilter = ref("");
		const movementSearch = ref("");
		const movementFrom = ref("");
		const movementTo = ref("");
		const movementType = ref("");
		const exportingProducts = ref(false);
		const exportingMovements = ref(false);
		const adjustmentProduct = ref(null);
		const adjustment = reactive({
			quantityChange: 0,
			reason: ""
		});
		const packagePriceManuallyEdited = ref(false);
		const productImageInput = ref(null);
		let historyAccessHandled = false;
		const canSetInitialCost = computed(() => {
			const product = products.value.find((item) => item.id === editingId.value);
			return !editingId.value ? form.isStockTracked && Number(form.stockQuantity) > 0 : product?.averageCost === null;
		});
		const estimatedInventoryProfit = computed(() => products.value.reduce((total, product) => {
			if (product.averageCost === null) return total;
			return total + (Number(product.unitPrice) - Number(product.averageCost)) * product.stockQuantity;
		}, 0));
		const movementLabels = {
			SALE: "Vente",
			REFUND: "Remboursement",
			RECEIPT: "Réception",
			ADJUSTMENT: "Ajustement"
		};
		const stockFilterOptions = [
			{
				value: "",
				label: "Tous"
			},
			{
				value: "alerts",
				label: "À réapprovisionner"
			},
			{
				value: "out",
				label: "En rupture"
			},
			{
				value: "low",
				label: "Stock bas"
			},
			{
				value: "available",
				label: "Disponible"
			}
		];
		watch(() => route.query.stock, (stock) => {
			stockFilter.value = typeof stock === "string" && [
				"alerts",
				"out",
				"low",
				"available"
			].includes(stock) ? stock : "";
		}, { immediate: true });
		watch(canManage, (canManageProducts, previouslyAllowed) => {
			if (canManageProducts && !previouslyAllowed) loadProducts();
		});
		watch([view, workspaceRole], resolveHistoryAccess);
		watch(() => route.query.search, (search) => {
			productSearch.value = typeof search === "string" ? search : "";
		}, { immediate: true });
		watch([() => route.query.guideProductForm, canManage], ([guideProductForm, canManageProduct]) => {
			if (guideProductForm === "1" && canManageProduct) formOpen.value = true;
		}, { immediate: true });
		const categoryOptions = computed(() => [{
			value: "",
			label: "Sans catégorie"
		}, ...categories.value.map((category) => ({
			value: category.name,
			label: category.name
		}))]);
		const movementTypeOptions = [{
			value: "",
			label: "Tous"
		}, ...Object.entries(movementLabels).map(([value, label]) => ({
			value,
			label
		}))];
		const unitDescriptions = {
			PCE: "pièce",
			CL: "centilitre",
			ML: "millilitre",
			L: "litre",
			G: "gramme",
			KG: "kilogramme",
			CM: "centimètre",
			M: "mètre"
		};
		const unitOptions = Object.entries(productUnitLabels).map(([value, label]) => ({
			value,
			label: `${label} (${unitDescriptions[value]})`
		}));
		function productMargin(product) {
			return Number(product.unitPrice) - Number(product.averageCost);
		}
		function stockState(product) {
			if (!product.isStockTracked) return "not-tracked";
			if (product.stockQuantity <= 0) return "out";
			return product.stockQuantity <= product.minimumStock ? "low" : "available";
		}
		function stockStateLabel(product) {
			const state = stockState(product);
			return state === "out" ? "Rupture" : state === "low" ? "Stock bas" : state === "not-tracked" ? "Non suivi" : "Disponible";
		}
		function stockStateClass(product) {
			const state = stockState(product);
			return state === "out" ? "critical" : state === "low" ? "progress" : state === "not-tracked" ? "neutral" : "paid";
		}
		const form = reactive({
			sku: "",
			name: "",
			category: "",
			unitCode: "PCE",
			description: "",
			unitPrice: 0,
			isStockTracked: true,
			stockQuantity: 0,
			averageCost: void 0,
			minimumStock: 0,
			maximumStock: null,
			packageEnabled: false,
			packageName: "Pack",
			packageQuantity: 1,
			packagePrice: 0,
			imageDataUrl: null
		});
		watch(() => [
			form.unitPrice,
			form.packageQuantity,
			form.packageEnabled
		], () => {
			if (form.packageEnabled && !packagePriceManuallyEdited.value && Number(form.unitPrice) > 0 && Number(form.packageQuantity) > 0) form.packagePrice = Math.round(Number(form.unitPrice) * Number(form.packageQuantity) * 100) / 100;
		});
		const filteredProducts = computed(() => {
			const term = productSearch.value.toLocaleLowerCase();
			return products.value.filter((product) => {
				const matchesText = !term || [
					product.sku,
					product.name,
					product.category ?? ""
				].some((value) => value.toLocaleLowerCase().includes(term));
				const state = stockState(product);
				return matchesText && (!stockFilter.value || product.isActive && (stockFilter.value === "alerts" ? state !== "available" : state === stockFilter.value));
			});
		});
		const filteredMovements = computed(() => {
			const term = movementSearch.value.toLocaleLowerCase();
			return stockMovements.value.filter((entry) => {
				const day = entry.createdAt.slice(0, 10);
				return (!term || [
					entry.product.name,
					entry.reference ?? "",
					entry.reason ?? "",
					entry.createdBy ? `${entry.createdBy.firstName} ${entry.createdBy.lastName}` : ""
				].some((value) => value.toLocaleLowerCase().includes(term))) && (!movementFrom.value || day >= movementFrom.value) && (!movementTo.value || day <= movementTo.value) && (!movementType.value || entry.type === movementType.value);
			});
		});
		async function loadProducts() {
			loading.value = true;
			errorMessage.value = "";
			try {
				products.value = await api.request(canManage.value ? "/products?includeInactive=true" : "/products");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		function resetForm() {
			editingId.value = "";
			formOpen.value = false;
			Object.assign(form, {
				sku: "",
				name: "",
				category: "",
				unitCode: "PCE",
				description: "",
				unitPrice: 0,
				isStockTracked: true,
				stockQuantity: 0,
				averageCost: void 0,
				minimumStock: 0,
				maximumStock: null,
				packageEnabled: false,
				packageName: "Pack",
				packageQuantity: 1,
				packagePrice: 0,
				imageDataUrl: null
			});
			packagePriceManuallyEdited.value = false;
			if (productImageInput.value) productImageInput.value.value = "";
			adjustmentProduct.value = null;
		}
		function toggleForm() {
			if (formOpen.value) resetForm();
			else formOpen.value = true;
		}
		function resolveHistoryAccess() {
			if (view.value !== "history" || workspaceRole.value === null) return;
			if (!canManage.value) {
				navigateTo("/produits?view=operations");
				return;
			}
			if (historyAccessHandled) return;
			historyAccessHandled = true;
			loadMovements();
		}
		async function loadMovements() {
			if (!canManage.value) return;
			loadingMovements.value = true;
			try {
				stockMovements.value = await api.request("/products/stock-movements");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loadingMovements.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: view.value === "history" ? "Mouvements de stock" : "Catalogue des produits",
				subtitle: "Gestion des produits et suivi des niveaux de stock"
			}, createSlots({ _: 2 }, [canManage.value && view.value === "operations" ? {
				name: "actions",
				fn: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<button class="primary-button" data-tour="product-create-button"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
						_push(` ${ssrInterpolate(formOpen.value ? "Fermer" : "Nouveau produit")}</button>`);
					} else return [createVNode("button", {
						class: "primary-button",
						"data-tour": "product-create-button",
						onClick: toggleForm
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(formOpen.value ? "Fermer" : "Nouveau produit"), 1)])];
				}),
				key: "0"
			} : void 0]), _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			if (view.value === "operations" && formOpen.value && canManage.value) {
				_push(`<section class="panel form-panel" data-tour-scope="product-form"><h2 data-tour="product-form">${ssrInterpolate(editingId.value ? "Modifier le produit" : "Ajouter un produit")}</h2><form class="business-form"><div class="product-identity-fields" data-tour="product-identity-fields"><label>Référence / SKU<input${ssrRenderAttr("value", form.sku)} maxlength="60" required></label><label>Nom du produit<input${ssrRenderAttr("value", form.name)} maxlength="160" required></label></div><label data-tour="product-category"> Catégorie `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: form.category,
					"onUpdate:modelValue": ($event) => form.category = $event,
					options: categoryOptions.value,
					"aria-label": "Catégorie du produit",
					placeholder: "Sans catégorie",
					"search-placeholder": "Rechercher une catégorie…",
					"empty-message": "Aucune catégorie trouvée.",
					disabled: loadingCategories.value || categoriesLoadFailed.value
				}, null, _parent));
				if (canManage.value) _push(ssrRenderComponent(_component_NuxtLink, {
					class: "category-manager-link",
					to: "/categories"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Gérer les catégories `);
						else return [createTextVNode(" Gérer les catégories ")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(`</label><label data-tour="product-unit"> Unité de base `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: form.unitCode,
					"onUpdate:modelValue": ($event) => form.unitCode = $event,
					options: unref(unitOptions),
					"aria-label": "Unité de base du produit",
					searchable: false
				}, null, _parent));
				_push(`</label><label data-tour="product-unit-price">Prix par ${ssrInterpolate(unref(productUnitLabels)[form.unitCode])} (Ar)<input${ssrRenderAttr("value", form.unitPrice)} type="number" min="0.01" step="0.01" required></label><label class="form-wide stock-tracking-toggle"><input${ssrIncludeBooleanAttr(Array.isArray(form.isStockTracked) ? ssrLooseContain(form.isStockTracked, null) : form.isStockTracked) ? " checked" : ""} type="checkbox"${ssrIncludeBooleanAttr(Boolean(editingId.value && products.value.find((product) => product.id === editingId.value)?.stockQuantity)) ? " disabled" : ""}><span><strong>Suivre les quantités en stock</strong><small>Désactivez pour une prestation ou un article non stocké. Les ventes ne modifieront pas son stock.</small></span></label>`);
				if (!editingId.value && form.isStockTracked) _push(`<label data-tour="product-stock-initial">Stock initial (${ssrInterpolate(unref(productUnitLabels)[form.unitCode])})<input${ssrRenderAttr("value", form.stockQuantity)} type="number" min="0" step="0.001"></label>`);
				else _push(`<!---->`);
				if (canSetInitialCost.value) _push(`<label data-tour="product-average-cost"> Coût moyen par ${ssrInterpolate(unref(productUnitLabels)[form.unitCode])} (Ar) <input${ssrRenderAttr("value", form.averageCost)} type="number" min="0" step="0.01"${ssrIncludeBooleanAttr(Number(form.stockQuantity) > 0) ? " required" : ""}><small class="form-hint">Il s’agit du coût d’achat d’une seule ${ssrInterpolate(unref(productUnitLabels)[form.unitCode])}, pas du montant total du stock.</small></label>`);
				else _push(`<!---->`);
				_push(`<label data-tour="product-stock-minimum">Seuil d’alerte (${ssrInterpolate(unref(productUnitLabels)[form.unitCode])})<input${ssrRenderAttr("value", form.minimumStock)} type="number" min="0" step="0.001"></label><label data-tour="product-stock-maximum">Stock maximum souhaité (${ssrInterpolate(unref(productUnitLabels)[form.unitCode])})<input${ssrRenderAttr("value", form.maximumStock)} type="number" min="0" step="0.001" placeholder="Non défini"></label><label data-tour="product-package-toggle" class="${ssrRenderClass([{ "is-enabled": form.packageEnabled }, "form-wide package-toggle"])}"><input${ssrIncludeBooleanAttr(Array.isArray(form.packageEnabled) ? ssrLooseContain(form.packageEnabled, null) : form.packageEnabled) ? " checked" : ""} class="package-toggle-input" type="checkbox" role="switch"${ssrRenderAttr("aria-checked", form.packageEnabled)}><span class="package-switch-track" aria-hidden="true"><span class="package-switch-thumb"></span></span><span class="package-toggle-copy"><strong>Créer un conditionnement / une offre en gros</strong><small>Proposez aussi ce produit en pack, boîte ou lot, avec son propre prix.</small></span><span class="package-toggle-state">${ssrInterpolate(form.packageEnabled ? "Activé" : "Désactivé")}</span></label>`);
				if (form.packageEnabled) {
					_push(`<div class="form-wide package-fields" data-tour="product-package-fields"><div class="package-fields-heading">`);
					_push(ssrRenderComponent(unref(PackageOpen), { size: 18 }, null, _parent));
					_push(`<div><h3>Offre en gros</h3><p>Le stock reste suivi dans l’unité de base, quel que soit le conditionnement vendu.</p></div></div><div class="package-fields-grid"><label>Nom du conditionnement<input${ssrRenderAttr("value", form.packageName)} maxlength="40" placeholder="Ex. Pack, boîte, lot" required></label><label> Quantité par ${ssrInterpolate(form.packageName || "conditionnement")} (${ssrInterpolate(unref(productUnitLabels)[form.unitCode])}) <input${ssrRenderAttr("value", form.packageQuantity)} type="number" min="0.001" step="0.001" required></label><label class="package-price-field"> Prix de vente du ${ssrInterpolate(form.packageName || "conditionnement")} (Ar) <input${ssrRenderAttr("value", form.packagePrice)} type="number" min="0.01" step="0.01" required><small class="form-hint">Calculé initialement à partir du prix unitaire et de la quantité; vous pouvez le modifier.</small></label></div></div>`);
				} else _push(`<!---->`);
				_push(`<div class="form-wide product-image-editor" data-tour="product-image-editor"><div class="product-image-preview">`);
				if (form.imageDataUrl) _push(`<img${ssrRenderAttr("src", form.imageDataUrl)} alt="Aperçu de l’image du produit">`);
				else _push(ssrRenderComponent(unref(PackageOpen), { size: 26 }, null, _parent));
				_push(`</div><div class="product-image-controls"><strong>Image du produit</strong><small>PNG, JPEG ou WebP, 1 Mo maximum.</small><label class="logo-file-label"> Choisir une image <input type="file" accept="image/png,image/jpeg,image/webp"></label>`);
				if (form.imageDataUrl) _push(`<button class="secondary-button" type="button"> Supprimer l’image </button>`);
				else _push(`<!---->`);
				_push(`</div></div><label class="form-wide" data-tour="product-description">Description<textarea maxlength="2000" rows="2">${ssrInterpolate(form.description)}</textarea></label><div class="form-actions"><button class="primary-button" data-tour="product-save-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>${ssrInterpolate(saving.value ? "Enregistrement…" : editingId.value ? "Enregistrer" : "Créer le produit")}</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			if (view.value === "operations" && canManage.value) _push(`<section class="metrics-grid"><article class="metric-card"><p>Marge estimée sur le stock disponible</p><strong>${ssrInterpolate(unref(formatMoney)(estimatedInventoryProfit.value))}</strong><span class="metric-note">Calculée avec le coût moyen connu et le prix de vente actuel.</span></article></section>`);
			else _push(`<!---->`);
			if (view.value === "operations") {
				_push(`<section class="panel data-panel" data-tour-scope="product-stock-panel"><div class="panel-heading"><div><h2 data-tour="product-stock-overview">Catalogue des produits</h2><p>${ssrInterpolate(filteredProducts.value.length)} produit(s) affiché(s) sur ${ssrInterpolate(products.value.length)} chargé(s)</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exportingProducts.value || !filteredProducts.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exportingProducts.value ? "Préparation…" : "Exporter Excel")}</button></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", productSearch.value)} type="search" placeholder="Nom, référence, catégorie…"></label><label data-tour="product-stock-filter">État du stock`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: stockFilter.value,
					"onUpdate:modelValue": ($event) => stockFilter.value = $event,
					options: stockFilterOptions,
					"aria-label": "Filtrer par état du stock",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label></div>`);
				if (loading.value) _push(`<div class="data-message">Chargement du catalogue…</div>`);
				else if (filteredProducts.value.length === 0) {
					_push(`<div class="empty-state">`);
					_push(ssrRenderComponent(unref(PackageOpen), { size: 28 }, null, _parent));
					_push(`<strong>Le catalogue est vide</strong><span>${ssrInterpolate(canManage.value ? "Ajoutez vos produits pour pouvoir enregistrer les ventes." : "Demandez à un responsable d’ajouter les produits.")}</span></div>`);
				} else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix de vente</th>`);
					if (canManage.value) _push(`<th>Coût moyen / marge</th>`);
					else _push(`<!---->`);
					_push(`<th>Stock</th><th>État du stock</th>`);
					if (canManage.value) _push(`<th>Actions</th>`);
					else _push(`<!---->`);
					_push(`</tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredProducts.value, (product) => {
						_push(`<tr><td><div class="product-identity"><div class="product-image-thumbnail">`);
						if (product.imageDataUrl) _push(`<img${ssrRenderAttr("src", product.imageDataUrl)}${ssrRenderAttr("alt", `Image de ${product.name}`)}>`);
						else _push(ssrRenderComponent(unref(PackageOpen), { size: 16 }, null, _parent));
						_push(`</div><div><strong>${ssrInterpolate(product.name)}</strong><span>${ssrInterpolate(product.sku)}</span></div></div></td><td>${ssrInterpolate(product.category || "—")}</td><td><strong>${ssrInterpolate(unref(formatMoney)(product.unitPrice))} / ${ssrInterpolate(unref(productUnitLabels)[product.unitCode])}</strong>`);
						if (product.packageName) _push(`<span>${ssrInterpolate(product.packageName)} (${ssrInterpolate(product.packageQuantity)} ${ssrInterpolate(unref(productUnitLabels)[product.unitCode])}) : ${ssrInterpolate(unref(formatMoney)(product.packagePrice))}</span>`);
						else _push(`<!---->`);
						_push(`</td>`);
						if (canManage.value) {
							_push(`<td>`);
							if (product.averageCost !== null) _push(`<span>Coût ${ssrInterpolate(unref(formatMoney)(product.averageCost))} / ${ssrInterpolate(unref(productUnitLabels)[product.unitCode])} · marge ${ssrInterpolate(unref(formatMoney)(productMargin(product)))} / ${ssrInterpolate(unref(productUnitLabels)[product.unitCode])}</span>`);
							else _push(`<span class="muted-text">Coût initial requis</span>`);
							_push(`</td>`);
						} else _push(`<!---->`);
						_push(`<td>${ssrInterpolate(product.isStockTracked ? `${product.stockQuantity} ${unref(productUnitLabels)[product.unitCode]}` : "Non suivi")}`);
						if (product.isStockTracked) _push(`<span>Min. ${ssrInterpolate(product.minimumStock)} · Max. ${ssrInterpolate(product.maximumStock ?? "Non défini")}</span>`);
						else _push(`<!---->`);
						_push(`</td><td><span${ssrRenderAttr("data-tour", product.id === filteredProducts.value[0]?.id ? "product-stock-status" : void 0)} class="${ssrRenderClass([!product.isActive ? "neutral" : stockStateClass(product), "badge"])}">${ssrInterpolate(!product.isActive ? "Archivé" : stockStateLabel(product))}</span></td>`);
						if (canManage.value) _push(`<td class="row-actions"><button class="table-action">Modifier</button><button class="table-action">Ajuster le stock</button><button class="${ssrRenderClass([{ danger: product.isActive }, "table-action"])}">${ssrInterpolate(product.isActive ? "Archiver" : "Réactiver")}</button></td>`);
						else _push(`<!---->`);
						_push(`</tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			if (view.value === "operations" && adjustmentProduct.value && canManage.value) _push(`<section class="panel form-panel"><h2>Ajuster le stock — ${ssrInterpolate(adjustmentProduct.value.name)}</h2><p class="subtitle">Utilisez un nombre positif pour une entrée et négatif pour une sortie/correction.</p><form class="business-form"><label>Variation de quantité (${ssrInterpolate(unref(productUnitLabels)[adjustmentProduct.value.unitCode])})<input${ssrRenderAttr("value", adjustment.quantityChange)} type="number" step="0.001" required></label><label class="form-wide">Motif<input${ssrRenderAttr("value", adjustment.reason)} maxlength="1000" required></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Enregistrer</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			else _push(`<!---->`);
			if (view.value === "history" && canManage.value) {
				_push(`<section class="panel data-panel" data-tour="product-movement-history"><div class="panel-heading"><div><h2>Historique des mouvements de stock</h2><p>${ssrInterpolate(filteredMovements.value.length)} mouvement(s) affiché(s) sur ${ssrInterpolate(stockMovements.value.length)} chargé(s)</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loadingMovements.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exportingMovements.value || !filteredMovements.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exportingMovements.value ? "Préparation…" : "Exporter Excel")}</button></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", movementSearch.value)} type="search" placeholder="Produit, référence, employé…"></label><label>Du<input${ssrRenderAttr("value", movementFrom.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", movementTo.value)} type="date"></label><label>Type`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: movementType.value,
					"onUpdate:modelValue": ($event) => movementType.value = $event,
					options: movementTypeOptions,
					"aria-label": "Filtrer par type de mouvement",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label></div>`);
				if (loadingMovements.value) _push(`<div class="data-message">Chargement de l’historique…</div>`);
				else if (filteredMovements.value.length === 0) {
					_push(`<div class="empty-state">`);
					_push(ssrRenderComponent(unref(PackageOpen), { size: 28 }, null, _parent));
					_push(`<strong>Aucun mouvement de stock</strong><span>Les ventes, réceptions et corrections apparaîtront ici.</span></div>`);
				} else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Produit</th><th>Type</th><th>Variation</th><th>Stock après</th><th>Référence / motif</th><th>Employé</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredMovements.value, (entry) => {
						_push(`<tr><td>${ssrInterpolate(unref(formatDate)(entry.createdAt))}</td><td>${ssrInterpolate(entry.product.name)}</td><td>${ssrInterpolate(movementLabels[entry.type])}</td><td>${ssrInterpolate(entry.quantityChange > 0 ? "+" : "")}${ssrInterpolate(entry.quantityChange)}</td><td>${ssrInterpolate(entry.stockAfter)}</td><td>${ssrInterpolate(entry.reference ?? entry.reason ?? "—")}</td><td>${ssrInterpolate(entry.createdBy ? `${entry.createdBy.firstName} ${entry.createdBy.lastName}` : "—")}</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/produits.vue
var _sfc_setup = produits_vue_vue_type_script_setup_true_lang_default.setup;
produits_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/produits.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var produits_default = produits_vue_vue_type_script_setup_true_lang_default;

export { produits_default as default };
//# sourceMappingURL=produits-SZulDkuH.mjs.map
