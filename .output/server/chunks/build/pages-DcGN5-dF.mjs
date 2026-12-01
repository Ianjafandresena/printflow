import { P as PageHeading_default } from './PageHeading-DSitUVSx.mjs';
import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { I as InlineNotice_default } from './InlineNotice-BH0Go89f.mjs';
import { S as SearchSelect_default } from './SearchSelect-BOTR_bli.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { b as useAuth, c as useCompanyContext, u as useApi, g as getApiErrorMessage } from '../virtual/entry.mjs';
import { u as useWorkspaceRole } from './useWorkspaceRole-9Qub-U-R.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { p as productUnitLabels } from './domain-D9v7k8Bd.mjs';
import { f as formatMoney, a as formatDate } from './format-Cl37YJzi.mjs';
import { e as exportExcelFile } from './export-excel-b30wdUAz.mjs';
import { defineComponent, computed, ref, unref, withCtx, createVNode, createTextVNode, openBlock, createBlock, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderStyle } from 'vue/server-renderer';
import { Download, Plus, RefreshCw, WalletCards, ShoppingCart, Printer } from 'lucide-vue-next';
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

// app/pages/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Tableau de bord | PrintFlow" });
		const auth = useAuth();
		const companyContext = useCompanyContext();
		const api = useApi();
		const { role: workspaceRole } = useWorkspaceRole();
		const isCompanyWorkspace = computed(() => auth.user.value?.requiresCompanyContext === true && companyContext.current.value !== null);
		const isAdmin = computed(() => [
			"OWNER",
			"COMPANY_ADMIN",
			"ADMIN"
		].includes(workspaceRole.value ?? ""));
		const canViewTeam = computed(() => isCompanyWorkspace.value ? [
			"OWNER",
			"COMPANY_ADMIN",
			"MANAGER"
		].includes(workspaceRole.value ?? "") : workspaceRole.value === "ADMIN");
		const statistics = ref(null);
		const summary = ref(null);
		const employees = ref([]);
		const stockProducts = ref([]);
		const loading = ref(false);
		const loadingStock = ref(true);
		const exporting = ref(false);
		const errorMessage = ref("");
		const stockError = ref("");
		const now = /* @__PURE__ */ new Date();
		const from = ref(new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString("sv-SE"));
		const to = ref(now.toLocaleDateString("sv-SE"));
		const employeeId = ref("");
		const operationType = ref("");
		const operationOptions = [
			{
				value: "",
				label: "Toutes"
			},
			{
				value: "SALE",
				label: "Ventes"
			},
			{
				value: "PRINTING",
				label: "Prestations"
			}
		];
		const employeeOptions = computed(() => [{
			value: "",
			label: "Tous les employés"
		}, ...employees.value.map((employee) => ({
			value: employee.id,
			label: `${employee.firstName} ${employee.lastName}`,
			secondary: employee.email
		}))]);
		const totalRevenue = computed(() => Number(statistics.value?.sales.revenue ?? 0) + Number(statistics.value?.printing.revenue ?? 0));
		const dailyBars = computed(() => {
			const visible = (statistics.value?.revenueByDay ?? []).slice(-14);
			const maxAmount = Math.max(0, ...visible.map((row) => isAdmin.value ? Number(row.amount ?? 0) : row.salesCount));
			return visible.map((row) => {
				const value = isAdmin.value ? Number(row.amount ?? 0) : row.salesCount;
				return {
					...row,
					label: row.date.slice(-2),
					height: maxAmount > 0 ? Math.max(4, value / maxAmount * 100) : 0
				};
			});
		});
		const stockCounts = computed(() => ({
			out: stockProducts.value.filter((product) => product.stockQuantity <= 0).length,
			low: stockProducts.value.filter((product) => product.stockQuantity > 0 && product.stockQuantity <= product.minimumStock).length,
			available: stockProducts.value.filter((product) => product.stockQuantity > product.minimumStock).length
		}));
		const stockAlerts = computed(() => stockProducts.value.filter((product) => product.stockQuantity <= product.minimumStock).sort((left, right) => left.stockQuantity - right.stockQuantity || left.name.localeCompare(right.name)).slice(0, 5));
		function dashboardStockLabel(product) {
			if (product.stockQuantity <= 0) return "Rupture";
			return product.stockQuantity <= product.minimumStock ? "Stock bas" : "Disponible";
		}
		function dashboardStockClass(product) {
			if (product.stockQuantity <= 0) return "critical";
			return product.stockQuantity <= product.minimumStock ? "progress" : "paid";
		}
		function initials(name) {
			return name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
		}
		function operationStatusLabel(status) {
			return {
				PAID: "Payée",
				PENDING: "À payer",
				PENDING_PRINT: "En attente",
				IN_PROGRESS: "En cours",
				COMPLETED: "Terminée",
				DELIVERED: "Livrée",
				CANCELLED: "Annulée",
				REFUNDED: "Remboursée"
			}[status] ?? status;
		}
		function operationStatusClass(status) {
			if (status === "PAID" || status === "COMPLETED" || status === "DELIVERED") return "paid";
			if (status === "CANCELLED" || status === "REFUNDED") return "neutral";
			return "progress";
		}
		async function exportDashboard() {
			if (!from.value || !to.value || from.value > to.value) {
				errorMessage.value = "La date de début doit être antérieure ou égale à la date de fin.";
				return;
			}
			exporting.value = true;
			errorMessage.value = "";
			try {
				const requests = [
					api.request("/sales"),
					api.request("/printing-jobs"),
					api.request("/products")
				];
				if (isAdmin.value || workspaceRole.value === "MANAGER") requests.push(api.request("/products/stock-movements"), api.request("/purchase-orders"), api.request("/cash/sessions"), api.request("/cash/movements"));
				const [sales, jobs, products, ...managementData] = await Promise.all(requests);
				const matchesDate = (date) => {
					const day = date.slice(0, 10);
					return day >= from.value && day <= to.value;
				};
				const matchesEmployee = (id) => !employeeId.value || !canViewTeam.value || id === employeeId.value;
				const filteredSales = operationType.value === "PRINTING" ? [] : sales.filter((sale) => matchesDate(sale.createdAt) && matchesEmployee(sale.employeeId));
				const filteredJobs = operationType.value === "SALE" ? [] : jobs.filter((job) => matchesDate(job.createdAt) && matchesEmployee(job.employeeId));
				const rows = [...filteredSales.map((sale) => ({
					Date: sale.createdAt,
					Référence: sale.reference,
					Type: "Vente",
					Employé: sale.employee ? `${sale.employee.firstName} ${sale.employee.lastName}` : "",
					Statut: sale.status,
					Paiement: sale.paymentMethod,
					Détails: sale.items.map((item) => `${item.quantity} × ${item.productName}`).join(", "),
					...isAdmin.value ? { Montant: Number(sale.total) } : {}
				})), ...filteredJobs.map((job) => ({
					Date: job.createdAt,
					Référence: job.reference,
					Type: "Prestation",
					Employé: job.employee ? `${job.employee.firstName} ${job.employee.lastName}` : "",
					Statut: job.status,
					Paiement: job.paymentMethod,
					Détails: `${job.title} · ${job.pageCount} page(s) × ${job.copies} copie(s)`,
					...isAdmin.value ? { Montant: Number(job.price) } : {}
				}))].sort((left, right) => String(right.Date).localeCompare(String(left.Date)));
				const sheets = [
					{
						name: "Tableau de bord",
						columns: [{
							header: "Indicateur",
							key: "Indicateur",
							width: 32
						}, {
							header: "Valeur",
							key: "Valeur",
							width: 24
						}],
						rows: [
							{
								Indicateur: "Période",
								Valeur: `${from.value} - ${to.value}`
							},
							{
								Indicateur: "Employé",
								Valeur: employeeId.value ? employees.value.find((employee) => employee.id === employeeId.value)?.firstName + " " + employees.value.find((employee) => employee.id === employeeId.value)?.lastName : "Tous"
							},
							{
								Indicateur: "Type d’opération",
								Valeur: operationType.value || "Tous"
							},
							{
								Indicateur: "Ventes",
								Valeur: statistics.value?.sales.count ?? 0
							},
							{
								Indicateur: "Prestations terminées",
								Valeur: statistics.value?.printing.count ?? 0
							},
							...isAdmin.value ? [{
								Indicateur: "Chiffre d’affaires total",
								Valeur: totalRevenue.value
							}] : []
						]
					},
					{
						name: "Opérations",
						columns: [
							{
								header: "Date",
								key: "Date",
								width: 22
							},
							{
								header: "Référence",
								key: "Référence",
								width: 18
							},
							{
								header: "Type",
								key: "Type",
								width: 16
							},
							{
								header: "Employé",
								key: "Employé",
								width: 24
							},
							{
								header: "Statut",
								key: "Statut",
								width: 18
							},
							{
								header: "Paiement",
								key: "Paiement",
								width: 18
							},
							{
								header: "Détails",
								key: "Détails",
								width: 48
							},
							...isAdmin.value ? [{
								header: "Montant",
								key: "Montant",
								width: 18
							}] : []
						],
						rows
					},
					{
						name: "Produits",
						columns: [
							{
								header: "Référence",
								key: "Référence"
							},
							{
								header: "Produit",
								key: "Produit",
								width: 30
							},
							{
								header: "Catégorie",
								key: "Catégorie"
							},
							{
								header: "Prix de vente",
								key: "Prix de vente"
							},
							{
								header: "Stock",
								key: "Stock"
							},
							{
								header: "Seuil d’alerte",
								key: "Seuil d’alerte"
							}
						],
						rows: products.map((product) => ({
							Référence: product.sku,
							Produit: product.name,
							Catégorie: product.category ?? "",
							"Prix de vente": Number(product.unitPrice),
							Stock: product.stockQuantity,
							"Seuil d’alerte": product.minimumStock
						}))
					}
				];
				if (managementData.length) {
					const [stockMovements, purchaseOrders, cashSessions, cashMovements] = managementData;
					sheets.push({
						name: "Mouvements de stock",
						columns: [
							{
								header: "Date",
								key: "Date",
								width: 22
							},
							{
								header: "Produit",
								key: "Produit",
								width: 28
							},
							{
								header: "Type",
								key: "Type"
							},
							{
								header: "Variation",
								key: "Variation"
							},
							{
								header: "Stock après",
								key: "Stock après"
							},
							{
								header: "Employé",
								key: "Employé",
								width: 24
							},
							{
								header: "Motif",
								key: "Motif",
								width: 32
							}
						],
						rows: stockMovements.filter((movement) => matchesDate(movement.createdAt) && matchesEmployee(movement.createdById)).map((movement) => ({
							Date: movement.createdAt,
							Produit: movement.product.name,
							Type: movement.type,
							Variation: movement.quantityChange,
							"Stock après": movement.stockAfter,
							Employé: movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "",
							Motif: movement.reference ?? movement.reason ?? ""
						}))
					}, {
						name: "Approvisionnements",
						columns: [
							{
								header: "Date",
								key: "Date",
								width: 22
							},
							{
								header: "Référence",
								key: "Référence",
								width: 20
							},
							{
								header: "Fournisseur",
								key: "Fournisseur",
								width: 28
							},
							{
								header: "Statut",
								key: "Statut"
							},
							{
								header: "Articles",
								key: "Articles",
								width: 42
							},
							{
								header: "Montant",
								key: "Montant"
							}
						],
						rows: purchaseOrders.filter((order) => matchesDate(order.createdAt) && matchesEmployee(order.createdById)).map((order) => ({
							Date: order.createdAt,
							Référence: order.reference,
							Fournisseur: order.supplier.name,
							Statut: order.status,
							Articles: order.items.map((item) => `${item.quantity} × ${item.productName}`).join(", "),
							Montant: Number(order.total)
						}))
					}, {
						name: "Sessions de caisse",
						columns: [
							{
								header: "Ouverture",
								key: "Ouverture",
								width: 22
							},
							{
								header: "Employé",
								key: "Employé",
								width: 24
							},
							{
								header: "Fonds initial",
								key: "Fonds initial"
							},
							{
								header: "Clôture",
								key: "Clôture",
								width: 22
							},
							{
								header: "Solde théorique",
								key: "Solde théorique"
							},
							{
								header: "Solde compté",
								key: "Solde compté"
							},
							{
								header: "Écart",
								key: "Écart"
							}
						],
						rows: cashSessions.filter((session) => matchesDate(session.openedAt) && matchesEmployee(session.openedById)).map((session) => ({
							Ouverture: session.openedAt,
							Employé: session.openedBy ? `${session.openedBy.firstName} ${session.openedBy.lastName}` : "",
							"Fonds initial": Number(session.openingBalance),
							Clôture: session.closedAt ?? "",
							"Solde théorique": session.expectedBalance === null ? "" : Number(session.expectedBalance),
							"Solde compté": session.countedBalance === null ? "" : Number(session.countedBalance),
							Écart: session.difference === null ? "" : Number(session.difference)
						}))
					}, {
						name: "Mouvements de caisse",
						columns: [
							{
								header: "Date",
								key: "Date",
								width: 22
							},
							{
								header: "Type",
								key: "Type"
							},
							{
								header: "Sens",
								key: "Sens"
							},
							{
								header: "Référence / motif",
								key: "Référence / motif",
								width: 32
							},
							{
								header: "Employé",
								key: "Employé",
								width: 24
							},
							{
								header: "Montant",
								key: "Montant"
							}
						],
						rows: cashMovements.filter((movement) => matchesDate(movement.createdAt) && matchesEmployee(movement.createdById)).map((movement) => ({
							Date: movement.createdAt,
							Type: movement.type,
							Sens: movement.direction === "IN" ? "Entrée" : "Sortie",
							"Référence / motif": movement.reference ?? movement.reason ?? "",
							Employé: movement.createdBy ? `${movement.createdBy.firstName} ${movement.createdBy.lastName}` : "",
							Montant: Number(movement.amount)
						}))
					});
				}
				await exportExcelFile(`printflow-tableau-de-bord-${from.value}-${to.value}`, sheets);
			} catch (error) {
				errorMessage.value = getApiErrorMessage(error);
			} finally {
				exporting.value = false;
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PageHeading = PageHeading_default;
			const _component_NuxtLink = NuxtLink;
			const _component_InlineNotice = InlineNotice_default;
			const _component_SearchSelect = SearchSelect_default;
			_push(`<div${ssrRenderAttrs(_attrs)}>`);
			_push(ssrRenderComponent(_component_PageHeading, {
				title: "Tableau de bord",
				subtitle: isCompanyWorkspace.value ? `Activité de ${unref(companyContext).current.value?.company.name ?? "votre entreprise"}` : "Suivez les performances et l’activité de l’entreprise."
			}, {
				actions: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (!isCompanyWorkspace.value) {
							_push(`<button class="secondary-button"${ssrIncludeBooleanAttr(exporting.value) ? " disabled" : ""}${_scopeId}>`);
							_push(ssrRenderComponent(unref(Download), { size: 16 }, null, _parent, _scopeId));
							_push(` ${ssrInterpolate(exporting.value ? "Préparation…" : "Exporter le tableau de bord")}</button>`);
						} else _push(`<!---->`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							class: "primary-button link-button",
							to: "/ventes"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									_push(ssrRenderComponent(unref(Plus), { size: 17 }, null, _parent, _scopeId));
									_push(` Nouvelle vente`);
								} else return [createVNode(unref(Plus), { size: 17 }), createTextVNode(" Nouvelle vente")];
							}),
							_: 1
						}, _parent, _scopeId));
					} else return [!isCompanyWorkspace.value ? (openBlock(), createBlock("button", {
						key: 0,
						class: "secondary-button",
						disabled: exporting.value,
						onClick: exportDashboard
					}, [createVNode(unref(Download), { size: 16 }), createTextVNode(" " + toDisplayString(exporting.value ? "Préparation…" : "Exporter le tableau de bord"), 1)], 8, ["disabled"])) : createCommentVNode("", true), createVNode(_component_NuxtLink, {
						class: "primary-button link-button",
						to: "/ventes"
					}, {
						default: withCtx(() => [createVNode(unref(Plus), { size: 17 }), createTextVNode(" Nouvelle vente")]),
						_: 1
					})];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_InlineNotice, {
				message: errorMessage.value,
				kind: "error"
			}, null, _parent));
			_push(`<section class="panel statistics-filter"><div class="period-presets"><button class="filter-button">Jour</button><button class="filter-button">Semaine</button><button class="filter-button">Mois</button></div><label>Du<input${ssrRenderAttr("value", from.value)} type="date"></label><label>Au<input${ssrRenderAttr("value", to.value)} type="date"></label>`);
			if (canViewTeam.value) {
				_push(`<label>Employé `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: employeeId.value,
					"onUpdate:modelValue": ($event) => employeeId.value = $event,
					options: employeeOptions.value,
					"aria-label": "Filtrer par employé",
					placeholder: "Tous les employés",
					"search-placeholder": "Rechercher un employé…",
					"empty-message": "Aucun employé trouvé."
				}, null, _parent));
				_push(`</label>`);
			} else _push(`<!---->`);
			if (!isCompanyWorkspace.value) {
				_push(`<label>Type d’opération `);
				_push(ssrRenderComponent(_component_SearchSelect, {
					modelValue: operationType.value,
					"onUpdate:modelValue": ($event) => operationType.value = $event,
					options: operationOptions,
					"aria-label": "Filtrer par type d’opération",
					placeholder: "Toutes",
					searchable: false
				}, null, _parent));
				_push(`</label>`);
			} else _push(`<!---->`);
			_push(`<button class="primary-button"${ssrIncludeBooleanAttr(loading.value) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(RefreshCw), { size: 16 }, null, _parent));
			_push(` ${ssrInterpolate(loading.value ? "Chargement…" : "Appliquer")}</button></section>`);
			if (loading.value && !statistics.value) _push(`<div class="panel data-message dashboard-loading"> Chargement des données du tableau de bord… </div>`);
			else if (statistics.value && summary.value) {
				_push(`<!--[--><section class="${ssrRenderClass([{ "employee-dashboard-metrics": !isAdmin.value }, "metrics-grid"])}">`);
				if (isAdmin.value) {
					_push(`<article class="metric-card"><div class="metric-top"><div class="metric-icon blue">`);
					_push(ssrRenderComponent(unref(WalletCards), { size: 20 }, null, _parent));
					_push(`</div></div><p>Chiffre d’affaires total</p><strong>${ssrInterpolate(unref(formatMoney)(totalRevenue.value))}</strong><span class="metric-note">Ventes payées et prestations terminées sur la période</span></article>`);
				} else _push(`<!---->`);
				_push(`<article class="metric-card"><div class="metric-top"><div class="metric-icon violet">`);
				_push(ssrRenderComponent(unref(ShoppingCart), { size: 20 }, null, _parent));
				_push(`</div></div><p>Ventes payées</p><strong>${ssrInterpolate(statistics.value.sales.count)}</strong><span class="metric-note">${ssrInterpolate(isAdmin.value ? unref(formatMoney)(statistics.value.sales.revenue ?? 0) : "Sur la période sélectionnée")}</span></article><article class="metric-card"><div class="metric-top"><div class="metric-icon orange">`);
				_push(ssrRenderComponent(unref(Printer), { size: 20 }, null, _parent));
				_push(`</div></div><p>Prestations terminées</p><strong>${ssrInterpolate(statistics.value.printing.count)}</strong><span class="metric-note">${ssrInterpolate(isAdmin.value ? unref(formatMoney)(statistics.value.printing.revenue ?? 0) : "Sur la période sélectionnée")}</span></article><article class="metric-card"><div class="metric-top"><div class="metric-icon green">`);
				_push(ssrRenderComponent(unref(Printer), { size: 20 }, null, _parent));
				_push(`</div></div><p>Prestations en cours</p><strong>${ssrInterpolate(statistics.value.printing.openCount)}</strong><span class="metric-note">Créées sur la période sélectionnée</span></article></section><section class="panel stock-overview-panel" data-tour-scope="dashboard-stock-panel"><div class="panel-heading"><div><h2 data-tour="dashboard-stock-overview">État du stock</h2><p>Ruptures et alertes à surveiller</p></div><div class="panel-actions"><button class="filter-button"${ssrIncludeBooleanAttr(loadingStock.value) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(` ${ssrInterpolate(loadingStock.value ? "Actualisation…" : "Actualiser")}</button>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					class: "text-button",
					"data-tour": "dashboard-stock-alerts-link",
					to: "/produits?view=operations&stock=alerts"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Voir les alertes`);
						else return [createTextVNode("Voir les alertes")];
					}),
					_: 1
				}, _parent));
				_push(`</div></div>`);
				if (loadingStock.value) _push(`<div class="data-message">Chargement de l’état du stock…</div>`);
				else if (stockError.value) _push(`<div class="stock-overview-error" role="status">${ssrInterpolate(stockError.value)}</div>`);
				else {
					_push(`<!--[--><div class="stock-summary-grid">`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						class: "stock-summary-card critical",
						to: "/produits?view=operations&stock=out"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span${_scopeId}>En rupture</span><strong${_scopeId}>${ssrInterpolate(stockCounts.value.out)}</strong>`);
							else return [createVNode("span", null, "En rupture"), createVNode("strong", null, toDisplayString(stockCounts.value.out), 1)];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderComponent(_component_NuxtLink, {
						class: "stock-summary-card warning",
						to: "/produits?view=operations&stock=alerts"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span${_scopeId}>À réapprovisionner</span><strong${_scopeId}>${ssrInterpolate(stockCounts.value.low + stockCounts.value.out)}</strong>`);
							else return [createVNode("span", null, "À réapprovisionner"), createVNode("strong", null, toDisplayString(stockCounts.value.low + stockCounts.value.out), 1)];
						}),
						_: 1
					}, _parent));
					_push(ssrRenderComponent(_component_NuxtLink, {
						class: "stock-summary-card healthy",
						to: "/produits?view=operations&stock=available"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span${_scopeId}>Disponibles</span><strong${_scopeId}>${ssrInterpolate(stockCounts.value.available)}</strong>`);
							else return [createVNode("span", null, "Disponibles"), createVNode("strong", null, toDisplayString(stockCounts.value.available), 1)];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
					if (stockAlerts.value.length) {
						_push(`<div class="table-wrap"><table><thead><tr><th>Produit</th><th>Stock actuel</th><th>Seuil minimum</th><th>État</th></tr></thead><tbody><!--[-->`);
						ssrRenderList$2(stockAlerts.value, (product) => {
							_push(`<tr><td><strong>${ssrInterpolate(product.name)}</strong><span>${ssrInterpolate(product.sku)}</span></td><td>${ssrInterpolate(product.stockQuantity)} ${ssrInterpolate(unref(productUnitLabels)[product.unitCode])}</td><td>${ssrInterpolate(product.minimumStock)} ${ssrInterpolate(unref(productUnitLabels)[product.unitCode])}</td><td><span class="${ssrRenderClass([dashboardStockClass(product), "badge"])}">${ssrInterpolate(dashboardStockLabel(product))}</span></td></tr>`);
						});
						_push(`<!--]--></tbody></table></div>`);
					} else _push(`<div class="stock-overview-empty"><strong>Aucune alerte de stock</strong><span>${ssrInterpolate(stockProducts.value.length ? "Tous les produits sont au-dessus de leur seuil minimum." : "Aucun produit actif n’est enregistré.")}</span></div>`);
					_push(`<!--]-->`);
				}
				_push(`</section><section class="dashboard-grid"><article class="panel chart-panel statistics-chart"><div class="panel-heading"><div><h2>${ssrInterpolate(isAdmin.value ? "Chiffre d’affaires par jour" : "Ventes payées par jour")}</h2><p>${ssrInterpolate(unref(formatDate)(statistics.value.from))} – ${ssrInterpolate(unref(formatDate)(statistics.value.to))}</p></div></div>`);
				if (dailyBars.value.length) {
					_push(`<div class="bar-chart" aria-label="Activité des ventes payées par jour"><!--[-->`);
					ssrRenderList$2(dailyBars.value, (bar) => {
						_push(`<div class="bar-column"><div class="bar-track"><div class="bar-fill" style="${ssrRenderStyle({ height: `${bar.height}%` })}"${ssrRenderAttr("title", `${bar.date} : ${isAdmin.value ? unref(formatMoney)(bar.amount ?? 0) : `${bar.salesCount} vente(s)`}`)}></div></div><span>${ssrInterpolate(bar.label)}</span></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<div class="empty-chart">Aucune vente payée dans la période sélectionnée.</div>`);
				_push(`</article><article class="panel performance-panel statistics-performance"><div class="panel-heading"><div><h2>Activité par employé</h2><p>${ssrInterpolate(statistics.value.employees.length)} membre(s) actif(s) sur la période</p></div></div>`);
				if (statistics.value.employees.length) {
					_push(`<div class="employee-list"><!--[-->`);
					ssrRenderList$2(statistics.value.employees, (employee) => {
						_push(`<div class="employee-row"><div class="employee-info"><div class="employee-avatar blue">${ssrInterpolate(initials(employee.name))}</div><div><strong>${ssrInterpolate(employee.name)}</strong><span>${ssrInterpolate(employee.salesCount)} vente(s)`);
						if (!isCompanyWorkspace.value) _push(`<!--[--> · ${ssrInterpolate(employee.printingJobs)} prestation(s)<!--]-->`);
						else _push(`<!---->`);
						_push(`</span></div></div>`);
						if (isAdmin.value) _push(`<strong>${ssrInterpolate(unref(formatMoney)(employee.salesRevenue ?? 0))}</strong>`);
						else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<div class="empty-chart">Aucune activité enregistrée pour la période choisie.</div>`);
				_push(`</article></section><section class="bottom-grid"><article class="panel recent-panel"><div class="panel-heading"><div><h2>Activités récentes</h2><p>${ssrInterpolate(isCompanyWorkspace.value ? "Dernières ventes et prestations enregistrées dans cette entreprise" : "Dernières ventes et prestations enregistrées")}</p></div>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					class: "text-button",
					to: "/ventes"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Voir les ventes`);
						else return [createTextVNode("Voir les ventes")];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
				if (summary.value.recentOperations.length) {
					_push(`<div class="table-wrap"><table><thead><tr><th>Référence</th><th>Type</th><th>Employé</th>`);
					if (isAdmin.value) _push(`<th>Montant</th>`);
					else _push(`<!---->`);
					_push(`<th>Statut</th></tr></thead><tbody><!--[-->`);
					ssrRenderList$2(summary.value.recentOperations, (operation) => {
						_push(`<tr><td><strong>${ssrInterpolate(operation.reference)}</strong><span>${ssrInterpolate(unref(formatDate)(operation.timestamp, {
							dateStyle: "short",
							timeStyle: "short"
						}))}</span></td><td><span class="${ssrRenderClass([operation.type === "Prestation" ? "orange" : "blue", "type-icon"])}">`);
						if (operation.type === "Prestation") _push(ssrRenderComponent(unref(Printer), { size: 16 }, null, _parent));
						else _push(ssrRenderComponent(unref(ShoppingCart), { size: 16 }, null, _parent));
						_push(`</span>${ssrInterpolate(operation.type)}</td><td>${ssrInterpolate(operation.employee)}</td>`);
						if (isAdmin.value) _push(`<td><strong>${ssrInterpolate(unref(formatMoney)(operation.amount ?? 0))}</strong></td>`);
						else _push(`<!---->`);
						_push(`<td><span class="${ssrRenderClass([operationStatusClass(operation.status), "badge"])}">${ssrInterpolate(operationStatusLabel(operation.status))}</span></td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				} else _push(`<div class="empty-chart">Aucune activité enregistrée pour le moment.</div>`);
				_push(`</article></section><!--]-->`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/pages/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var pages_default = index_vue_vue_type_script_setup_true_lang_default;

export { pages_default as default };
//# sourceMappingURL=pages-DcGN5-dF.mjs.map
