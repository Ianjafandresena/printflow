import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi, n as navigateTo, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, reactive, computed, watch, withCtx, createTextVNode, unref, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { Plus, RefreshCw, Tags } from 'lucide-vue-next';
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

// app/pages/categories.vue?vue&type=script&setup=true&lang.ts
var categories_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "categories",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Catégories produits | PrintFlow" });
		const api = useApi();
		const { role: workspaceRole } = useWorkspaceRole();
		const categories = ref([]);
		const loading = ref(true);
		const saving = ref(false);
		const deletingId = ref("");
		const formOpen = ref(false);
		const editingId = ref("");
		const search = ref("");
		const notice = ref("");
		const errorMessage = ref("");
		const form = reactive({ name: "" });
		const canManage = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const filteredCategories = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return categories.value.filter((category) => category.name.toLocaleLowerCase().includes(term));
		});
		async function loadCategories() {
			loading.value = true;
			errorMessage.value = "";
			try {
				categories.value = await api.request("/product-categories");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		function resetForm() {
			formOpen.value = false;
			editingId.value = "";
			form.name = "";
		}
		function toggleForm() {
			if (formOpen.value) resetForm();
			else {
				errorMessage.value = "";
				formOpen.value = true;
			}
		}
		function handleWorkspaceRole(role) {
			if (role === null) return;
			if (!canManage.value) {
				navigateTo("/");
				return;
			}
			loadCategories();
		}
		watch(workspaceRole, handleWorkspaceRole);
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_NuxtLink = NuxtLink;
			const _component_InlineNotice = InlineNotice_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Catégories de produits",
				subtitle: "Créez des catégories réutilisables dans le catalogue produit"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(_component_NuxtLink, {
							class: "secondary-button",
							to: "/produits?view=operations"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Retour au catalogue `);
								else return [createTextVNode(" Retour au catalogue ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`<button class="primary-button" type="button"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
						_push(` ${ssrInterpolate(formOpen.value ? "Fermer" : "Nouvelle catégorie")}</button>`);
					} else return [createVNode(_component_NuxtLink, {
						class: "secondary-button",
						to: "/produits?view=operations"
					}, {
						default: withCtx(() => [createTextVNode(" Retour au catalogue ")]),
						_: 1
					}), createVNode("button", {
						class: "primary-button",
						type: "button",
						onClick: toggleForm
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(formOpen.value ? "Fermer" : "Nouvelle catégorie"), 1)])];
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
			if (formOpen.value) _push(`<section class="panel form-panel"><h2>${ssrInterpolate(editingId.value ? "Modifier la catégorie" : "Ajouter une catégorie")}</h2><form class="business-form"><label> Nom de la catégorie <input${ssrRenderAttr("value", form.name)} type="text" maxlength="80" required autofocus></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>${ssrInterpolate(saving.value ? "Enregistrement…" : editingId.value ? "Enregistrer" : "Créer la catégorie")}</button><button class="secondary-button" type="button"> Annuler </button></div></form></section>`);
			else _push(`<!---->`);
			_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Catégories enregistrées</h2><p>${ssrInterpolate(filteredCategories.value.length)} catégorie(s) affichée(s) sur ${ssrInterpolate(categories.value.length)}</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
			_push(` Actualiser </button></div><div class="table-filters"><label> Rechercher <input${ssrRenderAttr("value", search.value)} type="search" placeholder="Nom de catégorie…"></label></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement des catégories…</div>`);
			else if (filteredCategories.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(Tags), { size: 28 }, null, _parent));
				_push(`<strong>${ssrInterpolate(categories.value.length ? "Aucune catégorie trouvée" : "Aucune catégorie créée")}</strong><span>${ssrInterpolate(categories.value.length ? "Essayez un autre terme de recherche." : "Créez une catégorie pour la réutiliser dans le catalogue.")}</span></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Catégorie</th><th>Créée le</th><th>Actions</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(filteredCategories.value, (category) => {
					_push(`<tr><td><strong>${ssrInterpolate(category.name)}</strong></td><td>${ssrInterpolate(unref(formatDate)(category.createdAt))}</td><td class="row-actions"><button class="table-action" type="button"> Modifier </button><button class="table-action danger" type="button"${ssrIncludeBooleanAttr(deletingId.value === category.id) ? " disabled" : ""}>${ssrInterpolate(deletingId.value === category.id ? "Suppression…" : "Supprimer")}</button></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/categories.vue
var _sfc_setup = categories_vue_vue_type_script_setup_true_lang_default.setup;
categories_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/categories.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var categories_default = categories_vue_vue_type_script_setup_true_lang_default;

export { categories_default as default };
//# sourceMappingURL=categories-CSZ6aovr.mjs.map
