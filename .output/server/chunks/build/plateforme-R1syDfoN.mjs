import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { _ as _plugin_vue_export_helper_default, u as useApi, n as navigateTo, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { defineComponent, ref, mergeProps, withCtx, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr } from 'vue/server-renderer';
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

// app/pages/plateforme/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Console Wavolution | PrintFlow" });
		const api = useApi();
		const companies = ref([]);
		const loading = ref(true);
		const savingId = ref("");
		const loggingOut = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		async function logout() {
			loggingOut.value = true;
			errorMessage.value = "";
			try {
				await api.request("/platform/auth/logout", { method: "POST" });
				await navigateTo("/plateforme/connexion");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loggingOut.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "page-container" }, _attrs))} data-v-ec60b95c>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Administration Wavolution",
				subtitle: "Gestion des limites de membres par entreprise."
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<button class="secondary-button"${ssrIncludeBooleanAttr(loggingOut.value) ? " disabled" : ""} data-v-ec60b95c${_scopeId}>${ssrInterpolate(loggingOut.value ? "Déconnexion…" : "Déconnexion")}</button>`);
					else return [createVNode("button", {
						class: "secondary-button",
						disabled: loggingOut.value,
						onClick: logout
					}, toDisplayString(loggingOut.value ? "Déconnexion…" : "Déconnexion"), 9, ["disabled"])];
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
			_push(`<section class="panel data-panel" data-v-ec60b95c><div class="panel-heading" data-v-ec60b95c><div data-v-ec60b95c><h2 data-v-ec60b95c>Entreprises</h2><p data-v-ec60b95c>La limite s’applique aux memberships hors OWNER, sauf ceux révoqués.</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""} data-v-ec60b95c>${ssrInterpolate(loading.value ? "Chargement…" : "Actualiser")}</button></div>`);
			if (loading.value) _push(`<div class="data-message" data-v-ec60b95c>Chargement des entreprises…</div>`);
			else if (companies.value.length === 0) _push(`<div class="data-message" data-v-ec60b95c>Aucune entreprise créée.</div>`);
			else {
				_push(`<div class="table-wrap" data-v-ec60b95c><table data-v-ec60b95c><thead data-v-ec60b95c><tr data-v-ec60b95c><th data-v-ec60b95c>Entreprise</th><th data-v-ec60b95c>État</th><th data-v-ec60b95c>Places utilisées</th><th data-v-ec60b95c>Limite</th><th data-v-ec60b95c>Disponibles</th><th data-v-ec60b95c>Action</th></tr></thead><tbody data-v-ec60b95c><!--[-->`);
				ssrRenderList$2(companies.value, (company) => {
					_push(`<tr data-v-ec60b95c><td data-v-ec60b95c><strong data-v-ec60b95c>${ssrInterpolate(company.name)}</strong></td><td data-v-ec60b95c>${ssrInterpolate(company.status)}</td><td data-v-ec60b95c>${ssrInterpolate(company.membersUsed)}</td><td data-v-ec60b95c><input${ssrRenderAttr("value", company.memberLimit)} class="quota-input" type="number" min="1" max="100000"${ssrRenderAttr("aria-label", `Limite de membres pour ${company.name}`)}${ssrIncludeBooleanAttr(savingId.value === company.id) ? " disabled" : ""} data-v-ec60b95c></td><td data-v-ec60b95c>${ssrInterpolate(Math.max(0, company.memberLimit - company.membersUsed))}</td><td data-v-ec60b95c><button class="table-action"${ssrIncludeBooleanAttr(savingId.value === company.id || company.memberLimit < company.membersUsed) ? " disabled" : ""} data-v-ec60b95c>${ssrInterpolate(savingId.value === company.id ? "Enregistrement…" : "Enregistrer")}</button></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/plateforme/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/plateforme/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var plateforme_default = /*#__PURE__*/ _plugin_vue_export_helper_default(index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-ec60b95c"]]);

export { plateforme_default as default };
//# sourceMappingURL=plateforme-R1syDfoN.mjs.map
