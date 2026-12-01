import { P as PasswordInput_default } from './PasswordInput-CD2-d5d1.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { _ as _plugin_vue_export_helper_default, b as useAuth } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, isRef, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderComponent, ssrRenderClass, ssrIncludeBooleanAttr, ssrLooseContain, ssrInterpolate } from 'vue/server-renderer';
import { Check, ArrowRight, ShieldCheck } from 'lucide-vue-next';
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

// app/pages/inscription.vue?vue&type=script&setup=true&lang.ts
var inscription_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "inscription",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Créer un compte | PrintFlow" });
		useAuth();
		const firstName = ref("");
		const lastName = ref("");
		const email = ref("");
		const companyName = ref("");
		const password = ref("");
		const passwordConfirmation = ref("");
		const termsAccepted = ref(false);
		const pending = ref(false);
		const errorMessage = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PasswordInput = PasswordInput_default;
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "auth-card" }, _attrs))} data-v-3efbc304><div class="auth-heading" data-v-3efbc304><span class="auth-overline" data-v-3efbc304>PRINTFLOW</span><h2 data-v-3efbc304>Créer votre compte</h2><p data-v-3efbc304>Votre compte propriétaire et votre première entreprise seront créés ensemble.</p></div><form class="auth-form" data-v-3efbc304><div class="auth-name-fields" data-v-3efbc304><div data-v-3efbc304><label for="firstName" data-v-3efbc304>Prénom</label><input id="firstName"${ssrRenderAttr("value", unref(firstName))} autocomplete="given-name" placeholder="Votre prénom" maxlength="80" required data-v-3efbc304></div><div data-v-3efbc304><label for="lastName" data-v-3efbc304>Nom</label><input id="lastName"${ssrRenderAttr("value", unref(lastName))} autocomplete="family-name" placeholder="Votre nom" maxlength="80" required data-v-3efbc304></div></div><label for="email" data-v-3efbc304>Adresse e-mail</label><input id="email"${ssrRenderAttr("value", unref(email))} type="email" autocomplete="email" placeholder="vous@entreprise.mg" required data-v-3efbc304><label for="companyName" data-v-3efbc304>Nom de l’entreprise</label><input id="companyName"${ssrRenderAttr("value", unref(companyName))} autocomplete="organization" maxlength="120" placeholder="Nom de votre entreprise" required data-v-3efbc304><label for="password" data-v-3efbc304>Mot de passe</label>`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				id: "password",
				modelValue: unref(password),
				"onUpdate:modelValue": ($event) => isRef(password) ? password.value = $event : null,
				autocomplete: "new-password",
				minlength: 10,
				maxlength: 72,
				placeholder: "10 caractères minimum",
				required: ""
			}, null, _parent));
			_push(`<span class="field-hint" data-v-3efbc304>Utilisez au moins 10 caractères.</span><label for="passwordConfirmation" data-v-3efbc304>Retaper le mot de passe</label>`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				id: "passwordConfirmation",
				modelValue: unref(passwordConfirmation),
				"onUpdate:modelValue": ($event) => isRef(passwordConfirmation) ? passwordConfirmation.value = $event : null,
				autocomplete: "new-password",
				minlength: 10,
				maxlength: 72,
				placeholder: "Confirmez votre mot de passe",
				required: ""
			}, null, _parent));
			if (unref(passwordConfirmation) && unref(password) !== unref(passwordConfirmation)) _push(`<span class="field-hint form-alert" data-v-3efbc304>Les mots de passe ne correspondent pas.</span>`);
			else _push(`<!---->`);
			_push(`<label class="${ssrRenderClass([{ "is-checked": unref(termsAccepted) }, "terms-checkbox"])}" data-v-3efbc304><input${ssrIncludeBooleanAttr(Array.isArray(unref(termsAccepted)) ? ssrLooseContain(unref(termsAccepted), null) : unref(termsAccepted)) ? " checked" : ""} type="checkbox" required data-v-3efbc304><span class="terms-checkbox-control" aria-hidden="true" data-v-3efbc304>`);
			if (unref(termsAccepted)) _push(ssrRenderComponent(unref(Check), {
				size: 14,
				"stroke-width": 3
			}, null, _parent));
			else _push(`<!---->`);
			_push(`</span><span class="terms-checkbox-copy" data-v-3efbc304> J’accepte les conditions d’utilisation de PrintFlow. </span></label>`);
			if (unref(errorMessage)) _push(`<p class="form-alert" role="alert" data-v-3efbc304>${ssrInterpolate(unref(errorMessage))}</p>`);
			else _push(`<!---->`);
			_push(`<button class="auth-submit" type="submit"${ssrIncludeBooleanAttr(unref(pending)) ? " disabled" : ""} data-v-3efbc304>${ssrInterpolate(unref(pending) ? "Création en cours…" : "Créer mon compte et mon espace entreprise")} `);
			if (!unref(pending)) _push(ssrRenderComponent(unref(ArrowRight), { size: 17 }, null, _parent));
			else _push(`<!---->`);
			_push(`</button></form><p class="auth-switch" data-v-3efbc304> Vous avez déjà un compte ? `);
			_push(ssrRenderComponent(_component_NuxtLink, { to: "/connexion" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Se connecter`);
					else return [createTextVNode("Se connecter")];
				}),
				_: 1
			}, _parent));
			_push(`</p><div class="auth-security" data-v-3efbc304>`);
			_push(ssrRenderComponent(unref(ShieldCheck), { size: 14 }, null, _parent));
			_push(` Votre compte recevra le rôle propriétaire de l’entreprise.</div></div>`);
		};
	}
});
// app/pages/inscription.vue
var _sfc_setup = inscription_vue_vue_type_script_setup_true_lang_default.setup;
inscription_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/inscription.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var inscription_default = /*#__PURE__*/ _plugin_vue_export_helper_default(inscription_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-3efbc304"]]);

export { inscription_default as default };
//# sourceMappingURL=inscription-C8O-5f9b.mjs.map
