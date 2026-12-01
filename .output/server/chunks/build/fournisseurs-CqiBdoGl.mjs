import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi, a as useRoute } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { p as productUnitLabels } from './domain-D9v7k8Bd.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, computed, ref, watch, reactive, withCtx, unref, openBlock, createBlock, createVNode, createTextVNode, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderClass } from 'vue/server-renderer';
import { Plus, Download, RefreshCw, Building2, ChevronRight } from 'lucide-vue-next';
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

// app/pages/fournisseurs.vue?vue&type=script&setup=true&lang.ts
var fournisseurs_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "fournisseurs",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Fournisseurs | PrintFlow" });
		useApi();
		const route = useRoute();
		const { role: workspaceRole } = useWorkspaceRole();
		const isAdmin = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const suppliers = ref([]);
		const products = ref([]);
		const inactiveProductCount = ref(0);
		const catalog = ref([]);
		const selectedSupplier = ref(null);
		const loadingSuppliers = ref(true);
		const loadingProducts = ref(true);
		const loadingCatalog = ref(false);
		const productsLoadFailed = ref(false);
		const catalogLoadFailed = ref(false);
		const saving = ref(false);
		const showForm = ref(false);
		const supplierSearch = ref("");
		const catalogSearch = ref("");
		const exportingSuppliers = ref(false);
		const exportingCatalog = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		watch(() => route.query.search, (search) => {
			supplierSearch.value = typeof search === "string" ? search : "";
		}, { immediate: true });
		const supplierForm = reactive({
			name: "",
			email: "",
			phone: "",
			address: "",
			fiscalNumber: "",
			paymentTerms: "",
			usualLeadTimeDays: null
		});
		const catalogForm = reactive({
			productId: "",
			unitPrice: null,
			packageName: "",
			packageQuantity: null,
			packagePrice: null,
			availableQuantity: null,
			minimumOrderQuantity: null,
			availabilityStatus: "AVAILABLE"
		});
		const availabilityLabels = {
			AVAILABLE: "Disponible",
			ON_ORDER: "Sur commande",
			OUT_OF_STOCK: "En rupture"
		};
		function productUnitLabel(productId) {
			const product = products.value.find((item) => item.id === productId);
			return product ? productUnitLabels[product.unitCode] : "unité";
		}
		const filteredSuppliers = computed(() => {
			const term = supplierSearch.value.toLocaleLowerCase();
			return suppliers.value.filter((supplier) => [
				supplier.name,
				supplier.email ?? "",
				supplier.phone ?? ""
			].some((value) => value.toLocaleLowerCase().includes(term)));
		});
		const filteredCatalog = computed(() => {
			const term = catalogSearch.value.toLocaleLowerCase();
			return catalog.value.filter((item) => [item.product.name, item.product.sku].some((value) => value.toLocaleLowerCase().includes(term)));
		});
		const productOptions = computed(() => products.value.map((product) => ({
			value: product.id,
			label: product.name,
			secondary: product.sku
		})));
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Fournisseurs",
				subtitle: "Contacts et catalogues fournisseurs"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (isAdmin.value) {
							_push(`<button class="primary-button"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showForm.value ? "Fermer" : "Ajouter un fournisseur")}</button>`);
						} else _push(`<!---->`);
					} else return [isAdmin.value ? (openBlock(), createBlock("button", {
						key: 0,
						class: "primary-button",
						onClick: ($event) => showForm.value = !showForm.value
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(showForm.value ? "Fermer" : "Ajouter un fournisseur"), 1)], 8, ["onClick"])) : createCommentVNode("", true)];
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
			if (showForm.value && isAdmin.value) _push(`<section class="panel form-panel"><h2>Nouveau fournisseur</h2><form class="business-form"><label>Nom du fournisseur<input${ssrRenderAttr("value", supplierForm.name)} maxlength="160" required></label><label>E-mail<input${ssrRenderAttr("value", supplierForm.email)} type="email" maxlength="254"></label><label>Téléphone<input${ssrRenderAttr("value", supplierForm.phone)} maxlength="40"></label><label>Adresse<input${ssrRenderAttr("value", supplierForm.address)} maxlength="2000"></label><label>Numéro fiscal / statistique<input${ssrRenderAttr("value", supplierForm.fiscalNumber)} maxlength="80"></label><label>Conditions de paiement<input${ssrRenderAttr("value", supplierForm.paymentTerms)} maxlength="160" placeholder="Ex. comptant, 30 jours"></label><label>Délai habituel de livraison (jours)<input${ssrRenderAttr("value", supplierForm.usualLeadTimeDays)} type="number" min="0" max="3650" step="1"></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Enregistrer le fournisseur</button></div></form></section>`);
			else _push(`<!---->`);
			_push(`<div class="supplier-layout"><section class="panel data-panel supplier-list-panel"><div class="panel-heading"><div><h2>Répertoire fournisseurs</h2><p>${ssrInterpolate(filteredSuppliers.value.length)} fournisseur(s) affiché(s) sur ${ssrInterpolate(suppliers.value.length)}</p></div><button class="secondary-button"${ssrIncludeBooleanAttr(exportingSuppliers.value || !filteredSuppliers.value.length) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
			_push(` ${ssrInterpolate(exportingSuppliers.value ? "Préparation…" : "Exporter Excel")}</button></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", supplierSearch.value)} type="search" placeholder="Nom, e-mail, téléphone…"></label></div>`);
			if (loadingSuppliers.value) _push(`<div class="data-message">Chargement…</div>`);
			else if (filteredSuppliers.value.length === 0) _push(`<div class="data-message">Aucun fournisseur enregistré.</div>`);
			else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList$2(filteredSuppliers.value, (supplier) => {
				_push(`<button class="${ssrRenderClass([{ selected: selectedSupplier.value?.id === supplier.id }, "supplier-option"])}"><span class="supplier-avatar">`);
				_push(ssrRenderComponent(unref(Building2), { size: 18 }, null, _parent));
				_push(`</span><span class="supplier-option-text"><strong>${ssrInterpolate(supplier.name)} <span class="${ssrRenderClass([supplier.isActive ? "paid" : "neutral", "badge"])}">${ssrInterpolate(supplier.isActive ? "Actif" : "Inactif")}</span></strong><small>${ssrInterpolate(supplier.email || supplier.phone || "Coordonnées non renseignées")}</small></span>`);
				_push(ssrRenderComponent(unref(ChevronRight), { size: 17 }, null, _parent));
				_push(`</button>`);
			});
			_push(`<!--]--></section><section class="panel data-panel catalog-panel"><div class="panel-heading"><div><h2>${ssrInterpolate(selectedSupplier.value?.name || "Catalogue fournisseur")}</h2><p>${ssrInterpolate(selectedSupplier.value ? "Produits, prix et disponibilités" : "Sélectionnez un fournisseur pour consulter son catalogue")}</p>`);
			if (selectedSupplier.value) {
				_push(`<p>`);
				if (selectedSupplier.value.fiscalNumber) _push(`<span>N° fiscal : ${ssrInterpolate(selectedSupplier.value.fiscalNumber)} · </span>`);
				else _push(`<!---->`);
				if (selectedSupplier.value.paymentTerms) _push(`<span>Paiement : ${ssrInterpolate(selectedSupplier.value.paymentTerms)} · </span>`);
				else _push(`<!---->`);
				if (selectedSupplier.value.usualLeadTimeDays !== null) _push(`<span>Délai : ${ssrInterpolate(selectedSupplier.value.usualLeadTimeDays)} jour(s)</span>`);
				else _push(`<!---->`);
				_push(`</p>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (selectedSupplier.value && isAdmin.value) _push(`<button class="filter-button"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>${ssrInterpolate(selectedSupplier.value.isActive ? "Désactiver" : "Réactiver")}</button>`);
			else _push(`<!---->`);
			if (selectedSupplier.value) {
				_push(`<button class="filter-button"${ssrIncludeBooleanAttr(loadingCatalog.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button>`);
			} else _push(`<!---->`);
			if (selectedSupplier.value) {
				_push(`<button class="secondary-button"${ssrIncludeBooleanAttr(exportingCatalog.value || !filteredCatalog.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exportingCatalog.value ? "Préparation…" : "Exporter Excel")}</button>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (selectedSupplier.value) _push(`<div class="table-filters"><label>Rechercher dans le catalogue<input${ssrRenderAttr("value", catalogSearch.value)} type="search" placeholder="Produit, référence…"></label></div>`);
			else _push(`<!---->`);
			if (selectedSupplier.value?.isActive && isAdmin.value) {
				_push(`<form class="catalog-form"><label>Produit `);
				if (products.value.length) _push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: catalogForm.productId,
					"onUpdate:modelValue": ($event) => catalogForm.productId = $event,
					options: productOptions.value,
					"aria-label": "Produit du catalogue fournisseur",
					placeholder: "Choisir un produit",
					"search-placeholder": "Rechercher un produit…",
					"empty-message": "Aucun produit trouvé."
				}, null, _parent));
				else {
					_push(`<span class="empty-select">${ssrInterpolate(loadingProducts.value ? "Chargement des produits…" : productsLoadFailed.value ? "Impossible de charger les produits." : inactiveProductCount.value ? `${inactiveProductCount.value} produit(s) archivé(s), aucun produit actif.` : "Aucun produit actif dans cette base.")} `);
					if (!loadingProducts.value && !productsLoadFailed.value) _push(ssrRenderComponent(_component_NuxtLink, { to: "/produits" }, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`Ouvrir le catalogue`);
							else return [createTextVNode("Ouvrir le catalogue")];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push(`</span>`);
				}
				_push(`</label><label>Prix par ${ssrInterpolate(productUnitLabel(catalogForm.productId))} (Ar)<input${ssrRenderAttr("value", catalogForm.unitPrice)} type="number" min="0.01" step="0.01" placeholder="Facultatif si prix pack"></label><label>Conditionnement fournisseur<input${ssrRenderAttr("value", catalogForm.packageName)} maxlength="40" placeholder="Ex. carton de 12"></label><label>Quantité par conditionnement (${ssrInterpolate(productUnitLabel(catalogForm.productId))})<input${ssrRenderAttr("value", catalogForm.packageQuantity)} type="number" min="0.001" step="0.001"></label><label>Prix du conditionnement (Ar)<input${ssrRenderAttr("value", catalogForm.packagePrice)} type="number" min="0.01" step="0.01"></label><label>Disponibilité (${ssrInterpolate(productUnitLabel(catalogForm.productId))})<input${ssrRenderAttr("value", catalogForm.availableQuantity)} type="number" min="0" step="0.001" placeholder="Vide = non précisée"></label><label>Quantité minimale d’achat (${ssrInterpolate(productUnitLabel(catalogForm.productId))})<input${ssrRenderAttr("value", catalogForm.minimumOrderQuantity)} type="number" min="0.001" step="0.001" placeholder="Aucune"></label><label>État de disponibilité <select><option value="AVAILABLE"${ssrIncludeBooleanAttr(Array.isArray(catalogForm.availabilityStatus) ? ssrLooseContain(catalogForm.availabilityStatus, "AVAILABLE") : ssrLooseEqual(catalogForm.availabilityStatus, "AVAILABLE")) ? " selected" : ""}>Disponible</option><option value="ON_ORDER"${ssrIncludeBooleanAttr(Array.isArray(catalogForm.availabilityStatus) ? ssrLooseContain(catalogForm.availabilityStatus, "ON_ORDER") : ssrLooseEqual(catalogForm.availabilityStatus, "ON_ORDER")) ? " selected" : ""}>Sur commande</option><option value="OUT_OF_STOCK"${ssrIncludeBooleanAttr(Array.isArray(catalogForm.availabilityStatus) ? ssrLooseContain(catalogForm.availabilityStatus, "OUT_OF_STOCK") : ssrLooseEqual(catalogForm.availabilityStatus, "OUT_OF_STOCK")) ? " selected" : ""}>En rupture</option></select></label><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !products.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Plus), { size: 16 }, null, _parent));
				_push(` Ajouter au catalogue</button></form>`);
			} else _push(`<!---->`);
			if (loadingCatalog.value) _push(`<div class="data-message">Chargement du catalogue…</div>`);
			else if (catalogLoadFailed.value) _push(`<div class="data-message">Impossible de charger le catalogue fournisseur.</div>`);
			else if (selectedSupplier.value && filteredCatalog.value.length === 0) _push(`<div class="data-message">Aucun produit au catalogue de ce fournisseur.</div>`);
			else if (filteredCatalog.value.length) {
				_push(`<div class="table-wrap"><table><thead><tr><th>Produit</th><th>Référence</th><th>Prix d’achat</th><th>Disponibilité</th><th>Minimum</th><th>Tarif actualisé</th><th>Action</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(filteredCatalog.value, (item) => {
					_push(`<tr><td><strong>${ssrInterpolate(item.product.name)}</strong></td><td>${ssrInterpolate(item.product.sku)}</td><td>`);
					if (item.unitPrice) _push(`<span>${ssrInterpolate(unref(formatMoney)(item.unitPrice))} / ${ssrInterpolate(unref(productUnitLabels)[item.product.unitCode])}</span>`);
					else _push(`<!---->`);
					if (item.packagePrice) _push(`<span>${ssrInterpolate(item.packageName)} (${ssrInterpolate(item.packageQuantity)} ${ssrInterpolate(unref(productUnitLabels)[item.product.unitCode])}) · ${ssrInterpolate(unref(formatMoney)(item.packagePrice))}</span>`);
					else _push(`<!---->`);
					_push(`</td><td>${ssrInterpolate(availabilityLabels[item.availabilityStatus])} `);
					if (item.availableQuantity !== null) _push(`<span>${ssrInterpolate(item.availableQuantity)} ${ssrInterpolate(unref(productUnitLabels)[item.product.unitCode])}</span>`);
					else _push(`<span>Quantité à confirmer</span>`);
					_push(`</td><td>${ssrInterpolate(item.minimumOrderQuantity ?? "Aucune")}`);
					if (item.minimumOrderQuantity !== null) _push(`<span>${ssrInterpolate(unref(productUnitLabels)[item.product.unitCode])}</span>`);
					else _push(`<!---->`);
					_push(`</td><td>${ssrInterpolate(unref(formatDate)(item.updatedAt, { dateStyle: "short" }))}</td><td>`);
					if (selectedSupplier.value?.isActive && isAdmin.value) _push(`<button class="table-action">Modifier</button>`);
					else _push(`<span class="muted-text">${ssrInterpolate(selectedSupplier.value?.isActive ? "Lecture seule" : "Fournisseur inactif")}</span>`);
					_push(`</td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			} else _push(`<!---->`);
			_push(`</section></div></div>`);
		};
	}
});
// app/pages/fournisseurs.vue
var _sfc_setup = fournisseurs_vue_vue_type_script_setup_true_lang_default.setup;
fournisseurs_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/fournisseurs.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var fournisseurs_default = fournisseurs_vue_vue_type_script_setup_true_lang_default;

export { fournisseurs_default as default };
//# sourceMappingURL=fournisseurs-CqiBdoGl.mjs.map
