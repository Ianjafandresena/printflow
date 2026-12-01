import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { u as useApi, n as navigateTo, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, computed, ref, watch, withCtx, unref, createVNode, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderClass, ssrRenderAttr } from 'vue/server-renderer';
import { RefreshCw, Download, Banknote } from 'lucide-vue-next';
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

// app/pages/caisse/historique.vue?vue&type=script&setup=true&lang.ts
var historique_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "historique",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Historiques de caisse | PrintFlow" });
		const api = useApi();
		const { role: workspaceRole } = useWorkspaceRole();
		const isAdmin = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const canViewHistory = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		let historyAccessHandled = false;
		const sessions = ref([]);
		const movements = ref([]);
		const report = ref(null);
		const loading = ref(true);
		const loadingReport = ref(false);
		const errorMessage = ref("");
		const sessionFrom = ref("");
		const sessionTo = ref("");
		const sessionSearch = ref("");
		const movementFrom = ref("");
		const movementTo = ref("");
		const movementSearch = ref("");
		const movementType = ref("");
		const movementDirection = ref("");
		const exportingReport = ref(false);
		const exportingSessions = ref(false);
		const exportingMovements = ref(false);
		const today = /* @__PURE__ */ new Date();
		const from = ref(new Date(today.getFullYear(), today.getMonth(), 1).toLocaleDateString("sv-SE"));
		const to = ref(today.toLocaleDateString("sv-SE"));
		const paymentLabels = {
			CASH: "Espèces",
			MOBILE_MONEY: "Mobile Money",
			BANK_TRANSFER: "Virement",
			CREDIT: "Crédit"
		};
		const movementLabels = {
			SALE: "Vente",
			PRINTING: "Prestation",
			REFUND: "Remboursement",
			SUPPLIER_PAYMENT: "Paiement fournisseur",
			ADJUSTMENT: "Ajustement"
		};
		const movementTypeOptions = [{
			value: "",
			label: "Tous"
		}, ...Object.entries(movementLabels).map(([value, label]) => ({
			value,
			label
		}))];
		const directionOptions = [
			{
				value: "",
				label: "Tous"
			},
			{
				value: "IN",
				label: "Entrée"
			},
			{
				value: "OUT",
				label: "Sortie"
			}
		];
		const lastClosedSession = computed(() => sessions.value.find((session) => session.closedAt !== null) ?? null);
		const filteredSessions = computed(() => {
			const term = sessionSearch.value.toLocaleLowerCase();
			return sessions.value.filter((session) => {
				const day = session.openedAt.slice(0, 10);
				const name = session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : "";
				return (!term || name.toLocaleLowerCase().includes(term)) && (!sessionFrom.value || day >= sessionFrom.value) && (!sessionTo.value || day <= sessionTo.value);
			});
		});
		const filteredMovements = computed(() => {
			const term = movementSearch.value.toLocaleLowerCase();
			return movements.value.filter((movement) => {
				const day = movement.createdAt.slice(0, 10);
				const name = movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "";
				const text = `${movement.reference ?? ""} ${movement.reason ?? ""} ${name}`.toLocaleLowerCase();
				return (!term || text.includes(term)) && (!movementFrom.value || day >= movementFrom.value) && (!movementTo.value || day <= movementTo.value) && (!movementType.value || movement.type === movementType.value) && (!movementDirection.value || movement.direction === movementDirection.value);
			});
		});
		async function loadReport() {
			if (!isAdmin.value) return;
			loadingReport.value = true;
			try {
				report.value = await api.request(`/cash/report?from=${encodeURIComponent(from.value)}&to=${encodeURIComponent(to.value)}`);
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loadingReport.value = false;
			}
		}
		async function loadHistory() {
			loading.value = true;
			errorMessage.value = "";
			try {
				const [nextSessions, nextMovements] = await Promise.all([api.request("/cash/sessions"), api.request("/cash/movements")]);
				sessions.value = nextSessions;
				movements.value = nextMovements;
				if (isAdmin.value) await loadReport();
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		async function resolveHistoryAccess() {
			if (workspaceRole.value === null) return;
			if (!canViewHistory.value) {
				await navigateTo("/caisse");
				return;
			}
			if (historyAccessHandled) return;
			historyAccessHandled = true;
			await loadHistory();
		}
		watch(workspaceRole, () => {
			resolveHistoryAccess();
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Historiques de caisse",
				subtitle: "Sessions, mouvements et rapports d’encaissement"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}${_scopeId}>`);
						_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent, _scopeId));
						_push(` Actualiser </button>`);
					} else return [createVNode("button", {
						class: "filter-button",
						disabled: loading.value,
						onClick: loadHistory
					}, [createVNode(unref(RefreshCw), { size: 15 }), createTextVNode(" Actualiser ")], 8, ["disabled"])];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			if (lastClosedSession.value) _push(`<section class="panel close-summary"><h2>Dernière clôture</h2><div class="close-summary-values"><span>Théorique <strong>${ssrInterpolate(unref(formatMoney)(lastClosedSession.value.expectedBalance ?? 0))}</strong></span><span>Compté <strong>${ssrInterpolate(unref(formatMoney)(lastClosedSession.value.countedBalance ?? 0))}</strong></span><span>Écart <strong class="${ssrRenderClass(Number(lastClosedSession.value.difference) === 0 ? "cash-in" : "cash-out")}">${ssrInterpolate(unref(formatMoney)(lastClosedSession.value.difference ?? 0))}</strong></span></div></section>`);
			else _push(`<!---->`);
			if (isAdmin.value) {
				_push(`<section class="panel form-panel"><div class="panel-heading"><div><h2>Rapport des encaissements</h2><p>Ventes, prestations et remboursements par mode de paiement</p></div></div><div class="statistics-filter cash-filter"><label>Du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label><button class="primary-button"${ssrIncludeBooleanAttr(loadingReport.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Appliquer </button><button class="secondary-button"${ssrIncludeBooleanAttr(exportingReport.value || !report.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exportingReport.value ? "Préparation…" : "Exporter Excel")}</button></div>`);
				if (loadingReport.value) _push(`<div class="data-message">Chargement du rapport…</div>`);
				else if (report.value) {
					_push(`<div class="table-wrap"><table><thead><tr><th>Mode</th><th>Ventes</th><th>Prestations</th><th>Remboursements</th><th>Net encaissé</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(report.value.byMethod, (row) => {
						_push(`<tr><td>${ssrInterpolate(paymentLabels[row.method] ?? row.method)}</td><td>${ssrInterpolate(unref(formatMoney)(row.sales))}</td><td>${ssrInterpolate(unref(formatMoney)(row.printing))}</td><td>${ssrInterpolate(unref(formatMoney)(row.refunds))}</td><td><strong>${ssrInterpolate(unref(formatMoney)(row.net))}</strong></td></tr>`);
					});
					_push(`<!--]--><tr><td colspan="4"><strong>Total net encaissé</strong></td><td><strong>${ssrInterpolate(unref(formatMoney)(report.value.totalCollected))}</strong></td></tr></tbody></table></div>`);
				} else _push(`<div class="data-message">Aucun encaissement pour cette période.</div>`);
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Historique des ouvertures et clôtures</h2><p>${ssrInterpolate(filteredSessions.value.length)} session(s) affichée(s) sur ${ssrInterpolate(sessions.value.length)} chargée(s)</p></div><button class="secondary-button"${ssrIncludeBooleanAttr(exportingSessions.value || !filteredSessions.value.length) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
			_push(` ${ssrInterpolate(exportingSessions.value ? "Préparation…" : "Exporter Excel")}</button></div><div class="table-filters"><label>Du<input${ssrRenderAttr("value", sessionFrom.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", sessionTo.value)} type="date"></label><label>Rechercher un employé<input${ssrRenderAttr("value", sessionSearch.value)} type="search" placeholder="Nom…"></label></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement des sessions…</div>`);
			else if (filteredSessions.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(Banknote), { size: 28 }, null, _parent));
				_push(`<strong>Aucune session enregistrée</strong><span>Les ouvertures et clôtures apparaîtront ici.</span></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Ouverture</th><th>Employé</th><th>Fonds initial</th><th>Clôture</th><th>Théorique / compté</th><th>Écart</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(filteredSessions.value, (session) => {
					_push(`<tr><td>${ssrInterpolate(unref(formatDate)(session.openedAt, {
						dateStyle: "short",
						timeStyle: "short"
					}))}</td><td>${ssrInterpolate(session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : "—")}</td><td>${ssrInterpolate(unref(formatMoney)(session.openingBalance))}</td><td>${ssrInterpolate(session.closedAt ? unref(formatDate)(session.closedAt, {
						dateStyle: "short",
						timeStyle: "short"
					}) : "Ouverte")}</td><td>${ssrInterpolate(session.expectedBalance === null ? "—" : `${unref(formatMoney)(session.expectedBalance)} / ${unref(formatMoney)(session.countedBalance ?? 0)}`)}</td><td>${ssrInterpolate(session.difference === null ? "—" : unref(formatMoney)(session.difference))}</td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section><section class="panel data-panel"><div class="panel-heading"><div><h2>Historique des mouvements</h2><p>${ssrInterpolate(filteredMovements.value.length)} mouvement(s) affiché(s) sur ${ssrInterpolate(movements.value.length)} chargé(s)</p></div><button class="secondary-button"${ssrIncludeBooleanAttr(exportingMovements.value || !filteredMovements.value.length) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
			_push(` ${ssrInterpolate(exportingMovements.value ? "Préparation…" : "Exporter Excel")}</button></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", movementSearch.value)} type="search" placeholder="Référence, motif, employé…"></label><label>Du<input${ssrRenderAttr("value", movementFrom.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", movementTo.value)} type="date"></label><label>Type`);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: movementType.value,
				"onUpdate:modelValue": ($event) => movementType.value = $event,
				options: movementTypeOptions,
				"aria-label": "Filtrer par type",
				placeholder: "Tous",
				searchable: false
			}, null, _parent));
			_push(`</label><label>Sens`);
			_push(ssrRenderComponent(_component_SearchSelect, {
				modelValue: movementDirection.value,
				"onUpdate:modelValue": ($event) => movementDirection.value = $event,
				options: directionOptions,
				"aria-label": "Filtrer par sens",
				placeholder: "Tous",
				searchable: false
			}, null, _parent));
			_push(`</label></div>`);
			if (loading.value) _push(`<div class="data-message">Chargement des mouvements…</div>`);
			else if (filteredMovements.value.length === 0) {
				_push(`<div class="empty-state">`);
				_push(ssrRenderComponent(unref(Banknote), { size: 28 }, null, _parent));
				_push(`<strong>Aucun mouvement de caisse</strong><span>Les paiements en espèces seront listés ici.</span></div>`);
			} else {
				_push(`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Référence / motif</th><th>Employé</th><th>Montant</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(filteredMovements.value, (movement) => {
					_push(`<tr><td>${ssrInterpolate(unref(formatDate)(movement.createdAt, {
						dateStyle: "short",
						timeStyle: "short"
					}))}</td><td>${ssrInterpolate(movementLabels[movement.type])} · ${ssrInterpolate(movement.direction === "IN" ? "Entrée" : "Sortie")}</td><td>${ssrInterpolate(movement.reference ?? movement.reason ?? "—")}</td><td>${ssrInterpolate(movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "—")}</td><td><strong class="${ssrRenderClass(movement.direction === "OUT" ? "cash-out" : "cash-in")}">${ssrInterpolate(movement.direction === "IN" ? "+" : "−")}${ssrInterpolate(unref(formatMoney)(movement.amount))}</strong></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div>`);
			}
			_push(`</section></div>`);
		};
	}
});
// app/pages/caisse/historique.vue
var _sfc_setup = historique_vue_vue_type_script_setup_true_lang_default.setup;
historique_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/caisse/historique.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var historique_default = historique_vue_vue_type_script_setup_true_lang_default;

export { historique_default as default };
//# sourceMappingURL=historique-B_jgFNDJ.mjs.map
