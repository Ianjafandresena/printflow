import { P as PasswordInput_default } from './PasswordInput-CD2-d5d1.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, isRef, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import 'lucide-vue-next';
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

// app/pages/reinitialiser-mot-de-passe.vue?vue&type=script&setup=true&lang.ts
var reinitialiser_mot_de_passe_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "reinitialiser-mot-de-passe",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({
			title: "Réinitialiser le mot de passe | PrintFlow",
			meta: [{
				name: "referrer",
				content: "no-referrer"
			}]
		});
		useApi();
		const mounted = ref(false);
		const token = ref("");
		const password = ref("");
		const confirmation = ref("");
		const pending = ref(false);
		const updated = ref(false);
		const errorMessage = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PasswordInput = PasswordInput_default;
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-card" }, _attrs))}><div class="auth-heading"><span class="auth-overline">SÉCURITÉ DU COMPTE</span><h2>Nouveau mot de passe</h2><p>Choisissez un nouveau mot de passe d’au moins 10 caractères.</p></div>`);
			if (!unref(mounted)) _push(`<p class="data-message">Vérification du lien…</p>`);
			else if (unref(token) && !unref(updated)) {
				_push(`<form class="auth-form"><label for="password">Nouveau mot de passe</label>`);
				_push(ssrRenderComponent(_component_PasswordInput, {
					id: "password",
					modelValue: unref(password),
					"onUpdate:modelValue": ($event) => isRef(password) ? password.value = $event : null,
					autocomplete: "new-password",
					minlength: 10,
					maxlength: 72,
					required: ""
				}, null, _parent));
				_push(`<label for="confirmation">Confirmer le mot de passe</label>`);
				_push(ssrRenderComponent(_component_PasswordInput, {
					id: "confirmation",
					modelValue: unref(confirmation),
					"onUpdate:modelValue": ($event) => isRef(confirmation) ? confirmation.value = $event : null,
					autocomplete: "new-password",
					minlength: 10,
					maxlength: 72,
					required: ""
				}, null, _parent));
				if (unref(errorMessage)) _push(`<p class="form-alert" role="alert">${ssrInterpolate(unref(errorMessage))}</p>`);
				else _push(`<!---->`);
				_push(`<button class="auth-submit" type="submit"${ssrIncludeBooleanAttr(unref(pending)) ? " disabled" : ""}>${ssrInterpolate(unref(pending) ? "Mise à jour…" : "Réinitialiser le mot de passe")}</button></form>`);
			} else if (unref(updated)) _push(`<div class="registration-success" role="status"> Votre mot de passe a été modifié. Les sessions précédentes ont été révoquées. </div>`);
			else _push(`<p class="form-alert" role="alert"> Ce lien est absent ou invalide. Demandez un nouveau lien de réinitialisation. </p>`);
			_push(`<p class="auth-switch">`);
			_push(ssrRenderComponent(_component_NuxtLink, { to: "/connexion" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Retour à la connexion`);
					else return [createTextVNode("Retour à la connexion")];
				}),
				_: 1
			}, _parent));
			if (unref(mounted) && !unref(token)) _push(`<span> · </span>`);
			else _push(`<!---->`);
			if (unref(mounted) && !unref(token)) _push(ssrRenderComponent(_component_NuxtLink, { to: "/mot-de-passe-oublie" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Demander un nouveau lien`);
					else return [createTextVNode("Demander un nouveau lien")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</p></div>`);
		};
	}
});
// app/pages/reinitialiser-mot-de-passe.vue
var _sfc_setup = reinitialiser_mot_de_passe_vue_vue_type_script_setup_true_lang_default.setup;
reinitialiser_mot_de_passe_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/reinitialiser-mot-de-passe.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var reinitialiser_mot_de_passe_default = reinitialiser_mot_de_passe_vue_vue_type_script_setup_true_lang_default;

export { reinitialiser_mot_de_passe_default as default };
//# sourceMappingURL=reinitialiser-mot-de-passe-DOgGPDFe.mjs.map
