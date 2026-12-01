import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, a as useRoute, u as useApi, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { defineComponent, ref, computed, reactive, withCtx, unref, openBlock, createBlock, createVNode, createTextVNode, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';
import { Settings2, Plus, RefreshCw, Download, Printer } from 'lucide-vue-next';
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

// app/pages/prestations.vue?vue&type=script&setup=true&lang.ts
var prestations_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "prestations",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Prestations | PrintFlow" });
		const auth = useAuth();
		const { role: workspaceRole } = useWorkspaceRole();
		const route = useRoute();
		const api = useApi();
		const jobs = ref([]);
		const rates = ref([]);
		const allRates = ref([]);
		const loading = ref(true);
		const loadingRates = ref(true);
		const saving = ref(false);
		const savingRateId = ref("");
		const savingId = ref("");
		const showForm = ref(true);
		const showRateForm = ref(false);
		const errorMessage = ref("");
		const notice = ref("");
		const search = ref("");
		const from = ref("");
		const to = ref("");
		const statusFilter = ref("");
		const paymentFilter = ref("");
		const exporting = ref(false);
		const view = computed(() => route.query.view === "history" ? "history" : "operations");
		const paymentJob = ref(null);
		const paymentMethod = ref("CASH");
		const receiptJob = ref(null);
		const idempotencyKey = ref("");
		const isAdmin = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const form = reactive({
			title: "",
			description: "",
			customerName: "",
			rateId: "",
			pageCount: 1,
			copies: 1,
			paymentMethod: "CASH",
			dueDate: ""
		});
		const rateForm = reactive({
			serviceType: "",
			paperFormat: "",
			colorMode: "BW",
			pricePerPage: 0
		});
		const colorLabels = {
			BW: "Noir et blanc",
			COLOR: "Couleur"
		};
		const paymentLabels = {
			CASH: "Espèces",
			MOBILE_MONEY: "Mobile Money",
			BANK_TRANSFER: "Virement",
			CREDIT: "Crédit"
		};
		const paymentOptions = Object.entries(paymentLabels).map(([value, label]) => ({
			value,
			label
		}));
		const collectionPaymentOptions = paymentOptions.filter((option) => option.value !== "CREDIT");
		const colorModeOptions = [{
			value: "BW",
			label: "Noir et blanc"
		}, {
			value: "COLOR",
			label: "Couleur"
		}];
		const statusLabels = {
			PENDING: "En attente",
			IN_PROGRESS: "En cours",
			COMPLETED: "Terminée",
			DELIVERED: "Livrée",
			CANCELLED: "Annulée",
			REFUNDED: "Remboursée"
		};
		const statusFilterOptions = [{
			value: "",
			label: "Tous"
		}, ...Object.entries(statusLabels).map(([value, label]) => ({
			value,
			label
		}))];
		const paymentStatusOptions = [
			{
				value: "",
				label: "Tous"
			},
			{
				value: "PAID",
				label: "Payée"
			},
			{
				value: "PENDING",
				label: "À payer"
			}
		];
		const nextStatuses = {
			PENDING: ["IN_PROGRESS", "CANCELLED"],
			IN_PROGRESS: ["COMPLETED", "CANCELLED"],
			COMPLETED: ["DELIVERED"],
			DELIVERED: [],
			CANCELLED: [],
			REFUNDED: []
		};
		const estimatedPrice = computed(() => {
			const rate = rates.value.find((item) => item.id === form.rateId);
			return rate ? Number(rate.pricePerPage) * form.pageCount * form.copies : 0;
		});
		const rateOptions = computed(() => rates.value.map((rate) => ({
			value: rate.id,
			label: `${rate.serviceType} · ${rate.paperFormat} · ${colorLabels[rate.colorMode]}`,
			secondary: `${formatMoney(rate.pricePerPage)} / page`
		})));
		const filteredJobs = computed(() => {
			const term = search.value.toLocaleLowerCase();
			return jobs.value.filter((job) => {
				const day = job.createdAt.slice(0, 10);
				return (!term || [
					job.reference,
					job.title,
					job.customerName ?? ""
				].some((value) => value.toLocaleLowerCase().includes(term))) && (!from.value || day >= from.value) && (!to.value || day <= to.value) && (!statusFilter.value || job.status === statusFilter.value) && (!paymentFilter.value || job.paymentStatus === paymentFilter.value);
			});
		});
		function toggleJobForm() {
			if (showForm.value) closeJobForm();
			else showForm.value = true;
		}
		function closeJobForm() {
			showForm.value = false;
			idempotencyKey.value = "";
		}
		function canUpdate(job) {
			return [
				"OWNER",
				"COMPANY_ADMIN",
				"MANAGER",
				"ADMIN"
			].includes(workspaceRole.value ?? "") || job.employeeId === auth.user.value?.id;
		}
		async function loadJobs() {
			loading.value = true;
			try {
				jobs.value = await api.request("/printing-jobs");
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				loading.value = false;
			}
		}
		async function updateStatus(id, status) {
			savingId.value = id;
			errorMessage.value = "";
			try {
				await api.request(`/printing-jobs/${id}/status`, {
					method: "PATCH",
					body: { status }
				});
				notice.value = "Le statut de la prestation a été mis à jour.";
				await loadJobs();
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				savingId.value = "";
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: view.value === "history" ? "Historique des prestations" : "Opérations d’impression",
				subtitle: "Tarifs, commandes et encaissements"
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (view.value === "operations" && isAdmin.value) {
							_push(`<button class="secondary-button"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Settings2), { size: 16 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showRateForm.value ? "Fermer les tarifs" : "Gérer les tarifs")}</button>`);
						} else _push(`<!---->`);
						if (view.value === "operations") {
							_push(`<button class="primary-button"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(showForm.value ? "Fermer" : "Nouvelle prestation")}</button>`);
						} else _push(`<!---->`);
					} else return [view.value === "operations" && isAdmin.value ? (openBlock(), createBlock("button", {
						key: 0,
						class: "secondary-button",
						onClick: ($event) => showRateForm.value = !showRateForm.value
					}, [createVNode(unref(Settings2), { size: 16 }), createTextVNode(" " + toDisplayString(showRateForm.value ? "Fermer les tarifs" : "Gérer les tarifs"), 1)], 8, ["onClick"])) : createCommentVNode("", true), view.value === "operations" ? (openBlock(), createBlock("button", {
						key: 1,
						class: "primary-button",
						onClick: toggleJobForm
					}, [createVNode(unref(Plus), { size: 17 }), createTextVNode(" " + toDisplayString(showForm.value ? "Fermer" : "Nouvelle prestation"), 1)])) : createCommentVNode("", true)];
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
			if (view.value === "operations" && showRateForm.value && isAdmin.value) {
				_push(`<section class="panel form-panel"><h2>Tarifs d’impression</h2><form class="business-form"><label>Type de prestation<input${ssrRenderAttr("value", rateForm.serviceType)} maxlength="100" placeholder="Photocopie" required></label><label>Format papier<input${ssrRenderAttr("value", rateForm.paperFormat)} maxlength="40" placeholder="A4" required></label><label>Mode couleur`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: rateForm.colorMode,
					"onUpdate:modelValue": ($event) => rateForm.colorMode = $event,
					options: colorModeOptions,
					"aria-label": "Mode couleur",
					searchable: false
				}, null, _parent));
				_push(`</label><label>Prix par page (Ar)<input${ssrRenderAttr("value", rateForm.pricePerPage)} type="number" min="0.01" step="0.01" required></label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Ajouter le tarif</button></div></form><div class="table-wrap"><table><thead><tr><th>Prestation</th><th>Format</th><th>Mode</th><th>Prix/page</th><th>État</th><th>Action</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(allRates.value, (rate) => {
					_push(`<tr><td>${ssrInterpolate(rate.serviceType)}</td><td>${ssrInterpolate(rate.paperFormat)}</td><td>${ssrInterpolate(colorLabels[rate.colorMode])}</td><td>${ssrInterpolate(unref(formatMoney)(rate.pricePerPage))}</td><td>${ssrInterpolate(rate.isActive ? "Actif" : "Archivé")}</td><td><button class="${ssrRenderClass([{ danger: rate.isActive }, "table-action"])}"${ssrIncludeBooleanAttr(savingRateId.value === rate.id) ? " disabled" : ""}>${ssrInterpolate(rate.isActive ? "Désactiver" : "Réactiver")}</button></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div></section>`);
			} else _push(`<!---->`);
			if (view.value === "operations" && showForm.value) {
				_push(`<section class="panel form-panel"><h2>Enregistrer une prestation</h2><form class="business-form"><label>Tarif `);
				if (rates.value.length) _push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: form.rateId,
					"onUpdate:modelValue": ($event) => form.rateId = $event,
					options: rateOptions.value,
					"aria-label": "Tarif de la prestation",
					placeholder: "Choisir un tarif",
					"search-placeholder": "Rechercher un tarif…",
					"empty-message": "Aucun tarif trouvé."
				}, null, _parent));
				else _push(`<span class="empty-select">${ssrInterpolate(loadingRates.value ? "Chargement des tarifs…" : "Aucun tarif d’impression disponible.")}</span>`);
				_push(`</label><label>Titre / type de travail<input${ssrRenderAttr("value", form.title)} maxlength="160" placeholder="Ex. Impression de brochures" required></label><label>Client (facultatif)<input${ssrRenderAttr("value", form.customerName)} maxlength="160"></label><label>Nombre de pages<input${ssrRenderAttr("value", form.pageCount)} type="number" min="1" step="1" required></label><label>Nombre de copies<input${ssrRenderAttr("value", form.copies)} type="number" min="1" step="1" required></label><label>Date prévue<input${ssrRenderAttr("value", form.dueDate)} type="date"></label><label>Mode de paiement`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: form.paymentMethod,
					"onUpdate:modelValue": ($event) => form.paymentMethod = $event,
					options: unref(paymentOptions),
					"aria-label": "Mode de paiement",
					searchable: false
				}, null, _parent));
				_push(`</label><label class="form-wide">Détails<textarea maxlength="4000" rows="3">${ssrInterpolate(form.description)}</textarea></label><div class="sale-total form-wide"><span>Prix calculé · ${ssrInterpolate(form.pageCount)} page(s) × ${ssrInterpolate(form.copies)} copie(s)</span><strong>${ssrInterpolate(unref(formatMoney)(estimatedPrice.value))}</strong></div><div class="form-actions form-wide"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value || !rates.value.length) ? " disabled" : ""}>Enregistrer la prestation</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			if (view.value === "history") {
				_push(`<section class="panel data-panel"><div class="panel-heading"><div><h2>Suivi des prestations</h2><p>${ssrInterpolate(filteredJobs.value.length)} prestation(s) affichée(s) sur ${ssrInterpolate(jobs.value.length)} chargée(s)</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` Actualiser</button><button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value || !filteredJobs.value.length) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Download), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter Excel")}</button></div></div><div class="table-filters"><label>Rechercher<input${ssrRenderAttr("value", search.value)} type="search" placeholder="Référence, travail, client…"></label><label>Du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label><label>Statut`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: statusFilter.value,
					"onUpdate:modelValue": ($event) => statusFilter.value = $event,
					options: statusFilterOptions,
					"aria-label": "Filtrer par statut",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label><label>Paiement`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: paymentFilter.value,
					"onUpdate:modelValue": ($event) => paymentFilter.value = $event,
					options: paymentStatusOptions,
					"aria-label": "Filtrer par paiement",
					placeholder: "Tous",
					searchable: false
				}, null, _parent));
				_push(`</label></div>`);
				if (loading.value) _push(`<div class="data-message">Chargement des prestations…</div>`);
				else if (filteredJobs.value.length === 0) {
					_push(`<div class="empty-state">`);
					_push(ssrRenderComponent(unref(Printer), { size: 28 }, null, _parent));
					_push(`<strong>Aucune prestation enregistrée</strong><span>Les travaux créés par l’équipe apparaîtront ici.</span></div>`);
				} else {
					_push(`<div class="table-wrap"><table><thead><tr><th>Référence / travail</th><th>Client</th><th>Employé</th><th>Pages × copies</th><th>Montant</th><th>Paiement</th><th>Statut</th><th>Actions</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(filteredJobs.value, (job) => {
						_push(`<tr><td><strong>${ssrInterpolate(job.reference)}</strong><span>${ssrInterpolate(job.title)}</span></td><td>${ssrInterpolate(job.customerName || "—")}</td><td>${ssrInterpolate(job.employee ? `${job.employee.firstName} ${job.employee.lastName}` : "Vous")}</td><td>${ssrInterpolate(job.pageCount)} × ${ssrInterpolate(job.copies)} `);
						if (job.rate) _push(`<span>${ssrInterpolate(job.rate.paperFormat)} · ${ssrInterpolate(colorLabels[job.rate.colorMode])}</span>`);
						else _push(`<!---->`);
						_push(`</td><td><strong>${ssrInterpolate(unref(formatMoney)(job.price))}</strong></td><td><span class="${ssrRenderClass([job.status === "REFUNDED" ? "neutral" : job.paymentStatus === "PAID" ? "paid" : "progress", "badge"])}">${ssrInterpolate(job.status === "REFUNDED" ? "Remboursée" : job.paymentStatus === "PAID" ? paymentLabels[job.paymentMethod] : "À payer")}</span></td><td>`);
						if (canUpdate(job) && nextStatuses[job.status].length) _push(ssrRenderComponent(_component_SearchSelect, {
							class: "inline-select",
							"model-value": job.status,
							options: nextStatuses[job.status].map((status) => ({
								value: status,
								label: statusLabels[status]
							})),
							disabled: savingId.value === job.id,
							"aria-label": "Mettre à jour le statut",
							searchable: false,
							"onUpdate:modelValue": ($event) => updateStatus(job.id, $event)
						}, null, _parent));
						else _push(`<span class="muted-text">${ssrInterpolate(statusLabels[job.status])}</span>`);
						_push(`</td><td class="row-actions"><button class="table-action">Reçu</button>`);
						if (job.paymentStatus === "PENDING" && canUpdate(job)) _push(`<button class="table-action">Encaisser</button>`);
						else _push(`<!---->`);
						if (isAdmin.value && job.paymentStatus === "PAID" && job.status !== "REFUNDED") _push(`<button class="table-action danger">Rembourser</button>`);
						else _push(`<!---->`);
						_push(`</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</section>`);
			} else _push(`<!---->`);
			if (paymentJob.value) {
				_push(`<section class="panel form-panel"><h2>Encaisser ${ssrInterpolate(paymentJob.value.reference)} · ${ssrInterpolate(unref(formatMoney)(paymentJob.value.price))}</h2><form class="business-form"><label>Mode de paiement`);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: paymentMethod.value,
					"onUpdate:modelValue": ($event) => paymentMethod.value = $event,
					options: unref(collectionPaymentOptions),
					"aria-label": "Mode de paiement",
					searchable: false
				}, null, _parent));
				_push(`</label><div class="form-actions"><button class="primary-button" type="submit"${ssrIncludeBooleanAttr(saving.value) ? " disabled" : ""}>Confirmer le paiement</button><button class="secondary-button" type="button">Annuler</button></div></form></section>`);
			} else _push(`<!---->`);
			if (receiptJob.value) {
				_push(`<section class="receipt-panel" aria-label="Reçu de prestation"><div class="receipt-brand">`);
				_push(ssrRenderComponent(unref(Printer), { size: 20 }, null, _parent));
				_push(`<strong>PrintFlow</strong></div><h2>Reçu de prestation</h2><p>N° ${ssrInterpolate(receiptJob.value.reference)}</p><div class="receipt-row"><span>Client</span><strong>${ssrInterpolate(receiptJob.value.customerName || "Client comptoir")}</strong></div><div class="receipt-row"><span>Prestation</span><strong>${ssrInterpolate(receiptJob.value.title)}</strong></div><div class="receipt-row"><span>Pages × copies</span><strong>${ssrInterpolate(receiptJob.value.pageCount)} × ${ssrInterpolate(receiptJob.value.copies)}</strong></div><div class="receipt-row"><span>Date</span><strong>${ssrInterpolate(unref(formatDate)(receiptJob.value.createdAt, {
					dateStyle: "short",
					timeStyle: "short"
				}))}</strong></div><div class="receipt-row"><span>Paiement</span><strong>${ssrInterpolate(receiptJob.value.paymentStatus === "PENDING" ? "Crédit · à payer" : paymentLabels[receiptJob.value.paymentMethod])}</strong></div><div class="receipt-total"><span>Total</span><strong>${ssrInterpolate(unref(formatMoney)(receiptJob.value.price))}</strong></div><button class="primary-button no-print">Imprimer le reçu</button><button class="secondary-button no-print">Fermer</button></section>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/prestations.vue
var _sfc_setup = prestations_vue_vue_type_script_setup_true_lang_default.setup;
prestations_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/prestations.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var prestations_default = prestations_vue_vue_type_script_setup_true_lang_default;

export { prestations_default as default };
//# sourceMappingURL=prestations-T2-LNT87.mjs.map
