import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderComponent } from 'vue/server-renderer';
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

// app/pages/mot-de-passe-oublie.vue?vue&type=script&setup=true&lang.ts
var mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "mot-de-passe-oublie",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Mot de passe oublié | PrintFlow" });
		useApi();
		const email = ref("");
		const pending = ref(false);
		const sent = ref(false);
		const errorMessage = ref("");
		const successMessage = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-card" }, _attrs))}><div class="auth-heading"><span class="auth-overline">RÉCUPÉRATION DU COMPTE</span><h2>Mot de passe oublié ?</h2><p>Indiquez l’adresse e-mail associée au compte. Si un compte actif existe, un lien de réinitialisation lui sera envoyé.</p></div>`);
			if (!unref(sent)) {
				_push(`<form class="auth-form"><label for="email">Adresse e-mail</label><input id="email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="email" placeholder="vous@entreprise.mg" required>`);
				if (unref(errorMessage)) _push(`<p class="form-alert" role="alert">${ssrInterpolate(unref(errorMessage))}</p>`);
				else _push(`<!---->`);
				_push(`<button class="auth-submit" type="submit"${ssrIncludeBooleanAttr(unref(pending)) ? " disabled" : ""}>${ssrInterpolate(unref(pending) ? "Envoi en cours…" : "Envoyer le lien")}</button></form>`);
			} else _push(`<div class="registration-success" role="status">${ssrInterpolate(unref(successMessage))}</div>`);
			_push(`<p class="auth-switch">`);
			_push(ssrRenderComponent(_component_NuxtLink, { to: "/connexion" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Retour à la connexion`);
					else return [createTextVNode("Retour à la connexion")];
				}),
				_: 1
			}, _parent));
			_push(`</p></div>`);
		};
	}
});
// app/pages/mot-de-passe-oublie.vue
var _sfc_setup = mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default.setup;
mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/mot-de-passe-oublie.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var mot_de_passe_oublie_default = mot_de_passe_oublie_vue_vue_type_script_setup_true_lang_default;

export { mot_de_passe_oublie_default as default };
//# sourceMappingURL=mot-de-passe-oublie-dIVVC8L5.mjs.map
