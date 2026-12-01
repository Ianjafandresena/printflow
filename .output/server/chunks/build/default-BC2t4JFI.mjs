import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { q as appDiagnostics, b as useAuth, c as useCompanyContext, u as useApi, a as useRoute, g as getApiErrorMessage, d as useNuxtApp, v as useRequestEvent } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { u as useGuidedTour } from './useGuidedTour-BTqPKqWG.mjs';
import { u as useStoreBranding } from './useStoreBranding-CU7xE_7K.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { defineComponent, ref, computed, watch, mergeProps, unref, withCtx, createTextVNode, createVNode, openBlock, createBlock, customRef, nextTick, useSSRContext, resolveDynamicComponent, toDisplayString } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrRenderAttr, ssrRenderComponent, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderSlot, ssrRenderTeleport, ssrRenderStyle, ssrRenderVNode } from 'vue/server-renderer';
import { ChartNoAxesCombined, ShoppingCart, History, Package, Boxes, Truck, ClipboardList, FileText, Banknote, Printer, Users, Settings, BookOpen, Tags, PackageCheck, ClipboardCheck, TriangleAlert, Building2, ScrollText, ChevronDown, PanelLeftOpen, PanelLeftClose, LogOut, Menu, Search, Bell, RefreshCw, ArrowRight, Sun, Moon, X, ChevronRight } from 'lucide-vue-next';
import { U as klona, V as getRequestHeader, W as isEqual, X as splitCookiesString, Y as getResponseHeader, Z as setCookie, _ as getCookie, a0 as deleteCookie } from '../_/nitro.mjs';
import 'nostics';
import 'nostics/formatters/ansi';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'vue-router';
import 'unhead/utils';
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

// node_modules/nuxt/dist/app/compat/interval.js
var setInterval = (() => {
	appDiagnostics.NUXT_E1004();
});

const COOKIE_MAX_AGE_LIMIT = 3456e4;
function endIndex(str, min, len) {
	const index = str.indexOf(";", min);
	return index === -1 ? len : index;
}
function eqIndex(str, min, max) {
	const index = str.indexOf("=", min);
	return index < max ? index : -1;
}
function valueSlice(str, min, max) {
	if (min === max) return "";
	let start = min;
	let end = max;
	do {
		const code = str.charCodeAt(start);
		if (code !== 32 && code !== 9) break;
	} while (++start < end);
	while (end > start) {
		const code = str.charCodeAt(end - 1);
		if (code !== 32 && code !== 9) break;
		end--;
	}
	return str.slice(start, end);
}
const NullObject = /* @__PURE__ */ (() => {
	const C = function() {};
	C.prototype = Object.create(null);
	return C;
})();
function parse(str, options) {
	const obj = new NullObject();
	const len = str.length;
	if (len < 2) return obj;
	const dec = options?.decode || decode;
	const allowMultiple = options?.allowMultiple || false;
	let index = 0;
	do {
		const eqIdx = eqIndex(str, index, len);
		if (eqIdx === -1) break;
		const endIdx = endIndex(str, index, len);
		if (eqIdx > endIdx) {
			index = str.lastIndexOf(";", eqIdx - 1) + 1;
			continue;
		}
		const key = valueSlice(str, index, eqIdx);
		if (options?.filter && !options.filter(key)) {
			index = endIdx + 1;
			continue;
		}
		const val = dec(valueSlice(str, eqIdx + 1, endIdx));
		if (allowMultiple) {
			const existing = obj[key];
			if (existing === void 0) obj[key] = val;
			else if (Array.isArray(existing)) existing.push(val);
			else obj[key] = [existing, val];
		} else if (obj[key] === void 0) obj[key] = val;
		index = endIdx + 1;
	} while (index < len);
	return obj;
}
function decode(str) {
	if (!str.includes("%")) return str;
	try {
		return decodeURIComponent(str);
	} catch {
		return str;
	}
}
const maxAgeRegExp = /^-?\d+$/;
const _nullProto = /* @__PURE__ */ Object.getPrototypeOf({});
function parseSetCookie(str, options) {
	const len = str.length;
	let _endIdx = len;
	let eqIdx = -1;
	for (let i = 0; i < len; i++) {
		const c = str.charCodeAt(i);
		if (c === 59) {
			_endIdx = i;
			break;
		}
		if (c === 61 && eqIdx === -1) eqIdx = i;
	}
	if (eqIdx >= _endIdx) eqIdx = -1;
	const name = eqIdx === -1 ? "" : _trim(str, 0, eqIdx);
	if (name && name in _nullProto) return void 0;
	let value = eqIdx === -1 ? _trim(str, 0, _endIdx) : _trim(str, eqIdx + 1, _endIdx);
	if (!name && !value) return void 0;
	if (name.length + value.length > 4096) return void 0;
	if (options?.decode !== false) value = _decode(value, options?.decode);
	const setCookie = {
		name,
		value
	};
	let index = _endIdx + 1;
	while (index < len) {
		let endIdx = len;
		let attrEqIdx = -1;
		for (let i = index; i < len; i++) {
			const c = str.charCodeAt(i);
			if (c === 59) {
				endIdx = i;
				break;
			}
			if (c === 61 && attrEqIdx === -1) attrEqIdx = i;
		}
		if (attrEqIdx >= endIdx) attrEqIdx = -1;
		const attr = attrEqIdx === -1 ? _trim(str, index, endIdx) : _trim(str, index, attrEqIdx);
		const val = attrEqIdx === -1 ? void 0 : _trim(str, attrEqIdx + 1, endIdx);
		if (val === void 0 || val.length <= 1024) switch (attr.toLowerCase()) {
			case "httponly":
				setCookie.httpOnly = true;
				break;
			case "secure":
				setCookie.secure = true;
				break;
			case "partitioned":
				setCookie.partitioned = true;
				break;
			case "domain":
				if (val) setCookie.domain = (val.charCodeAt(0) === 46 ? val.slice(1) : val).toLowerCase();
				break;
			case "path":
				setCookie.path = val;
				break;
			case "max-age":
				if (val && maxAgeRegExp.test(val)) setCookie.maxAge = Math.min(Number(val), COOKIE_MAX_AGE_LIMIT);
				break;
			case "expires": {
				if (!val) break;
				const date = new Date(val);
				if (Number.isFinite(date.valueOf())) {
					const maxDate = new Date(Date.now() + COOKIE_MAX_AGE_LIMIT * 1e3);
					setCookie.expires = date > maxDate ? maxDate : date;
				}
				break;
			}
			case "priority": {
				if (!val) break;
				const priority = val.toLowerCase();
				if (priority === "low" || priority === "medium" || priority === "high") setCookie.priority = priority;
				break;
			}
			case "samesite": {
				if (!val) break;
				const sameSite = val.toLowerCase();
				if (sameSite === "lax" || sameSite === "strict" || sameSite === "none") setCookie.sameSite = sameSite;
				else setCookie.sameSite = "lax";
				break;
			}
			default: {
				const attrLower = attr.toLowerCase();
				if (attrLower && !(attrLower in _nullProto)) setCookie[attrLower] = val;
			}
		}
		index = endIdx + 1;
	}
	return setCookie;
}
function _trim(str, start, end) {
	if (start === end) return "";
	let s = start;
	let e = end;
	while (s < e && (str.charCodeAt(s) === 32 || str.charCodeAt(s) === 9)) s++;
	while (e > s && (str.charCodeAt(e - 1) === 32 || str.charCodeAt(e - 1) === 9)) e--;
	return str.slice(s, e);
}
function _decode(value, decode) {
	if (!decode && !value.includes("%")) return value;
	try {
		return (decode || decodeURIComponent)(value);
	} catch {
		return value;
	}
}

