import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { P as PasswordInput_default } from './PasswordInput-CD2-d5d1.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, withCtx, createTextVNode, isRef, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { ArrowRight, LockKeyhole } from 'lucide-vue-next';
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

// app/pages/connexion.vue?vue&type=script&setup=true&lang.ts
var connexion_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "connexion",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Connexion | PrintFlow" });
		useAuth();
		const email = ref("");
		const password = ref("");
		const pending = ref(false);
		const errorMessage = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			const _component_PasswordInput = PasswordInput_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-card" }, _attrs))}><div class="auth-heading"><span class="auth-overline">BON RETOUR</span><h2>Connectez-vous</h2><p>Entrez vos identifiants pour accéder à votre espace.</p></div><form class="auth-form"><label for="email">Adresse e-mail</label><input id="email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="email" placeholder="vous@entreprise.mg" required><div class="label-row"><label for="password">Mot de passe</label>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				class: "forgot-password-link",
				to: "/mot-de-passe-oublie"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Mot de passe oublié ?`);
					else return [createTextVNode("Mot de passe oublié ?")];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				id: "password",
				modelValue: unref(password),
				"onUpdate:modelValue": ($event) => isRef(password) ? password.value = $event : null,
				autocomplete: "current-password",
				placeholder: "Votre mot de passe",
				required: ""
			}, null, _parent));
			if (unref(errorMessage)) _push(`<p class="form-alert" role="alert">${ssrInterpolate(unref(errorMessage))}</p>`);
			else _push(`<!---->`);
			_push(`<button class="auth-submit" type="submit"${ssrIncludeBooleanAttr(unref(pending)) ? " disabled" : ""}>${ssrInterpolate(unref(pending) ? "Connexion en cours…" : "Se connecter")} `);
			if (!unref(pending)) _push(ssrRenderComponent(unref(ArrowRight), { size: 17 }, null, _parent));
			else _push(`<!---->`);
			_push(`</button></form><p class="auth-switch">Vous n’avez pas encore de compte ? `);
			_push(ssrRenderComponent(_component_NuxtLink, { to: "/inscription" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Créer un compte`);
					else return [createTextVNode("Créer un compte")];
				}),
				_: 1
			}, _parent));
			_push(`</p><div class="auth-security">`);
			_push(ssrRenderComponent(unref(LockKeyhole), { size: 14 }, null, _parent));
			_push(` Connexion sécurisée et chiffrée</div></div>`);
		};
	}
});
// app/pages/connexion.vue
var _sfc_setup = connexion_vue_vue_type_script_setup_true_lang_default.setup;
connexion_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/connexion.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var connexion_default = connexion_vue_vue_type_script_setup_true_lang_default;

export { connexion_default as default };
//# sourceMappingURL=connexion-UCI-qjqq.mjs.map
