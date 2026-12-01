import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, u as useApi, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, computed, ref, reactive, withCtx, unref, createVNode, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr } from 'vue/server-renderer';
import { RefreshCw } from 'lucide-vue-next';
import './render-list-DVh42H5X.mjs';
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

// app/pages/caisse/operations.vue?vue&type=script&setup=true&lang.ts
var operations_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "operations",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Opérations de caisse | PrintFlow" });
		useAuth();
		const { role: workspaceRole } = useWorkspaceRole();
		const api = useApi();
		const canAdjust = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const current = ref({
			session: null,
			theoreticalBalance: null
		});
		const loading = ref(true);
		const saving = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		const openingBalance = ref(0);
		const countedBalance = ref(0);
		const movement = reactive({
			direction: "IN",
			amount: 0,
			reason: ""
		});
		const directionOptions = [{
			value: "IN",
			label: "Entrée d’espèces"
		}, {
			value: "OUT",
			label: "Sortie d’espèces"
		}];
		async function loadCurrent() {
			try {
				current.value = await api.request("/cash/current");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Opérations de caisse",
				subtitle: "Ouverture, clôture et mouvements de la caisse centrale"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}${_scopeId}>`);
						_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent, _scopeId));
						_push(` Actualiser</button>`);
					} else return [createVNode("button", {
						class: "filter-button",
						disabled: loading.value,
						onClick: loadCurrent
					}, [createVNode(unref(RefreshCw), { size: 15 }), createTextVNode(" Actualiser")], 8, ["disabled"])];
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
			if (current.value.session) _push(`<section class="metrics-grid cash-metrics"><article class="metric-card"><p>Fonds à l’ouverture</p><strong>${ssrInterpolate(unref(formatMoney)(current.value.session.openingBalance))}</strong><span class="metric-note">Ouverte par ${ssrInterpolate(current.value.session.openedBy ? `${current.value.session.openedBy.firstName} ${current.value.session.openedBy.lastName}` : "un employé")}</span></article><article class="metric-card"><p>Solde théorique</p><strong>${ssrInterpolate(unref(formatMoney)(current.value.theoreticalBalance ?? 0))}</strong><span class="metric-note">Espèces enregistrées depuis l’ouverture</span></article><article class="metric-card"><p>État</p><strong class="cash-open">Ouverte</strong><span class="metric-note">Depuis le ${ssrInterpolate(unref(formatDate)(current.value.session.openedAt, {
				dateStyle: "short",
				timeStyle: "short"
			}))}</span></article></section>`);
			else _push(`<section class="panel form-panel"><h2>Ouvrir la caisse</h2><p class="subtitle">Saisissez le montant réel présent dans le tiroir au début de la session.</p><form class="business-form cash-form"><label>Fonds initial (Ar)<input${ssrRenderAttr("value", openingBalance.value)} type="number" min="0" step="0.01" required></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Ouvrir la caisse</button></div></form></section>`);
			if (current.value.session) _push(`<section class="panel form-panel"><h2>Clôturer la caisse</h2><p class="subtitle">Comptez l’argent présent; l’écart avec le solde théorique sera enregistré.</p><form class="business-form cash-form"><label>Montant réellement compté (Ar)<input${ssrRenderAttr("value", countedBalance.value)} type="number" min="0" step="0.01" required></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Clôturer la caisse</button></div></form></section>`);
			else _push(`<!---->`);
			if (canAdjust.value && current.value.session) {
				_push(`<section class="panel form-panel"><h2>Entrée ou sortie manuelle</h2><form class="business-form cash-form"><label>Type `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: movement.direction,
					"onUpdate:modelValue": ($event) => movement.direction = $event,
					options: directionOptions,
					"aria-label": "Sens du mouvement de caisse",
					searchable: false
				}, null, _parent));
				_push(`</label><label>Montant (Ar)<input${ssrRenderAttr("value", movement.amount)} type="number" min="0.01" step="0.01" required></label><label class="form-wide">Motif<input${ssrRenderAttr("value", movement.reason)} maxlength="500" required></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Enregistrer le mouvement</button></div></form></section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/caisse/operations.vue
var _sfc_setup = operations_vue_vue_type_script_setup_true_lang_default.setup;
operations_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/caisse/operations.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var operations_default = operations_vue_vue_type_script_setup_true_lang_default;

export { operations_default as default };
//# sourceMappingURL=operations-BOTbXhsx.mjs.map
