import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { P as PasswordInput_default } from './PasswordInput-CD2-d5d1.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, c as useCompanyContext, u as useApi } from '../virtual/entry.mjs';
import { u as useStoreBranding } from './useStoreBranding-CU7xE_7K.mjs';
import { a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, computed, reactive, unref, withCtx, createVNode, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderClass } from 'vue/server-renderer';
import { ShieldCheck, Users, Image, Building2, Printer, Activity, RefreshCw, UserRound, KeyRound } from 'lucide-vue-next';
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

// app/pages/parametres.vue?vue&type=script&setup=true&lang.ts
var parametres_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "parametres",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Paramètres | PrintFlow" });
		const auth = useAuth();
		const companyContext = useCompanyContext();
		useApi();
		const branding = useStoreBranding();
		ref(null);
		const selectedLogo = ref("");
		const savingLogo = ref(false);
		const companyRoleLabels = {
			OWNER: "Propriétaire",
			COMPANY_ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		const isCompanyWorkspace = computed(() => auth.user.value?.requiresCompanyContext === true && companyContext.current.value !== null);
		const isCompanyAccount = computed(() => auth.user.value?.requiresCompanyContext === true);
		const isLegacyAdmin = computed(() => !isCompanyAccount.value && auth.user.value?.role === "ADMIN");
		const canManageCompanyLogo = computed(() => ["OWNER", "COMPANY_ADMIN"].includes(companyContext.current.value?.membership.role ?? ""));
		const canManageAccess = computed(() => isCompanyAccount.value ? [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER"
		].includes(companyContext.current.value?.membership.role ?? "") : ["ADMIN", "MANAGER"].includes(auth.user.value?.role ?? ""));
		const accountRole = computed(() => {
			const companyRole = companyContext.current.value?.membership.role;
			if (isCompanyAccount.value) return companyRole ? companyRoleLabels[companyRole] : "Chargement…";
			return roleLabels[auth.user.value?.role ?? "EMPLOYEE"];
		});
		const apiState = ref("loading");
		const checkedAt = ref("");
		const errorMessage = ref("");
		const notice = ref("");
		const savingPassword = ref(false);
		const passwordForm = reactive({
			currentPassword: "",
			newPassword: "",
			confirmPassword: ""
		});
		const roleLabels = {
			ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_NuxtLink = NuxtLink;
			const _component_PasswordInput = PasswordInput_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: isCompanyWorkspace.value ? "Paramètres de l’entreprise" : "Paramètres",
				subtitle: isCompanyWorkspace.value ? `Personnalisez ${unref(companyContext).current.value?.company.name ?? "votre entreprise"}` : "Administration des accès et état de la plateforme"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: "success"
			}, null, _parent));
			_push(`<div class="settings-grid">`);
			if (canManageAccess.value) {
				_push(`<section class="panel settings-card"><div class="settings-icon">`);
				_push(ssrRenderComponent(unref(ShieldCheck), { size: 21 }, null, _parent));
				_push(`</div><h2>Gestion des accès</h2><p>Les rôles déterminent les opérations accessibles. Gérez les comptes, les rôles et la désactivation des accès depuis le module Employés.</p>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					class: "primary-button link-button",
					to: "/employes"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Users), { size: 16 }, null, _parent, _scopeId));
							_push(` Gérer les comptes`);
						} else return [createVNode(unref(Users), { size: 16 }), createTextVNode(" Gérer les comptes")];
					}),
					_: 1
				}, _parent));
				_push(`</section>`);
			} else _push(`<!---->`);
			if (isCompanyWorkspace.value) {
				_push(`<section class="panel settings-card store-logo-settings"><div class="settings-icon">`);
				_push(ssrRenderComponent(unref(Image), { size: 21 }, null, _parent));
				_push(`</div><h2>Logo de l’entreprise</h2><p>Ce logo apparaît dans le menu de l’espace entreprise. Formats PNG, JPEG ou WebP, 1 Mo maximum.</p><div class="store-logo-preview">`);
				if (selectedLogo.value || unref(companyContext).current.value?.company.logoDataUrl) _push(`<img${ssrRenderAttr("src", selectedLogo.value || unref(companyContext).current.value?.company.logoDataUrl || void 0)} alt="Aperçu du logo de l’entreprise">`);
				else _push(ssrRenderComponent(unref(Building2), { size: 28 }, null, _parent));
				_push(`</div>`);
				if (canManageCompanyLogo.value) {
					_push(`<div class="store-logo-actions"><label class="logo-file-label"> Choisir une image <input type="file" accept="image/png,image/jpeg,image/webp"></label><button class="primary-button" type="button"${ssrIncludeBooleanAttr(savingLogo.value || !selectedLogo.value) ? " disabled" : ""}>${ssrInterpolate(savingLogo.value ? "Enregistrement…" : "Enregistrer le logo")}</button>`);
					if (unref(companyContext).current.value?.company.logoDataUrl) _push(`<button class="secondary-button" type="button"${ssrIncludeBooleanAttr(savingLogo.value) ? " disabled" : ""}> Supprimer le logo </button>`);
					else _push(`<!---->`);
					_push(`</div>`);
				} else _push(`<span class="metric-note">Seul le propriétaire ou un administrateur peut modifier le logo.</span>`);
				if (selectedLogo.value) _push(`<span class="metric-note">Nouvelle image prête à être enregistrée.</span>`);
				else _push(`<!---->`);
				_push(`</section>`);
			} else _push(`<!---->`);
			if (!isCompanyWorkspace.value && isLegacyAdmin.value) {
				_push(`<section class="panel settings-card store-logo-settings"><div class="settings-icon">`);
				_push(ssrRenderComponent(unref(Image), { size: 21 }, null, _parent));
				_push(`</div><h2>Logo du magasin</h2><p>Ce logo apparaît dans la navigation et sur l’écran de connexion. Formats PNG, JPEG ou WebP, 1 Mo maximum.</p><div class="store-logo-preview">`);
				if (selectedLogo.value || unref(branding).logoDataUrl.value) _push(`<img${ssrRenderAttr("src", selectedLogo.value || unref(branding).logoDataUrl.value || void 0)}${ssrRenderAttr("alt", selectedLogo.value ? "Aperçu du nouveau logo" : "Logo actuel du magasin")}>`);
				else _push(ssrRenderComponent(unref(Printer), { size: 28 }, null, _parent));
				_push(`</div><div class="store-logo-actions"><label class="logo-file-label"> Choisir une image <input type="file" accept="image/png,image/jpeg,image/webp"></label><button class="primary-button" type="button"${ssrIncludeBooleanAttr(savingLogo.value || !selectedLogo.value) ? " disabled" : ""}>${ssrInterpolate(savingLogo.value ? "Enregistrement…" : "Enregistrer le logo")}</button>`);
				if (unref(branding).logoDataUrl.value) _push(`<button class="secondary-button" type="button"${ssrIncludeBooleanAttr(savingLogo.value) ? " disabled" : ""}> Supprimer le logo </button>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (selectedLogo.value) _push(`<span class="metric-note">Nouvelle image prête à être enregistrée.</span>`);
				else _push(`<!---->`);
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`<section class="panel settings-card"><div class="settings-icon">`);
			_push(ssrRenderComponent(unref(Activity), { size: 21 }, null, _parent));
			_push(`</div><h2>État du service API</h2><p>Vérification de la disponibilité de l’API PrintFlow.</p><div class="service-state"><span class="${ssrRenderClass([{ "status-dot-error": apiState.value === "error" }, "status-dot"])}"></span><strong>${ssrInterpolate(apiState.value === "loading" ? "Vérification…" : apiState.value === "ok" ? "API disponible" : "API indisponible")}</strong><button class="filter-button"${ssrIncludeBooleanAttr(apiState.value === "loading") ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(RefreshCw), { size: 14 }, null, _parent));
			_push(` Tester</button></div>`);
			if (checkedAt.value) _push(`<span class="metric-note">Dernière vérification : ${ssrInterpolate(unref(formatDate)(checkedAt.value, {
				dateStyle: "short",
				timeStyle: "short"
			}))}</span>`);
			else _push(`<!---->`);
			_push(`</section><section class="panel settings-card account-settings"><div class="settings-icon">`);
			_push(ssrRenderComponent(unref(UserRound), { size: 21 }, null, _parent));
			_push(`</div><h2>Compte connecté</h2><dl class="account-details"><div><dt>Nom</dt><dd>${ssrInterpolate(unref(auth).user.value?.firstName)} ${ssrInterpolate(unref(auth).user.value?.lastName)}</dd></div><div><dt>E-mail</dt><dd>${ssrInterpolate(unref(auth).user.value?.email)}</dd></div><div><dt>Rôle</dt><dd>${ssrInterpolate(accountRole.value)}</dd></div><div><dt>Authentification</dt><dd>Session sécurisée par cookie HttpOnly</dd></div></dl></section><section class="panel settings-card account-settings"><div class="settings-icon">`);
			_push(ssrRenderComponent(unref(KeyRound), { size: 21 }, null, _parent));
			_push(`</div><h2>Modifier mon mot de passe</h2><form class="business-form password-form"><label>Mot de passe actuel`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				modelValue: passwordForm.currentPassword,
				"onUpdate:modelValue": ($event) => passwordForm.currentPassword = $event,
				minlength: 10,
				maxlength: 72,
				autocomplete: "current-password",
				required: ""
			}, null, _parent));
			_push(`</label><label>Nouveau mot de passe`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				modelValue: passwordForm.newPassword,
				"onUpdate:modelValue": ($event) => passwordForm.newPassword = $event,
				minlength: 10,
				maxlength: 72,
				autocomplete: "new-password",
				required: ""
			}, null, _parent));
			_push(`</label><label>Confirmer le nouveau mot de passe`);
			_push(ssrRenderComponent(_component_PasswordInput, {
				modelValue: passwordForm.confirmPassword,
				"onUpdate:modelValue": ($event) => passwordForm.confirmPassword = $event,
				minlength: 10,
				maxlength: 72,
				autocomplete: "new-password",
				required: ""
			}, null, _parent));
			_push(`</label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(savingPassword.value) ? " disabled" : ""}>${ssrInterpolate(savingPassword.value ? "Mise à jour…" : "Changer le mot de passe")}</button></div></form></section></div></div>`);
		};
	}
});
// app/pages/parametres.vue
var _sfc_setup = parametres_vue_vue_type_script_setup_true_lang_default.setup;
parametres_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/parametres.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var parametres_default = parametres_vue_vue_type_script_setup_true_lang_default;

export { parametres_default as default };
//# sourceMappingURL=parametres-d24BUbNu.mjs.map
