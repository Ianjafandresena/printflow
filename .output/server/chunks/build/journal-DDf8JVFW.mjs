import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, u as useApi, n as navigateTo, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { a as formatDate } from './format-Cl37YJzi.mjs';
import { e as exportExcelFile } from './export-excel-b30wdUAz.mjs';
import { defineComponent, ref, computed, withCtx, unref, createVNode, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass } from 'vue/server-renderer';
import { RefreshCw, Download, ScrollText } from 'lucide-vue-next';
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

// app/pages/journal.vue?vue&type=script&setup=true&lang.ts
var journal_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "journal",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Journal d’activité | PrintFlow" });
		const auth = useAuth();
		const api = useApi();
		const logs = ref([]);
		const loading = ref(true);
		const errorMessage = ref("");
		const search = ref("");
		const from = ref("");
		const to = ref("");
		const resultFilter = ref("");
		const resultOptions = [
			{
				value: "",
				label: "Tous"
			},
			{
				value: "success",
				label: "Succès"
			},
			{
				value: "failure",
				label: "Échec"
			}
		];
		const exporting = ref(false);
		const filteredLogs = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return logs.value.filter((log) => {
				const day = log.createdAt.slice(0, 10);
				const matchesText = !term || [
					`${log.actor.firstName} ${log.actor.lastName}`,
					log.actor.email,
					log.method,
					log.route,
					log.details.reference ?? "",
					log.details.status ?? ""
				].some((value) => value.toLocaleLowerCase().includes(term));
				const success = log.statusCode < 400;
				return matchesText && (!from.value || day >= from.value) && (!to.value || day <= to.value) && (!resultFilter.value || (resultFilter.value === "success" ? success : !success));
			});
		});
		async function exportLogs() {
			if (from.value && to.value && from.value > to.value) {
				errorMessage.value = "La date de début doit être antérieure ou égale à la date de fin.";
				return;
			}
			exporting.value = true;
			try {
				await exportExcelFile("printflow-journal-activite", [{
					name: "Journal",
					columns: [
						{
							header: "Date",
							key: "Date",
							width: 22
						},
						{
							header: "Utilisateur",
							key: "Utilisateur",
							width: 28
						},
						{
							header: "Action",
							key: "Action",
							width: 24
						},
						{
							header: "Route",
							key: "Route",
							width: 42
						},
						{
							header: "Référence / état",
							key: "Référence / état",
							width: 28
						},
						{
							header: "Résultat HTTP",
							key: "Résultat HTTP"
						}
					],
					rows: filteredLogs.value.map((log) => ({
						Date: log.createdAt,
						Utilisateur: `${log.actor.firstName} ${log.actor.lastName}`,
						Action: log.method,
						Route: log.route,
						"Référence / état": log.details.reference ?? log.details.status ?? (log.entityId ? `ID ${log.entityId}` : ""),
						"Résultat HTTP": log.statusCode
					}))
				}]);
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				exporting.value = false;
			}
		}
		async function loadLogs() {
			if (auth.user.value?.role !== "ADMIN") {
				await navigateTo("/");
				return;
			}
			loading.value = true;
			errorMessage.value = "";
			try {
				logs.value = await api.request("/activity-logs");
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
				title: "Journal d’activité",
				subtitle: "Historique des actions enregistrées sur l’application"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}${_scopeId}>`);
						_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent, _scopeId));
						_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !filteredLogs.value.length) ? " disabled" : ""}${_scopeId}>`);
						_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent, _scopeId));
						_push(` ${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button>`);
					} else return [createVNode("button", {
						class: "filter-button",
						disabled: loading.value,
						onClick: loadLogs
					}, [createVNode(unref(RefreshCw), { size: 15 }), createTextVNode(" Actualiser")], 8, ["disabled"]), createVNode("button", {
						class: "secondary-button",
						disabled: exporting.value || !filteredLogs.value.length,
						onClick: exportLogs
					}, [createVNode(unref(Download), { size: 15 }), createTextVNode(" " + toDisplayString(exporting.value ? "Préparation…" : "Exporter Excel"), 1)], 8, ["disabled"])];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Actions récentes</h2><p>${ssrInterpolate(filteredLogs.value.length)} action(s) affichée(s) sur ${ssrInterpolate(logs.value.length)} · 500 dernières maximum</p></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Utilisateur, action, référence…"></label><label>Du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label><label>Résultat`);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: resultFilter.value,
				"onUpdate:modelValue": ($event) => resultFilter.value = $event,
				options: resultOptions,
				"aria-label": "Filtrer par résultat",
				placeholder: "Tous",
				searchable: false
			}, null, _parent));
			_push(`</label></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement du journal…</div>`);
			else if (filteredLogs.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(ScrollText), { size: 28 }, null, _parent));
				_push(`<strong>Aucune action enregistrée</strong><span>Les modifications et opérations apparaîtront ici.</span></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Utilisateur</th><th>Action</th><th>Référence / état</th><th>Résultat</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(filteredLogs.value, (log) => {
					_push(`<tr><td>${ssrInterpolate(unref(formatDate)(log.createdAt, {
						dateStyle: "short",
						timeStyle: "short"
					}))}</td><td>${ssrInterpolate(log.actor.firstName)} ${ssrInterpolate(log.actor.lastName)}</td><td><strong>${ssrInterpolate(log.method)}</strong> ${ssrInterpolate(log.route)}</td><td>${ssrInterpolate(log.details.reference ?? log.details.status ?? (log.entityId ? `ID ${log.entityId}` : "—"))}</td><td><span class="${ssrRenderClass([log.statusCode < 400 ? "paid" : "progress", "badge"])}">${ssrInterpolate(log.statusCode)}</span></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/journal.vue
var _sfc_setup = journal_vue_vue_type_script_setup_true_lang_default.setup;
journal_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/journal.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var journal_default = journal_vue_vue_type_script_setup_true_lang_default;

export { journal_default as default };
//# sourceMappingURL=journal-DDf8JVFW.mjs.map
