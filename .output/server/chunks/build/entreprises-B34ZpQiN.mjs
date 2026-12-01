import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { _ as _plugin_vue_export_helper_default, b as useAuth } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { defineComponent, ref, mergeProps, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate } from 'vue/server-renderer';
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

// app/pages/entreprises.vue?vue&type=script&setup=true&lang.ts
var entreprises_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "entreprises",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Choisir une entreprise | PrintFlow" });
		useAuth();
		const memberships = ref([]);
		const loading = ref(true);
		const selecting = ref(false);
		const errorMessage = ref("");
		const roleLabels = {
			OWNER: "Propriétaire",
			COMPANY_ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "page-container" }, _attrs))} data-v-a5526da2>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Choisir une entreprise",
				subtitle: "Sélectionnez l’espace auquel vous souhaitez accéder."
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			if (loading.value) _push(`<div class="data-message" data-v-a5526da2>Chargement de vos entreprises…</div>`);
			else if (memberships.value.length) {
				_push(`<section class="company-selection-list" data-v-a5526da2><!--[-->`);
				ssrRenderList$2(memberships.value, (membership) => {
					_push(`<button class="panel company-selection-card" type="button"${ssrIncludeBooleanAttr(selecting.value) ? " disabled" : ""} data-v-a5526da2><span class="company-selection-name" data-v-a5526da2>${ssrInterpolate(membership.companyName)}</span><span class="company-selection-role" data-v-a5526da2>${ssrInterpolate(roleLabels[membership.role])}</span></button>`);
				});
				_push(`<!--]--></section>`);
			} else _push(`<div class="panel data-message" data-v-a5526da2> Aucun accès entreprise actif n’est associé à ce compte. </div>`);
			_push(`</div>`);
		};
	}
});
// app/pages/entreprises.vue
var _sfc_setup = entreprises_vue_vue_type_script_setup_true_lang_default.setup;
entreprises_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/entreprises.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var entreprises_default = /*#__PURE__*/ _plugin_vue_export_helper_default(entreprises_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-a5526da2"]]);

export { entreprises_default as default };
//# sourceMappingURL=entreprises-B34ZpQiN.mjs.map
