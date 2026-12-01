import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { P as PasswordInput_default } from './PasswordInput-CD2-d5d1.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, u as useApi, a as useRoute, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, watch, computed, reactive, withCtx, createTextVNode, unref, openBlock, createBlock, createCommentVNode, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass } from 'vue/server-renderer';
import { Plus, RefreshCw, Download } from 'lucide-vue-next';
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

// app/pages/employes.vue?vue&type=script&setup=true&lang.ts
var employes_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "employes",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Employés | PrintFlow" });
		const auth = useAuth();
		const api = useApi();
		const route = useRoute();
		const accounts = ref([]);
		const company = ref(null);
		const companyRole = ref(null);
		const companyMembers = ref([]);
		const quota = ref({
			limit: 0,
			used: 0,
			available: 0
		});
		const loading = ref(true);
		const saving = ref(false);
		const savingId = ref("");
		const showForm = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		const noticeKind = ref("success");
		const search = ref("");
		watch(() => route.query.search, (value) => {
			search.value = typeof value === "string" ? value : "";
		}, { immediate: true });
		const roleFilter = ref("");
		const statusFilter = ref("");
		const from = ref("");
		const to = ref("");
		const exporting = ref(false);
		const passwordResetId = ref("");
		const temporaryPassword = ref("");
		ref(null);
		const isAdmin = computed(() => auth.user.value?.requiresCompanyContext !== true && auth.user.value?.role === "ADMIN");
		const canManageCompanyMembers = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER"
		].includes(companyRole.value ?? ""));
		const filteredCompanyMembers = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return companyMembers.value.filter((member) => [`${member.firstName} ${member.lastName}`, member.email].some((value) => value.toLocaleLowerCase().includes(term)));
		});
		const companyRoleLabels = {
			OWNER: "Propriétaire",
			COMPANY_ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		const companyStatusLabels = {
			PENDING: "En attente",
			ACTIVE: "Actif",
			SUSPENDED: "Suspendu",
			REVOKED: "Révoqué"
		};
		const companyRoleOptions = computed(() => {
			return (companyRole.value === "OWNER" ? [
				"COMPANY_ADMIN",
				"MANAGER",
				"EMPLOYEE"
			] : companyRole.value === "COMPANY_ADMIN" ? ["MANAGER", "EMPLOYEE"] : ["EMPLOYEE"]).map((value) => ({
				value,
				label: companyRoleLabels[value]
			}));
		});
		function canManageMember(member) {
			if (member.role === "OWNER") return false;
			if (companyRole.value === "OWNER") return true;
			if (companyRole.value === "COMPANY_ADMIN") return member.role !== "COMPANY_ADMIN";
			return companyRole.value === "MANAGER" && member.role === "EMPLOYEE";
		}
		const roleLabels = {
			ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({
			value,
			label
		}));
		const roleFilterOptions = [{
			value: "",
			label: "Tous"
		}, ...roleOptions];
		const accountStatusOptions = [
			{
				value: "",
				label: "Tous"
			},
			{
				value: "pending",
				label: "En attente"
			},
			{
				value: "active",
				label: "Actif"
			},
			{
				value: "disabled",
				label: "Désactivé"
			}
		];
		const filteredAccounts = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return accounts.value.filter((account) => {
				const fullName = `${account.firstName} ${account.lastName}`.toLocaleLowerCase();
				const status = !account.isApproved ? "pending" : account.isActive ? "active" : "disabled";
				const day = account.createdAt.slice(0, 10);
				return (!term || fullName.includes(term) || account.email.toLocaleLowerCase().includes(term)) && (!roleFilter.value || account.role === roleFilter.value) && (!statusFilter.value || status === statusFilter.value) && (!from.value || day >= from.value) && (!to.value || day <= to.value);
			});
		});
		const form = reactive({
			firstName: "",
			lastName: "",
			email: "",
			password: "",
			avatarDataUrl: "",
			role: "EMPLOYEE"
		});
		const memberForm = reactive({
			firstName: "",
			lastName: "",
			email: "",
			password: "",
			role: "EMPLOYEE"
		});
		async function loadUsers() {
			loading.value = true;
			errorMessage.value = "";
			try {
				accounts.value = await api.request("/users");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		async function loadCompanyMembers() {
			loading.value = true;
			errorMessage.value = "";
			try {
				const response = await api.request("/companies/members");
				company.value = response.company;
				companyMembers.value = response.members;
				quota.value = response.quota;
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		async function updateCompanyMember(member, change) {
			savingId.value = member.id;
			errorMessage.value = "";
			try {
				await api.request(`/companies/members/${member.id}`, {
					method: "PATCH",
					body: change
				});
				notice.value = change.role ? "Le rôle du membre a été mis à jour." : "Le statut du membre a été mis à jour.";
				await loadCompanyMembers();
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				savingId.value = "";
			}
		}
		async function changeRole(id, role) {
			savingId.value = id;
			errorMessage.value = "";
			try {
				await api.request(`/users/${id}`, {
					method: "PATCH",
					body: { role }
				});
				notice.value = "Le rôle a été mis à jour.";
				await loadUsers();
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				savingId.value = "";
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_NuxtLink = NuxtLink;
			const _component_InlineNotice = InlineNotice_default;
			const _component_PasswordInput = PasswordInput_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: company.value ? "Membres et accès" : "Employés et accès",
				subtitle: company.value ? `Membres de ${company.value.name}` : "Comptes, rôles et accès à la plateforme"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (company.value) _push(ssrRenderComponent(_component_NuxtLink, {
							class: "secondary-button link-button",
							to: "/entreprises"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Changer d’entreprise `);
								else return [createTextVNode(" Changer d’entreprise ")];
							}),
							_: 1
						}, _parent, _scopeId));
						else _push(`<!---->`);
						if (company.value ? canManageCompanyMembers.value : isAdmin.value) {
							_push(`<button class="primary-button"${ssrIncludeBooleanAttr(Boolean(company.value && quota.value.available === 0)) ? " disabled" : ""}${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showForm.value ? "Fermer" : "Ajouter un employé")}</button>`);
						} else _push(`<!---->`);
					} else return [company.value ? (openBlock(), createBlock(_component_NuxtLink, {
						key: 0,
						class: "secondary-button link-button",
						to: "/entreprises"
					}, {
						default: withCtx(() => [createTextVNode(" Changer d’entreprise ")]),
						_: 1
					})) : createCommentVNode("", true), (company.value ? canManageCompanyMembers.value : isAdmin.value) ? (openBlock(), createBlock("button", {
						key: 1,
						class: "primary-button",
						disabled: Boolean(company.value && quota.value.available === 0),
						onClick: ($event) => showForm.value = !showForm.value
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(showForm.value ? "Fermer" : "Ajouter un employé"), 1)], 8, ["disabled", "onClick"])) : createCommentVNode("", true)];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: notice.value,
				kind: noticeKind.value
			}, null, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			if (company.value && showForm.value && canManageCompanyMembers.value) {
				_push(`<section class="panel form-panel"><h2>Ajouter un membre</h2><form class="business-form"><label>Prénom<input${ssrRenderAttr("value", memberForm.firstName)} maxlength="80" required></label><label>Nom<input${ssrRenderAttr("value", memberForm.lastName)} maxlength="80" required></label><label>E-mail<input${ssrRenderAttr("value", memberForm.email)} type="email" maxlength="254" required></label><label>Mot de passe temporaire `);
				_push(ssrRenderComponent(_component_PasswordInput, {
					modelValue: memberForm.password,
					"onUpdate:modelValue": ($event) => memberForm.password = $event,
					minlength: 10,
					maxlength: 72
				}, null, _parent));
				_push(`<span class="field-hint">À fournir uniquement si cette adresse n’a pas encore de compte PrintFlow.</span></label><label>Rôle `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: memberForm.role,
					"onUpdate:modelValue": ($event) => memberForm.role = $event,
					options: companyRoleOptions.value,
					"aria-label": "Rôle du membre",
					searchable: false
				}, null, _parent));
				_push(`</label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Ajouter à l’entreprise</button></div></form></section>`);
			} else _push(`<!---->`);
			if (company.value) {
				_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Membres de l’entreprise</h2><p>${ssrInterpolate(filteredCompanyMembers.value.length)} membre(s) affiché(s) sur ${ssrInterpolate(companyMembers.value.length)} · ${ssrInterpolate(quota.value.used)} / ${ssrInterpolate(quota.value.limit)} places utilisées</p></div><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser </button></div><div class="quota-progress"><span>${ssrInterpolate(quota.value.available)} place(s) disponible(s)</span><span>Les rôles hors OWNER comptent dans le quota.</span></div><div class="table-filters"><label>Rechercher un membre<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Nom ou e-mail…"></label></div>`);
				if (loading.value) _push(`<div class="data-message">Chargement des membres…</div>`);
				else if (filteredCompanyMembers.value.length === 0) _push(`<div class="data-message">Aucun membre correspondant.</div>`);
				else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Ajouté le</th><th>État</th>`);
					if (canManageCompanyMembers.value) _push(`<th>Actions</th>`);
					else _push(`<!---->`);
					_push(`</tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredCompanyMembers.value, (member) => {
						_push(`<tr><td><strong>${ssrInterpolate(member.firstName)} ${ssrInterpolate(member.lastName)}</strong></td><td>${ssrInterpolate(member.email)}</td><td>`);
						if (canManageMember(member)) _push(ssrRenderComponent(_component_SearchSelect, {
							class: "inline-select",
							"model-value": member.role,
							options: companyRoleOptions.value,
							disabled: member.userId === unref(auth).user.value?.id || savingId.value === member.id,
							"aria-label": "Rôle du membre",
							searchable: false,
							"onUpdate:modelValue": ($event) => updateCompanyMember(member, { role: $event })
						}, null, _parent));
						else _push(`<span class="role-badge">${ssrInterpolate(companyRoleLabels[member.role])}</span>`);
						_push(`</td><td>${ssrInterpolate(unref(formatDate)(member.createdAt))}</td><td><span class="${ssrRenderClass([member.status === "ACTIVE" ? "paid" : "progress", "badge"])}">${ssrInterpolate(companyStatusLabels[member.status])}</span></td>`);
						if (canManageCompanyMembers.value) {
							_push(`<td>`);
							if (canManageMember(member) && member.userId !== unref(auth).user.value?.id && member.status !== "ACTIVE") _push(`<button class="table-action"${ssrIncludeBooleanAttr(savingId.value === member.id) ? " disabled" : ""}>Activer</button>`);
							else _push(`<!---->`);
							if (canManageMember(member) && member.userId !== unref(auth).user.value?.id && member.status === "ACTIVE") _push(`<button class="table-action"${ssrIncludeBooleanAttr(savingId.value === member.id) ? " disabled" : ""}>Suspendre</button>`);
							else _push(`<!---->`);
							if (canManageMember(member) && member.userId !== unref(auth).user.value?.id && member.status !== "REVOKED") _push(`<button class="table-action danger"${ssrIncludeBooleanAttr(savingId.value === member.id) ? " disabled" : ""}>Révoquer</button>`);
							else _push(`<!---->`);
							_push(`</td>`);
						} else _push(`<!---->`);
						_push(`</tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			if (!company.value && showForm.value) {
				_push(`<section class="panel form-panel"><h2>Créer un compte utilisateur</h2><form class="business-form"><label>Prénom<input${ssrRenderAttr("value", form.firstName)} maxlength="80" required></label><label>Nom<input${ssrRenderAttr("value", form.lastName)} maxlength="80" required></label><label>E-mail<input${ssrRenderAttr("value", form.email)} type="email" maxlength="254" required></label><label>Mot de passe temporaire`);
				_push(ssrRenderComponent(_component_PasswordInput, {
					modelValue: form.password,
					"onUpdate:modelValue": ($event) => form.password = $event,
					minlength: 10,
					maxlength: 72,
					required: ""
				}, null, _parent));
				_push(`</label><label>Photo de profil (facultative) <input type="file" accept="image/jpeg,image/png,image/webp"></label>`);
				if (form.avatarDataUrl) _push(`<div class="photo-preview-row"><img class="photo-preview"${ssrRenderAttr("src", form.avatarDataUrl)} alt="Aperçu de la photo de profil"><button class="table-action danger" type="button">Retirer la photo</button></div>`);
				else _push(`<!---->`);
				if (isAdmin.value) {
					_push(`<label>Rôle `);
					_push(ssrRenderComponent(_component_SearchSelect, {
						modelValue: form.role,
						"onUpdate:modelValue": ($event) => form.role = $event,
						options: unref(roleOptions),
						"aria-label": "Rôle du nouveau compte",
						searchable: false
					}, null, _parent));
					_push(`</label>`);
				} else _push(`<!---->`);
				_push(`<div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Créer le compte</button></div></form></section>`);
			} else _push(`<!---->`);
			if (!company.value) {
				_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Comptes utilisateurs</h2><p>${ssrInterpolate(filteredAccounts.value.length)} compte(s) affiché(s) sur ${ssrInterpolate(accounts.value.length)}</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !filteredAccounts.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Nom, e-mail…"></label><label>Rôle`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: roleFilter.value,
					"onUpdate:modelValue": ($event) => roleFilter.value = $event,
					options: roleFilterOptions,
					"aria-label": "Filtrer par rôle",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label><label>État`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: statusFilter.value,
					"onUpdate:modelValue": ($event) => statusFilter.value = $event,
					options: accountStatusOptions,
					"aria-label": "Filtrer par état du compte",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label><label>Créé du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label></div>`);
				if (loading.value) _push(`<div class="data-message">Chargement des comptes…</div>`);
				else if (filteredAccounts.value.length === 0) _push(`<div class="data-message">Aucun compte disponible.</div>`);
				else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Créé le</th><th>État</th><th>Action</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredAccounts.value, (account) => {
						_push(`<tr><td><div class="account-name"><span class="avatar small">`);
						if (account.avatarDataUrl) _push(`<img${ssrRenderAttr("src", account.avatarDataUrl)} alt="">`);
						else _push(`<!--[-->${ssrInterpolate(account.firstName.slice(0, 1))}${ssrInterpolate(account.lastName.slice(0, 1))}<!--]-->`);
						_push(`</span><strong>${ssrInterpolate(account.firstName)} ${ssrInterpolate(account.lastName)}</strong></div></td><td>${ssrInterpolate(account.email)}</td><td>`);
						if (isAdmin.value) _push(ssrRenderComponent(_component_SearchSelect, {
							class: "inline-select",
							"model-value": account.role,
							options: unref(roleOptions),
							disabled: account.id === unref(auth).user.value?.id || savingId.value === account.id,
							"aria-label": "Rôle du compte",
							searchable: false,
							"onUpdate:modelValue": ($event) => changeRole(account.id, $event)
						}, null, _parent));
						else _push(`<span class="role-badge">${ssrInterpolate(roleLabels[account.role])}</span>`);
						_push(`</td><td>${ssrInterpolate(unref(formatDate)(account.createdAt))}</td><td><span class="${ssrRenderClass([account.isApproved && account.isActive ? "paid" : "progress", "badge"])}">${ssrInterpolate(!account.isApproved ? "En attente de validation" : account.isActive ? "Actif" : "Désactivé")}</span></td><td>`);
						if (isAdmin.value || account.isApproved) _push(`<button class="table-action"${ssrIncludeBooleanAttr(account.id === unref(auth).user.value?.id || savingId.value === account.id) ? " disabled" : ""}>${ssrInterpolate(!account.isApproved ? "Valider et activer" : account.isActive ? "Désactiver" : "Réactiver")}</button>`);
						else _push(`<span class="role-badge">Validation admin requise</span>`);
						if (isAdmin.value) _push(`<button class="table-action"${ssrIncludeBooleanAttr(savingId.value === account.id) ? " disabled" : ""}> Réinitialiser le mot de passe </button>`);
						else _push(`<!---->`);
						if (isAdmin.value && passwordResetId.value === account.id) {
							_push(`<form class="password-reset-form">`);
							_push(ssrRenderComponent(_component_PasswordInput, {
								modelValue: temporaryPassword.value,
								"onUpdate:modelValue": ($event) => temporaryPassword.value = $event,
								minlength: 10,
								maxlength: 72,
								placeholder: "Nouveau mot de passe temporaire",
								required: ""
							}, null, _parent));
							_push(`<button class="table-action" type="submit"${ssrIncludeBooleanAttr(savingId.value === account.id) ? " disabled" : ""}>Confirmer</button></form>`);
						} else _push(`<!---->`);
						_push(`</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/employes.vue
var _sfc_setup = employes_vue_vue_type_script_setup_true_lang_default.setup;
employes_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/employes.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var employes_default = employes_vue_vue_type_script_setup_true_lang_default;

export { employes_default as default };
//# sourceMappingURL=employes-BuO3CkN8.mjs.map