// app/components/GuidedTourOverlay.vue?vue&type=script&setup=true&lang.ts
var GuidedTourOverlay_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "GuidedTourOverlay",
	__ssrInlineRender: true,
	setup(__props) {
		const route = useRoute();
		const { state, tour, currentStep, nextStep, completeCurrentStep } = useGuidedTour();
		const backdropPanes = ref([]);
		const targetStatus = ref("waiting");
		const progress = computed(() => tour.value ? Math.round((state.value.stepIndex + 1) / tour.value.steps.length * 100) : 0);
		const canContinue = computed(() => currentStep.value?.interaction === "inspect" || state.value.completed || targetStatus.value === "missing");
		const cardStyle = computed(() => {
			const bounds = focusBounds.value;
			if (!bounds) return {
				top: "50%",
				left: "50%",
				transform: "translate(-50%, -50%)"
			};
			const margin = 16;
			const gap = 20;
			const cardWidth = Math.min(420, (void 0).innerWidth - 32);
			const maxLeft = (void 0).innerWidth - cardWidth - margin;
			const fitsRight = (void 0).innerWidth - bounds.right >= cardWidth + gap + margin;
			const fitsLeft = bounds.left >= cardWidth + gap + margin;
			const horizontalPosition = fitsRight ? { left: `${Math.min(bounds.right + gap, maxLeft)}px` } : fitsLeft ? { left: `${Math.max(margin, bounds.left - cardWidth - gap)}px` } : bounds.left + bounds.width / 2 < (void 0).innerWidth / 2 ? { right: `${margin}px` } : { left: `${margin}px` };
			const maxTop = Math.max(margin, (void 0).innerHeight - 320);
			return {
				...horizontalPosition,
				top: `${bounds.top > (void 0).innerHeight / 2 ? margin : Math.min(Math.max(margin, bounds.top), maxTop)}px`
			};
		});
		const focusBounds = ref(null);
		let retryTimer;
		let positionTimer;
		let activeScope = null;
		let activeTarget = null;
		let initialSignature = "";
		let initialSelectionSignature = "";
		const isolatedElements = /* @__PURE__ */ new Map();
		function selectorFor(attribute, value) {
			return `[${attribute}="${CSS.escape(value)}"]`;
		}
		function signatureFor(element) {
			const controls = Array.from(element.querySelectorAll("input, textarea, select")).map((control) => {
				if (control instanceof HTMLInputElement) {
					if (["checkbox", "radio"].includes(control.type)) return `${control.type}:${control.checked}`;
					return `${control.type}:${control.value}`;
				}
				return `${control instanceof HTMLSelectElement ? "select" : "textarea"}:${control.value}`;
			});
			const selectLabels = Array.from(element.querySelectorAll(".search-select-trigger")).map((trigger) => trigger.textContent?.trim() ?? "");
			const images = Array.from(element.querySelectorAll("img")).map((image) => image.getAttribute("src") ?? "");
			return JSON.stringify([
				controls,
				selectLabels,
				images
			]);
		}
		function selectionSignatureFor(element) {
			const radios = Array.from(element.querySelectorAll("input[type=\"radio\"]")).map((radio) => radio.checked);
			const selects = Array.from(element.querySelectorAll("select")).map((select) => select.value);
			const customSelects = Array.from(element.querySelectorAll(".search-select-trigger")).map((trigger) => trigger.textContent?.trim() ?? "");
			return JSON.stringify([
				radios,
				selects,
				customSelects
			]);
		}
		function restoreIsolation() {
			for (const [element, wasInert] of isolatedElements) {
				element.inert = wasInert;
				element.classList.remove("guided-tour-muted");
				element.classList.remove("guided-tour-context-muted");
			}
			isolatedElements.clear();
		}
		function isolate(element, keepContext = false) {
			if (!isolatedElements.has(element)) {
				isolatedElements.set(element, element.inert);
				element.inert = true;
				element.classList.add(keepContext ? "guided-tour-context-muted" : "guided-tour-muted");
			}
		}
		function isolateSiblings(parent, keep, keepContext) {
			for (const child of Array.from(parent.children)) {
				if (!(child instanceof HTMLElement)) continue;
				if (child === keep || child.contains(keep)) {
					if (child !== keep) isolateSiblings(child, keep, keepContext);
				} else isolate(child, keepContext);
			}
		}
		function isolateFocusPath(scope, target) {
			isolateSiblings(scope, target, true);
			let branch = scope;
			while (branch.parentElement) {
				const parent = branch.parentElement;
				const tourLayer = (void 0).querySelector(".guided-tour-layer");
				for (const sibling of Array.from(parent.children)) {
					if (!(sibling instanceof HTMLElement) || sibling === branch) continue;
					if (sibling === tourLayer || tourLayer && sibling.contains(tourLayer)) continue;
					isolate(sibling);
				}
				if (parent === (void 0).body) break;
				branch = parent;
			}
		}
		function updateBackdrop(scope) {
			if (!scope) {
				focusBounds.value = null;
				backdropPanes.value = [];
				return;
			}
			const rect = scope.getBoundingClientRect();
			focusBounds.value = activeTarget?.getBoundingClientRect() ?? null;
			const top = Math.max(0, Math.min((void 0).innerHeight, rect.top));
			const bottom = Math.max(top, Math.min((void 0).innerHeight, rect.bottom));
			const left = Math.max(0, Math.min((void 0).innerWidth, rect.left));
			const right = Math.max(left, Math.min((void 0).innerWidth, rect.right));
			const width = (void 0).innerWidth;
			const height = (void 0).innerHeight;
			backdropPanes.value = [
				{
					top: "0",
					left: "0",
					width: `${width}px`,
					height: `${top}px`
				},
				{
					top: `${bottom}px`,
					left: "0",
					width: `${width}px`,
					height: `${Math.max(0, height - bottom)}px`
				},
				{
					top: `${top}px`,
					left: "0",
					width: `${left}px`,
					height: `${Math.max(0, bottom - top)}px`
				},
				{
					top: `${top}px`,
					left: `${right}px`,
					width: `${Math.max(0, width - right)}px`,
					height: `${Math.max(0, bottom - top)}px`
				}
			].filter((pane) => Number.parseFloat(pane.width) > 0 && Number.parseFloat(pane.height) > 0);
		}
		function completeIfChanged(event) {
			const step = currentStep.value;
			const target = activeTarget;
			if (!step || !target || !event.target || !(event.target instanceof Node) || !target.contains(event.target)) return;
			if (step.interaction === "click") {
				if (event.type === "click") completeCurrentStep();
				return;
			}
			if (step.interaction === "navigate") {
				if (event.type === "click") {
					completeCurrentStep();
					setTimeout(() => {
						if (state.value.active && state.value.completed) nextStep();
					}, 120);
				}
				return;
			}
			if (![
				"change",
				"select",
				"toggle"
			].includes(step.interaction)) return;
			const clickedOption = event.type === "click" && event.target instanceof Element && Boolean(event.target.closest(".search-select-option"));
			const clickedRadio = event.type === "click" && event.target instanceof HTMLInputElement && event.target.type === "radio";
			if (![
				"input",
				"change",
				"click",
				"keydown"
			].includes(event.type)) return;
			setTimeout(() => {
				if (currentStep.value !== step || !activeTarget) return;
				if (step.interaction === "select") {
					if (clickedOption || clickedRadio || selectionSignatureFor(activeTarget) !== initialSelectionSignature) completeCurrentStep();
					return;
				}
				if (signatureFor(activeTarget) !== initialSignature) completeCurrentStep();
			}, 0);
		}
		function stopListening() {
			if (!activeScope) return;
			activeScope.removeEventListener("input", completeIfChanged, true);
			activeScope.removeEventListener("change", completeIfChanged, true);
			activeScope.removeEventListener("click", completeIfChanged, true);
			activeScope.removeEventListener("keydown", completeIfChanged, true);
			activeScope = null;
		}
		function clearTarget() {
			stopListening();
			restoreIsolation();
			activeTarget?.classList.remove("guided-tour-focus-target");
			activeTarget = null;
		}
		function positionTarget(retries = 0) {
			const step = currentStep.value;
			if (!state.value.active || !step) return;
			clearTarget();
			const target = (void 0).querySelector(selectorFor("data-tour", step.target));
			const scope = (void 0).querySelector(selectorFor("data-tour-scope", step.scope)) ?? target;
			if (!target || !scope || !scope.contains(target)) {
				if (retries < 20) {
					retryTimer = setTimeout(() => positionTarget(retries + 1), 100);
					return;
				}
				targetStatus.value = "missing";
				updateBackdrop(null);
				return;
			}
			activeTarget = target;
			activeScope = scope;
			targetStatus.value = "found";
			target.classList.add("guided-tour-focus-target");
			target.scrollIntoView({
				block: "center",
				inline: "nearest",
				behavior: "smooth"
			});
			initialSignature = signatureFor(target);
			initialSelectionSignature = selectionSignatureFor(target);
			for (const eventName of [
				"input",
				"change",
				"click",
				"keydown"
			]) scope.addEventListener(eventName, completeIfChanged, true);
			isolateFocusPath(scope, target);
			const checkbox = target instanceof HTMLInputElement && target.type === "checkbox" ? target : target.querySelector("input[type=\"checkbox\"]");
			if (step.interaction === "toggle" && checkbox?.checked) completeCurrentStep();
			(target.matches("input, textarea, select, button, [tabindex]") ? target : target.querySelector("input:not([type=\"hidden\"]), textarea, select, button, [tabindex]"))?.focus({ preventScroll: true });
			positionTimer = setTimeout(() => updateBackdrop(scope), 300);
		}
		watch(() => `${state.value.active}:${state.value.id}:${state.value.stepIndex}:${route.fullPath}`, async () => {
			if (retryTimer) clearTimeout(retryTimer);
			if (positionTimer) clearTimeout(positionTimer);
			clearTarget();
			backdropPanes.value = [];
			focusBounds.value = null;
			if (!state.value.active) return;
			targetStatus.value = "waiting";
			await nextTick();
			retryTimer = setTimeout(positionTarget, 60);
		}, { immediate: true });
		watch(() => state.value.completed, async (completed) => {
			if (!completed) return;
			await nextTick();
			if (activeTarget && !activeTarget.isConnected) {
				clearTarget();
				targetStatus.value = "missing";
				updateBackdrop(null);
			}
		});
		return (_ctx, _push, _parent, _attrs) => {
			ssrRenderTeleport(_push, (_push) => {
				if (unref(state).active && unref(currentStep)) {
					_push(`<div class="guided-tour-layer"><!--[-->`);
					ssrRenderList$2(backdropPanes.value, (pane, index) => {
						_push(`<div class="guided-tour-backdrop-pane" style="${ssrRenderStyle(pane)}" aria-hidden="true"></div>`);
					});
					_push(`<!--]--><section class="guided-tour-card" style="${ssrRenderStyle(cardStyle.value)}" role="dialog" aria-modal="true" aria-labelledby="guided-tour-title" aria-live="polite"><div class="guided-tour-progress"><span>${ssrInterpolate(unref(tour)?.title)}</span><button type="button" aria-label="Fermer le guide">`);
					_push(ssrRenderComponent(unref(X), { size: 17 }, null, _parent));
					_push(`</button></div><div class="guided-tour-progress-track"><span style="${ssrRenderStyle({ width: `${progress.value}%` })}"></span></div><p class="guided-tour-step-count">Étape ${ssrInterpolate(unref(state).stepIndex + 1)} sur ${ssrInterpolate(unref(tour)?.steps.length)}</p><h2 id="guided-tour-title">${ssrInterpolate(unref(currentStep).title)}</h2><p class="guided-tour-description">${ssrInterpolate(unref(currentStep).description)}</p>`);
					if (unref(state).completed) _push(`<p class="guided-tour-status is-complete" role="status"> Action effectuée. Vous pouvez continuer. </p>`);
					else if (targetStatus.value === "missing" && unref(currentStep).optional) _push(`<p class="guided-tour-status" role="status"> Cette étape facultative ne s’applique pas aux données affichées. Vous pouvez continuer sans la réaliser. </p>`);
					else if (targetStatus.value === "missing") _push(`<p class="guided-tour-status is-missing" role="status"> La zone attendue n’est pas affichée sur cet écran. Vérifiez que les données nécessaires sont présentes, ou passez cette étape. </p>`);
					else if (unref(currentStep).interaction !== "inspect") _push(`<p class="guided-tour-status" role="status"> Interagissez avec la zone encadrée, ou passez cette étape. </p>`);
					else _push(`<!---->`);
					_push(`<div class="guided-tour-actions"><button class="secondary-button" type="button"${ssrIncludeBooleanAttr(unref(state).stepIndex === 0) ? " disabled" : ""}> Précédent </button><button class="text-button guided-tour-skip" type="button"> Passer </button><button class="primary-button" type="button"${ssrIncludeBooleanAttr(!canContinue.value) ? " disabled" : ""}>${ssrInterpolate(unref(state).stepIndex === (unref(tour)?.steps.length ?? 0) - 1 ? "Terminer" : "Continuer")} `);
					_push(ssrRenderComponent(unref(ArrowRight), { size: 15 }, null, _parent));
					_push(`</button></div></section></div>`);
				} else _push(`<!---->`);
			}, "body", false, _parent);
		};
	}
});
// app/components/GuidedTourOverlay.vue
var _sfc_setup$1 = GuidedTourOverlay_vue_vue_type_script_setup_true_lang_default.setup;
GuidedTourOverlay_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/GuidedTourOverlay.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var GuidedTourOverlay_default = Object.assign(GuidedTourOverlay_vue_vue_type_script_setup_true_lang_default, { __name: "GuidedTourOverlay" });
// node_modules/nuxt/dist/app/composables/cookie.js
function parseCookieValue(value) {
	if (value === "undefined") return;
	try {
		const parsed = JSON.parse(value);
		if (typeof parsed === "number" && String(parsed) !== value) return value;
		return parsed;
	} catch {
		return value;
	}
}
function resolveExpires(expires) {
	return typeof expires === "function" ? expires() : expires;
}
var CookieDefaults = {
	path: "/",
	watch: true,
	decode: (val) => val ? parseCookieValue(decodeURIComponent(val)) : val,
	encode: (val) => {
		if (typeof val !== "string" || val === "undefined") return encodeURIComponent(JSON.stringify(val));
		try {
			if (typeof JSON.parse(val) !== "string") return encodeURIComponent(JSON.stringify(val));
		} catch {}
		return encodeURIComponent(val);
	},
	refresh: false
};
function useCookie(name, _opts) {
	const opts = {
		...CookieDefaults,
		..._opts
	};
	opts.filter ??= (key) => key === name;
	const nuxtApp = useNuxtApp();
	const jar = readServerCookieJar(nuxtApp);
	const rawValue = opts.filter(name) ? jar[name] : void 0;
	const cookies = { [name]: rawValue === void 0 ? void 0 : opts.decode(rawValue) };
	let delay;
	if (opts.maxAge !== void 0) delay = opts.maxAge * 1e3;
	else if (opts.expires) {
		const expires = resolveExpires(opts.expires);
		if (expires) delay = expires.getTime() - Date.now();
	}
	const hasExpired = delay !== void 0 && delay <= 0;
	const cookie = cookieServerRef(name, klona(hasExpired ? void 0 : cookies[name] ?? opts.default?.()), opts, nuxtApp);
	if (!opts.readonly && rawValue === void 0) {
		const initialValue = cookie.value;
		if (initialValue !== void 0 && initialValue !== null) updateServerCookieJar(nuxtApp, name, opts.encode(initialValue));
	}
	{
		const writeFinalCookieValue = () => {
			const valueIsSame = isEqual(cookie.value, cookies[name]);
			if (opts.readonly || valueIsSame && !opts.refresh) return;
			nuxtApp._cookiesChanged ||= {};
			if (valueIsSame && opts.refresh && !nuxtApp._cookiesChanged[name]) return;
			nuxtApp._cookies ||= {};
			if (name in nuxtApp._cookies) {
				if (isEqual(cookie.value, nuxtApp._cookies[name])) return;
			}
			nuxtApp._cookies[name] = cookie.value;
			const encoded = cookie.value === null || cookie.value === void 0 ? void 0 : opts.encode(cookie.value);
			writeServerCookie(useRequestEvent(nuxtApp), name, encoded, opts);
		};
		const unhook = nuxtApp.hooks.hookOnce("app:rendered", writeFinalCookieValue);
		nuxtApp.hooks.hookOnce("app:error", () => {
			unhook();
			return writeFinalCookieValue();
		});
	}
	return cookie;
}
/**
* Cookie jar for the current request, seeded from the incoming `cookie` header.
*
* @see https://github.com/nuxt/nuxt/issues/22631
*/
function readServerCookieJar(nuxtApp) {
	const event = useRequestEvent(nuxtApp);
	const jar = nuxtApp._cookieJar ??= parse(getRequestHeader(event, "cookie") || "", { decode: identity });
	const setCookies = readResponseSetCookies(event);
	for (let i = nuxtApp._appliedSetCookies || 0; i < setCookies.length; i++) {
		const cookie = parseSetCookie(setCookies[i], { decode: false });
		if (!cookie) continue;
		if (cookie.maxAge !== void 0 && cookie.maxAge <= 0 || cookie.expires && cookie.expires.getTime() <= Date.now()) delete jar[cookie.name];
		else jar[cookie.name] = cookie.value;
	}
	nuxtApp._appliedSetCookies = setCookies.length;
	return jar;
}
function updateServerCookieJar(nuxtApp, name, value) {
	const jar = readServerCookieJar(nuxtApp);
	if (value === void 0) delete jar[name];
	else jar[name] = value;
}
function readResponseSetCookies(event) {
	return splitCookiesString(getResponseHeader(event, "set-cookie") ?? []);
}
var identity = (val) => val;
function toSerializeOptions(opts) {
	const { encode: _encode, decode: _decode, expires, ...rest } = opts;
	return {
		...rest,
		expires: resolveExpires(expires),
		encode: identity
	};
}
function writeServerCookie(event, name, value, opts = {}) {
	if (event) {
		const serializeOpts = toSerializeOptions(opts);
		if (value !== void 0) return setCookie(event, name, value, serializeOpts);
		if (getCookie(event, name) !== void 0 || responseSetsCookie(event, name)) return deleteCookie(event, name, serializeOpts);
	}
}
function responseSetsCookie(event, name) {
	for (const raw of readResponseSetCookies(event)) if (parseSetCookie(raw, { decode: false })?.name === name) return true;
	return false;
}
/**
* Custom ref that tracks explicit cookie writes on the server.
*
* This is required for the `refresh` option to ensure the cookie is
* re-written on SSR even when the value remains unchanged.
*/
function cookieServerRef(name, value, opts, nuxtApp) {
	const internalRef = ref(value);
	return customRef((track, trigger) => {
		return {
			get() {
				track();
				return internalRef.value;
			},
			set(newValue) {
				nuxtApp._cookiesChanged ||= {};
				nuxtApp._cookiesChanged[name] = true;
				if (!opts.readonly) updateServerCookieJar(nuxtApp, name, newValue === null || newValue === void 0 ? void 0 : opts.encode(newValue));
				internalRef.value = newValue;
				trigger();
			}
		};
	});
}
// app/composables/useTheme.ts
function useTheme() {
	const theme = useCookie("printflow-theme", {
		default: () => "light",
		sameSite: "lax"
	});
	const isDark = computed(() => theme.value === "dark");
	function toggleTheme() {
		theme.value = isDark.value ? "light" : "dark";
	}
	return {
		theme,
		isDark,
		toggleTheme
	};
}
// app/layouts/default.vue?vue&type=script&setup=true&lang.ts
var default_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "default",
	__ssrInlineRender: true,
	setup(__props) {
		const auth = useAuth();
		const companyContext = useCompanyContext();
		const branding = useStoreBranding();
		const api = useApi();
		const { theme, isDark} = useTheme();
		const route = useRoute();
		const isCollapsed = useCookie("sidebar-collapsed", { default: () => false });
		const mobileMenuOpen = ref(false);
		const profileMenuOpen = ref(false);
		const openNavigationGroup = ref(null);
		ref(null);
		ref(null);
		const companySwitcherOpen = ref(false);
		const companySwitcherError = ref("");
		const switchingCompany = ref(false);
		const companyMemberships = ref([]);
		ref(null);
		ref(null);
		ref(null);
		const globalSearchQuery = ref("");
		const globalSearchOpen = ref(false);
		const globalSearchLoading = ref(false);
		const globalSearchError = ref("");
		const globalSearchResultsData = ref([]);
		const activeGlobalSearchIndex = ref(0);
		const stockAlertPanelOpen = ref(false);
		const stockAlertLoading = ref(false);
		const stockAlertError = ref("");
		const stockAlertRows = ref([]);
		const stockAlertCount = ref(0);
		let stockAlertTimer;
		let stockAlertRequestId = 0;
		const companyRoleLabels = {
			OWNER: "Propriétaire",
			COMPANY_ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		const roleLabels = {
			ADMIN: "Administrateur",
			MANAGER: "Responsable",
			EMPLOYEE: "Employé"
		};
		useHead(computed(() => ({ htmlAttrs: { "data-theme": theme.value } })));
		const fullName = computed(() => {
			const user = auth.user.value;
			return user ? `${user.firstName} ${user.lastName}` : "Utilisateur";
		});
		const displayRole = computed(() => {
			const companyRole = companyContext.current.value?.membership.role;
			if (auth.user.value?.requiresCompanyContext) return companyRole ? companyRoleLabels[companyRole] : "Chargement…";
			return roleLabels[auth.user.value?.role ?? "EMPLOYEE"];
		});
		function isNavigationGroupActive(item) {
			return Boolean(item.children?.some((child) => route.path === child.to.split("?")[0]));
		}
		function isNavigationGroupOpen(item) {
			return openNavigationGroup.value === null ? isNavigationGroupActive(item) : openNavigationGroup.value === item.label;
		}
		const initials = computed(() => {
			const user = auth.user.value;
			return user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "U";
		});
		const navigationSections = computed(() => {
			if (auth.user.value?.requiresCompanyContext) {
				const role = companyContext.current.value?.membership.role;
				const managerRoles = [
					"OWNER",
					"COMPANY_ADMIN",
					"MANAGER"
				];
				return [{
					label: "Espace",
					items: [
						{
							label: "Tableau de bord",
							to: "/",
							icon: ChartNoAxesCombined
						},
						{
							label: "Ventes",
							icon: ShoppingCart,
							children: [{
								label: "Opérations",
								to: "/ventes?view=operations",
								icon: ShoppingCart
							}, {
								label: "Historique",
								to: "/ventes?view=history",
								icon: History
							}]
						},
						{
							label: "Produits",
							icon: Package,
							children: [{
								label: "Catalogue",
								to: "/produits?view=operations",
								icon: Package
							}, {
								label: "Catégories",
								to: "/categories",
								icon: Tags,
								roles: managerRoles
							}].filter((child) => !child.roles?.length || role && child.roles.includes(role))
						},
						{
							label: "Gestion de stock",
							icon: Boxes,
							children: [
								{
									label: "État des stocks",
									to: "/gestion-stock/etat",
									icon: PackageCheck
								},
								{
									label: "Mouvements",
									to: "/gestion-stock/mouvements",
									icon: History,
									roles: managerRoles
								},
								{
									label: "Inventaires",
									to: "/gestion-stock/inventaires",
									icon: ClipboardCheck,
									roles: managerRoles
								},
								{
									label: "Alertes",
									to: "/gestion-stock/alertes",
									icon: TriangleAlert
								}
							].filter((child) => !child.roles?.length || role && child.roles.includes(role))
						},
						...role && managerRoles.includes(role) ? [{
							label: "Fournisseurs",
							to: "/fournisseurs",
							icon: Truck
						}, {
							label: "Approvisionnements",
							icon: ClipboardList,
							children: [
								{
									label: "Besoins",
									to: "/approvisionnements?view=operations",
									icon: Package
								},
								{
									label: "Commandes",
									to: "/approvisionnements?view=history",
									icon: ClipboardList
								},
								{
									label: "Réceptions",
									to: "/receptions",
									icon: Truck
								},
								{
									label: "Factures fournisseurs",
									to: "/factures-fournisseurs",
									icon: FileText
								},
								{
									label: "Paiements fournisseurs",
									to: "/paiements-fournisseurs",
									icon: Banknote
								},
								{
									label: "Historique des achats",
									to: "/historique-achats",
									icon: History
								}
							]
						}] : [],
						{
							label: "Imprimerie",
							icon: Printer,
							children: [{
								label: "Opérations",
								to: "/prestations?view=operations",
								icon: Printer
							}, {
								label: "Historique",
								to: "/prestations?view=history",
								icon: History,
								roles: managerRoles
							}].filter((child) => !child.roles?.length || role && child.roles.includes(role))
						},
						{
							label: "Caisse",
							icon: Banknote,
							children: [{
								label: "Opérations",
								to: "/caisse?view=operations",
								icon: Banknote
							}, {
								label: "Historiques",
								to: "/caisse?view=history",
								icon: History,
								roles: managerRoles
							}].filter((child) => !child.roles?.length || role && child.roles.includes(role))
						},
						...role && managerRoles.includes(role) ? [{
							label: "Membres et accès",
							to: "/employes",
							icon: Users
						}] : [],
						{
							label: "Paramètres",
							to: "/parametres",
							icon: Settings
						}
					]
				}, {
					label: "Aide",
					items: [{
						label: "Guide",
						to: "/guide",
						icon: BookOpen
					}]
				}];
			}
			const role = auth.user.value?.role ?? "EMPLOYEE";
			const managerRoles = ["ADMIN", "MANAGER"];
			const adminRoles = ["ADMIN"];
			return [
				{
					label: "Principal",
					items: [
						{
							label: "Tableau de bord",
							to: "/",
							icon: ChartNoAxesCombined
						},
						{
							label: "Ventes",
							icon: ShoppingCart,
							children: [{
								label: "Opérations",
								to: "/ventes?view=operations",
								icon: ShoppingCart
							}, {
								label: "Historique",
								to: "/ventes?view=history",
								icon: History
							}]
						},
						{
							label: "Prestations",
							icon: Printer,
							children: [{
								label: "Opérations",
								to: "/prestations?view=operations",
								icon: Printer
							}, {
								label: "Historique",
								to: "/prestations?view=history",
								icon: History
							}]
						},
						{
							label: "Caisse",
							icon: Banknote,
							children: [{
								label: "Opérations",
								to: "/caisse/operations",
								icon: Banknote
							}, {
								label: "Historiques",
								to: "/caisse/historique",
								icon: History,
								roles: managerRoles
							}].filter((child) => !child.roles?.length || child.roles.includes(role))
						}
					]
				},
				{
					label: "Gestion",
					items: [
						{
							label: "Produits",
							icon: Package,
							children: [{
								label: "Catalogue",
								to: "/produits?view=operations",
								icon: Package
							}, {
								label: "Catégories",
								to: "/categories",
								icon: Tags,
								roles: managerRoles
							}].filter((child) => !child.roles?.length || child.roles.includes(role))
						},
						{
							label: "Gestion de stock",
							icon: Boxes,
							roles: managerRoles,
							children: [
								{
									label: "État des stocks",
									to: "/gestion-stock/etat",
									icon: PackageCheck
								},
								{
									label: "Mouvements",
									to: "/gestion-stock/mouvements",
									icon: History
								},
								{
									label: "Inventaires",
									to: "/gestion-stock/inventaires",
									icon: ClipboardCheck
								},
								{
									label: "Alertes",
									to: "/gestion-stock/alertes",
									icon: TriangleAlert
								}
							]
						},
						{
							label: "Employés",
							to: "/employes",
							icon: Users,
							roles: managerRoles
						},
						{
							label: "Fournisseurs",
							to: "/fournisseurs",
							icon: PackageCheck,
							roles: managerRoles
						},
						{
							label: "Approvisionnements",
							icon: ClipboardList,
							roles: managerRoles,
							children: [
								{
									label: "Besoins",
									to: "/approvisionnements?view=operations",
									icon: Package
								},
								{
									label: "Commandes",
									to: "/approvisionnements?view=history",
									icon: ClipboardList
								},
								{
									label: "Réceptions",
									to: "/receptions",
									icon: Truck
								},
								{
									label: "Factures fournisseurs",
									to: "/factures-fournisseurs",
									icon: FileText
								},
								{
									label: "Paiements fournisseurs",
									to: "/paiements-fournisseurs",
									icon: Banknote
								},
								{
									label: "Historique des achats",
									to: "/historique-achats",
									icon: History
								}
							]
						}
					].filter((item) => !item.roles?.length || item.roles.includes(role))
				},
				{
					label: "Système",
					items: [
						{
							label: "Mes entreprises",
							to: "/entreprises",
							icon: Building2
						},
						{
							label: "Paramètres",
							to: "/parametres",
							icon: Settings,
							roles: adminRoles
						},
						{
							label: "Journal d’activité",
							to: "/journal",
							icon: ScrollText,
							roles: adminRoles
						}
					].filter((item) => !item.roles?.length || item.roles.includes(role))
				},
				{
					label: "Aide",
					items: [{
						label: "Guide",
						to: "/guide",
						icon: BookOpen
					}]
				}
			];
		});
		const searchKindLabels = {
			product: "Produit",
			supplier: "Fournisseur",
			member: "Employé",
			feature: "Menu"
		};
		const featureKeywords = {
			"/gestion-stock/alertes": "rupture seuil stock bas réapprovisionnement",
			"/gestion-stock/inventaires": "comptage physique écart régularisation stock",
			"/gestion-stock/mouvements": "entrée sortie transfert historique opération",
			"/approvisionnements?view=operations": "achat besoin commande réapprovisionnement",
			"/receptions": "livraison réception achat fournisseur",
			"/employes": "membre utilisateur compte accès équipe",
			"/produits?view=operations": "catalogue article inventaire produit",
			"/fournisseurs": "supplier partenaire achat"
		};
		const featureSuggestions = computed(() => {
			const entries = [];
			for (const section of navigationSections.value) for (const item of section.items) if (item.children?.length) {
				const destination = item.children[0].to;
				entries.push({
					id: `menu-${destination}`,
					kind: "feature",
					label: item.label,
					detail: section.label,
					to: destination
				});
				for (const child of item.children) entries.push({
					id: `menu-${child.to}`,
					kind: "feature",
					label: child.label,
					detail: item.label,
					to: child.to
				});
			} else if (item.to) entries.push({
				id: `menu-${item.to}`,
				kind: "feature",
				label: item.label,
				detail: section.label,
				to: item.to
			});
			return entries;
		});
		function normalizeSearchText(value) {
			return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
		}
		const matchedFeatureSuggestions = computed(() => {
			const query = normalizeSearchText(globalSearchQuery.value.trim());
			if (query.length < 1) return [];
			return featureSuggestions.value.filter((entry) => {
				const path = entry.to.split("?")[0];
				return normalizeSearchText(`${entry.label} ${entry.detail} ${featureKeywords[entry.to] ?? featureKeywords[path] ?? ""}`).includes(query);
			}).slice(0, 5);
		});
		const globalSearchResults = computed(() => {
			return [...matchedFeatureSuggestions.value, ...globalSearchResultsData.value].slice(0, 10);
		});
		watch(() => route.path, () => {
			const activeGroup = navigationSections.value.flatMap((section) => section.items).find((item) => item.children && isNavigationGroupActive(item));
			openNavigationGroup.value = activeGroup?.label ?? "";
		}, { immediate: true });
		watch(() => companyContext.current.value?.company.id, (companyId, previousId) => {
			if (!companyId || !previousId || companyId === previousId) return;
			stockAlertRequestId += 1;
			stockAlertRows.value = [];
			stockAlertCount.value = 0;
			refreshStockAlerts();
		});
		function closeMobileMenu() {
			mobileMenuOpen.value = false;
		}
		function closeProfileMenu() {
			profileMenuOpen.value = false;
		}
		function formatStockQuantity(value) {
			return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 3 }).format(value);
		}
		async function refreshStockAlerts() {
			const requestId = ++stockAlertRequestId;
			stockAlertLoading.value = true;
			stockAlertError.value = "";
			try {
				const response = await api.request("/stock/alerts?page=1&pageSize=8");
				if (requestId !== stockAlertRequestId) return;
				stockAlertRows.value = response.items;
				stockAlertCount.value = response.total;
				if (!stockAlertTimer) stockAlertTimer = setInterval(() => {
					refreshStockAlerts();
				}, 15e3);
			} catch (error) {
				if (requestId !== stockAlertRequestId) return;
				stockAlertError.value = getApiErrorMessage(error);
				if (stockAlertTimer) clearInterval(stockAlertTimer);
				stockAlertTimer = void 0;
			} finally {
				if (requestId === stockAlertRequestId) stockAlertLoading.value = false;
			}
		}
		function closeCompanySwitcher() {
			companySwitcherOpen.value = false;
			companySwitcherError.value = "";
			closeMobileMenu();
		}
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			const _component_GuidedTourOverlay = GuidedTourOverlay_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: ["app-shell", { "sidebar-collapsed": unref(isCollapsed) }] }, _attrs))}>`);
			if (mobileMenuOpen.value) _push(`<button class="sidebar-backdrop" aria-label="Fermer le menu"></button>`);
			else _push(`<!---->`);
			_push(`<aside class="${ssrRenderClass([{ "mobile-open": mobileMenuOpen.value }, "sidebar"])}"><div class="sidebar-brand-row">`);
			if (unref(auth).user.value?.requiresCompanyContext) {
				_push(`<div class="company-switcher"><button class="brand company-switcher-trigger" type="button"${ssrRenderAttr("aria-expanded", companySwitcherOpen.value)} aria-haspopup="menu"><div class="brand-mark">`);
				if (unref(companyContext).current.value?.company.logoDataUrl) _push(`<img class="brand-logo"${ssrRenderAttr("src", unref(companyContext).current.value.company.logoDataUrl)} alt="">`);
				else _push(ssrRenderComponent(unref(Building2), { size: 21 }, null, _parent));
				_push(`</div><div class="brand-copy"><strong>${ssrInterpolate(unref(companyContext).current.value?.company.name ?? "PrintFlow")}</strong><span>${ssrInterpolate(unref(companyContext).current.value ? "Changer d’entreprise" : "Choisir une entreprise")}</span></div>`);
				_push(ssrRenderComponent(unref(ChevronDown), {
					class: "company-switcher-chevron",
					size: 15
				}, null, _parent));
				_push(`</button>`);
				if (companySwitcherOpen.value) {
					_push(`<div class="company-switcher-menu" role="menu">`);
					if (companySwitcherError.value) _push(`<div class="company-switcher-error" role="status">${ssrInterpolate(companySwitcherError.value)}</div>`);
					else _push(`<!---->`);
					_push(`<!--[-->`);
					ssrRenderList$2(companyMemberships.value, (membership) => {
						_push(`<button class="company-switcher-option" type="button" role="menuitem"${ssrIncludeBooleanAttr(switchingCompany.value) ? " disabled" : ""}><span>${ssrInterpolate(membership.companyName)}</span><small>${ssrInterpolate(companyRoleLabels[membership.role])}</small></button>`);
					});
					_push(`<!--]-->`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						class: "company-switcher-all",
						to: "/entreprises",
						role: "menuitem",
						onClick: closeCompanySwitcher
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(` Voir toutes mes entreprises `);
							else return [createTextVNode(" Voir toutes mes entreprises ")];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else _push(ssrRenderComponent(_component_NuxtLink, {
				to: "/",
				class: "brand",
				onClick: closeMobileMenu
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="brand-mark"${_scopeId}>`);
						if (unref(branding).logoDataUrl.value) _push(`<img class="brand-logo"${ssrRenderAttr("src", unref(branding).logoDataUrl.value)} alt=""${_scopeId}>`);
						else _push(ssrRenderComponent(unref(Printer), {
							size: 21,
							"stroke-width": "2.4"
						}, null, _parent, _scopeId));
						_push(`</div><div class="brand-copy"${_scopeId}><strong${_scopeId}>PrintFlow</strong><span${_scopeId}>Gestion commerciale</span></div>`);
					} else return [createVNode("div", { class: "brand-mark" }, [unref(branding).logoDataUrl.value ? (openBlock(), createBlock("img", {
						key: 0,
						class: "brand-logo",
						src: unref(branding).logoDataUrl.value,
						alt: ""
					}, null, 8, ["src"])) : (openBlock(), createBlock(unref(Printer), {
						key: 1,
						size: 21,
						"stroke-width": "2.4"
					}))]), createVNode("div", { class: "brand-copy" }, [createVNode("strong", null, "PrintFlow"), createVNode("span", null, "Gestion commerciale")])];
				}),
				_: 1
			}, _parent));
			_push(`<button class="desktop-sidebar-toggle"${ssrRenderAttr("aria-label", unref(isCollapsed) ? "Déployer la barre latérale" : "Rétracter la barre latérale")}${ssrRenderAttr("title", unref(isCollapsed) ? "Déployer la barre latérale" : "Rétracter la barre latérale")}>`);
			if (unref(isCollapsed)) _push(ssrRenderComponent(unref(PanelLeftOpen), { size: 20 }, null, _parent));
			else _push(ssrRenderComponent(unref(PanelLeftClose), { size: 20 }, null, _parent));
			_push(`<span>${ssrInterpolate(unref(isCollapsed) ? "Déployer" : "Rétracter")}</span></button></div><nav class="nav" aria-label="Navigation principale"><!--[-->`);
			ssrRenderList$2(navigationSections.value, (section) => {
				_push(`<!--[--><span class="nav-label">${ssrInterpolate(section.label)}</span><!--[-->`);
				ssrRenderList$2(section.items, (item) => {
					_push(`<!--[-->`);
					if (item.children) {
						_push(`<button type="button"${ssrRenderAttr("aria-expanded", isNavigationGroupOpen(item))} class="${ssrRenderClass([{ "router-link-active": isNavigationGroupActive(item) }, "nav-item nav-group-toggle"])}"${ssrRenderAttr("title", unref(isCollapsed) ? item.label : void 0)}>`);
						ssrRenderVNode(_push, createVNode(resolveDynamicComponent(item.icon), { size: 19 }, null), _parent);
						_push(`<span class="nav-text">${ssrInterpolate(item.label)}</span>`);
						_push(ssrRenderComponent(unref(ChevronRight), {
							class: ["nav-group-chevron", { expanded: isNavigationGroupOpen(item) }],
							size: 15
						}, null, _parent));
						_push(`</button>`);
					} else _push(ssrRenderComponent(_component_NuxtLink, {
						to: item.to,
						class: "nav-item",
						title: unref(isCollapsed) ? item.label : void 0,
						onClick: closeMobileMenu
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								ssrRenderVNode(_push, createVNode(resolveDynamicComponent(item.icon), { size: 19 }, null), _parent, _scopeId);
								_push(`<span class="nav-text"${_scopeId}>${ssrInterpolate(item.label)}</span>`);
							} else return [(openBlock(), createBlock(resolveDynamicComponent(item.icon), { size: 19 })), createVNode("span", { class: "nav-text" }, toDisplayString(item.label), 1)];
						}),
						_: 2
					}, _parent));
					if (item.children && isNavigationGroupOpen(item)) {
						_push(`<div class="nav-submenu"><!--[-->`);
						ssrRenderList$2(item.children, (child) => {
							_push(ssrRenderComponent(_component_NuxtLink, {
								key: child.to,
								to: child.to,
								class: ["nav-item nav-subitem", { "router-link-active": unref(route).fullPath === child.to }],
								"active-class": "nav-child-active",
								"exact-active-class": "nav-child-active",
								title: unref(isCollapsed) ? child.label : void 0,
								onClick: closeMobileMenu
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										ssrRenderVNode(_push, createVNode(resolveDynamicComponent(child.icon), { size: 17 }, null), _parent, _scopeId);
										_push(`<span class="nav-text"${_scopeId}>${ssrInterpolate(child.label)}</span>`);
									} else return [(openBlock(), createBlock(resolveDynamicComponent(child.icon), { size: 17 })), createVNode("span", { class: "nav-text" }, toDisplayString(child.label), 1)];
								}),
								_: 2
							}, _parent));
						});
						_push(`<!--]--></div>`);
					} else _push(`<!---->`);
					_push(`<!--]-->`);
				});
				_push(`<!--]--><!--]-->`);
			});
			_push(`<!--]--></nav><div class="sidebar-user"><div class="avatar"${ssrRenderAttr("title", fullName.value)}>`);
			if (unref(auth).user.value?.avatarDataUrl) _push(`<img${ssrRenderAttr("src", unref(auth).user.value.avatarDataUrl)} alt="">`);
			else _push(`<!--[-->${ssrInterpolate(initials.value)}<!--]-->`);
			_push(`</div><div class="user-meta"><strong>${ssrInterpolate(fullName.value)}</strong><span>${ssrInterpolate(displayRole.value)}</span></div><button class="icon-button logout-button" aria-label="Se déconnecter" title="Se déconnecter">`);
			_push(ssrRenderComponent(unref(LogOut), { size: 17 }, null, _parent));
			_push(`</button></div></aside><main class="main"><header class="topbar"><button class="menu-button" aria-label="Ouvrir le menu">`);
			_push(ssrRenderComponent(unref(Menu), { size: 21 }, null, _parent));
			_push(`</button><div class="search global-search">`);
			_push(ssrRenderComponent(unref(Search), { size: 18 }, null, _parent));
			_push(`<input${ssrRenderAttr("value", globalSearchQuery.value)} type="search" placeholder="Rechercher un employé, produit, fournisseur…" aria-label="Recherche globale" role="combobox" aria-autocomplete="list" aria-controls="global-search-results"${ssrRenderAttr("aria-expanded", globalSearchOpen.value)}${ssrRenderAttr("aria-activedescendant", globalSearchResults.value[activeGlobalSearchIndex.value] ? `global-search-option-${activeGlobalSearchIndex.value}` : void 0)}><kbd>⌘ K</kbd>`);
			if (globalSearchOpen.value && globalSearchQuery.value.trim().length >= 1) {
				_push(`<div id="global-search-results" class="global-search-results" role="listbox">`);
				if (globalSearchLoading.value) _push(`<p class="global-search-message">Recherche…</p>`);
				else if (globalSearchError.value) _push(`<p class="global-search-message is-error">${ssrInterpolate(globalSearchError.value)}</p>`);
				else if (globalSearchResults.value.length) {
					_push(`<!--[-->`);
					ssrRenderList$2(globalSearchResults.value, (suggestion, index) => {
						_push(`<button${ssrRenderAttr("id", `global-search-option-${index}`)} type="button" class="${ssrRenderClass([{ "is-active": index === activeGlobalSearchIndex.value }, "global-search-result"])}" role="option"${ssrRenderAttr("aria-selected", index === activeGlobalSearchIndex.value)}><span class="global-search-result-icon">`);
						if (suggestion.kind === "product") _push(ssrRenderComponent(unref(Package), { size: 16 }, null, _parent));
						else if (suggestion.kind === "supplier") _push(ssrRenderComponent(unref(Truck), { size: 16 }, null, _parent));
						else if (suggestion.kind === "member") _push(ssrRenderComponent(unref(Users), { size: 16 }, null, _parent));
						else _push(ssrRenderComponent(unref(Search), { size: 16 }, null, _parent));
						_push(`</span><span class="global-search-result-copy"><strong>${ssrInterpolate(suggestion.label)}</strong><small>${ssrInterpolate(suggestion.detail)}</small></span><span class="global-search-result-kind">${ssrInterpolate(searchKindLabels[suggestion.kind])}</span></button>`);
					});
					_push(`<!--]-->`);
				} else _push(`<p class="global-search-message">Aucun résultat. Essayez un autre terme.</p>`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div><div class="topbar-actions"><div class="stock-alert-menu"><button class="icon-button notification" type="button"${ssrRenderAttr("aria-label", stockAlertCount.value ? `Alertes de stock, ${stockAlertCount.value} active(s)` : "Alertes de stock")} aria-haspopup="dialog"${ssrRenderAttr("aria-expanded", stockAlertPanelOpen.value)}>`);
			_push(ssrRenderComponent(unref(Bell), { size: 19 }, null, _parent));
			if (stockAlertCount.value) _push(`<span class="stock-alert-count">${ssrInterpolate(stockAlertCount.value > 99 ? "99+" : stockAlertCount.value)}</span>`);
			else _push(`<!---->`);
			_push(`</button>`);
			if (stockAlertPanelOpen.value) {
				_push(`<section class="stock-alert-popover" role="dialog" aria-label="Alertes de stock"><header><div><strong>Alertes de stock</strong><small>Produits au seuil minimum ou en rupture</small></div><button class="stock-alert-refresh" type="button"${ssrIncludeBooleanAttr(stockAlertLoading.value) ? " disabled" : ""} aria-label="Actualiser les alertes">`);
				_push(ssrRenderComponent(unref(RefreshCw), { size: 15 }, null, _parent));
				_push(`</button></header>`);
				if (stockAlertError.value) _push(`<p class="stock-alert-message is-error" role="status">${ssrInterpolate(stockAlertError.value)}</p>`);
				else if (stockAlertLoading.value && !stockAlertRows.value.length) _push(`<p class="stock-alert-message">Chargement des alertes…</p>`);
				else if (!stockAlertRows.value.length) _push(`<p class="stock-alert-message">Aucun produit n’a atteint son seuil pour le dépôt principal.</p>`);
				else {
					_push(`<ul class="stock-alert-list"><!--[-->`);
					ssrRenderList$2(stockAlertRows.value, (item) => {
						_push(`<li><span class="${ssrRenderClass([{ critical: item.status === "out" }, "stock-alert-indicator"])}"></span><span class="stock-alert-item-copy"><strong>${ssrInterpolate(item.name)}</strong><small>${ssrInterpolate(item.sku)} · seuil ${ssrInterpolate(formatStockQuantity(item.minimumStock))}</small></span><strong class="stock-alert-quantity">${ssrInterpolate(formatStockQuantity(item.quantity))}</strong></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(ssrRenderComponent(_component_NuxtLink, {
					class: "stock-alert-all",
					to: "/gestion-stock/alertes",
					onClick: ($event) => stockAlertPanelOpen.value = false
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`Voir toutes les alertes `);
							_push(ssrRenderComponent(unref(ArrowRight), { size: 14 }, null, _parent, _scopeId));
						} else return [createTextVNode("Voir toutes les alertes "), createVNode(unref(ArrowRight), { size: 14 })];
					}),
					_: 1
				}, _parent));
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`</div><button class="icon-button theme-toggle" type="button"${ssrRenderAttr("aria-label", unref(isDark) ? "Activer le thème clair" : "Activer le thème sombre")}${ssrRenderAttr("title", unref(isDark) ? "Thème clair" : "Thème sombre")}>`);
			if (unref(isDark)) _push(ssrRenderComponent(unref(Sun), { size: 19 }, null, _parent));
			else _push(ssrRenderComponent(unref(Moon), { size: 19 }, null, _parent));
			_push(`</button><div class="profile-menu"><button class="profile-button" type="button" aria-label="Ouvrir le menu du compte" aria-haspopup="menu"${ssrRenderAttr("aria-expanded", profileMenuOpen.value)}><span class="avatar small">`);
			if (unref(auth).user.value?.avatarDataUrl) _push(`<img${ssrRenderAttr("src", unref(auth).user.value.avatarDataUrl)} alt="">`);
			else _push(`<!--[-->${ssrInterpolate(initials.value)}<!--]-->`);
			_push(`</span>`);
			_push(ssrRenderComponent(unref(ChevronDown), { size: 15 }, null, _parent));
			_push(`</button>`);
			if (profileMenuOpen.value) {
				_push(`<div class="profile-dropdown" role="menu"><div class="profile-dropdown-user"><strong>${ssrInterpolate(fullName.value)}</strong><span>${ssrInterpolate(unref(auth).user.value?.email)}</span></div>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					class: "profile-menu-item",
					to: "/parametres",
					role: "menuitem",
					onClick: closeProfileMenu
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(Settings), { size: 16 }, null, _parent, _scopeId));
							_push(` Paramètres `);
						} else return [createVNode(unref(Settings), { size: 16 }), createTextVNode(" Paramètres ")];
					}),
					_: 1
				}, _parent));
				_push(`<button class="profile-menu-item logout-menu-item" type="button" role="menuitem">`);
				_push(ssrRenderComponent(unref(LogOut), { size: 16 }, null, _parent));
				_push(` Déconnexion </button></div>`);
			} else _push(`<!---->`);
			_push(`</div></div></header><div class="content">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</div></main>`);
			_push(ssrRenderComponent(_component_GuidedTourOverlay, null, null, _parent));
			_push(`</div>`);
		};
	}
});
// app/layouts/default.vue
var _sfc_setup = default_vue_vue_type_script_setup_true_lang_default.setup;
default_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var default_default = default_vue_vue_type_script_setup_true_lang_default;

export { default_default as default };
//# sourceMappingURL=default-BC2t4JFI.mjs.map
