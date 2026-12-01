import { P as PasswordInput_default } from './PasswordInput-CD2-d5d1.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, isRef, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import 'lucide-vue-next';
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

// app/pages/plateforme/connexion.vue?vue&type=script&setup=true&lang.ts
var connexion_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "connexion",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Administration Wavolution | PrintFlow" });
		useApi();
		const email = ref("");
		const password = ref("");
		const pending = ref(false);
		const errorMessage = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PasswordInput = PasswordInput_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-card" }, _attrs))}><div class="auth-heading"><span class="auth-overline">WAVOLUTION</span><h2>Administration plateforme</h2><p>Connectez-vous avec un compte plateforme explicitement provisionné.</p></div><form class="auth-form"><label for="email">Adresse e-mail</label><input id="email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="username" required><label for="password">Mot de passe</label>`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				id: "password",
				modelValue: unref(password),
				"onUpdate:modelValue": ($event) => isRef(password) ? password.value = $event : null,
				autocomplete: "current-password",
				required: ""
			}, null, _parent));
			if (unref(errorMessage)) _push(`<p class="form-alert" role="alert">${ssrInterpolate(unref(errorMessage))}</p>`);
			else _push(`<!---->`);
			_push(`<button class="auth-submit" type="submit"${ssrIncludeBooleanAttr(unref(pending)) ? " disabled" : ""}>${ssrInterpolate(unref(pending) ? "Connexion…" : "Ouvrir la console")}</button></form></div>`);
		};
	}
});
// app/pages/plateforme/connexion.vue
var _sfc_setup = connexion_vue_vue_type_script_setup_true_lang_default.setup;
connexion_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/plateforme/connexion.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var connexion_default = connexion_vue_vue_type_script_setup_true_lang_default;

export { connexion_default as default };
//# sourceMappingURL=connexion-DJqY19sD.mjs.map
