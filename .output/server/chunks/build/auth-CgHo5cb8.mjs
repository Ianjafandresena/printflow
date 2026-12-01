import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { u as useStoreBranding } from './useStoreBranding-CU7xE_7K.mjs';
import { defineComponent, mergeProps, withCtx, unref, createVNode, openBlock, createBlock, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrRenderSlot } from 'vue/server-renderer';
import { Printer, ShieldCheck, ChartNoAxesCombined, Users, Cloud } from 'lucide-vue-next';
import '../virtual/entry.mjs';
import 'nostics';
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

// app/layouts/auth.vue?vue&type=script&setup=true&lang.ts
var auth_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "auth",
	__ssrInlineRender: true,
	setup(__props) {
		const branding = useStoreBranding();
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<main${ssrRenderAttrs(mergeProps({ class: "auth-layout" }, _attrs))}><section class="auth-promo">`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/",
				class: "brand auth-brand"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="brand-mark"${_scopeId}>`);
						if (unref(branding).logoDataUrl.value) _push(`<img class="brand-logo"${ssrRenderAttr("src", unref(branding).logoDataUrl.value)} alt=""${_scopeId}>`);
						else _push(ssrRenderComponent(unref(Printer), {
							size: 21,
							"stroke-width": "2.4"
						}, null, _parent, _scopeId));
						_push(`</div><div${_scopeId}><strong${_scopeId}>PrintFlow</strong><span${_scopeId}>Gestion commerciale</span></div>`);
					} else return [createVNode("div", { class: "brand-mark" }, [unref(branding).logoDataUrl.value ? (openBlock(), createBlock("img", {
						key: 0,
						class: "brand-logo",
						src: unref(branding).logoDataUrl.value,
						alt: ""
					}, null, 8, ["src"])) : (openBlock(), createBlock(unref(Printer), {
						key: 1,
						size: 21,
						"stroke-width": "2.4"
					}))]), createVNode("div", null, [createVNode("strong", null, "PrintFlow"), createVNode("span", null, "Gestion commerciale")])];
				}),
				_: 1
			}, _parent));
			_push(`<div class="promo-copy"><div class="promo-badge">`);
			_push(ssrRenderComponent(unref(ShieldCheck), { size: 15 }, null, _parent));
			_push(` Votre espace de gestion</div><h1>Pilotez votre activité.<br><span>Simplement.</span></h1><p>Ventes, prestations et équipes réunies dans un seul espace sécurisé.</p><div class="promo-features"><div>`);
			_push(ssrRenderComponent(unref(ChartNoAxesCombined), { size: 18 }, null, _parent));
			_push(`<span>Suivez vos performances en temps réel</span></div><div>`);
			_push(ssrRenderComponent(unref(Users), { size: 18 }, null, _parent));
			_push(`<span>Retrouvez toute votre équipe au même endroit</span></div><div>`);
			_push(ssrRenderComponent(unref(Cloud), { size: 18 }, null, _parent));
			_push(`<span>Accédez à vos données où que vous soyez</span></div></div></div><span class="promo-footer">MR Service · Plateforme de gestion</span></section><section class="auth-main"><div class="auth-card-wrap">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</div><p class="auth-legal">En continuant, vous acceptez les conditions d’utilisation de MR Service.</p></section></main>`);
		};
	}
});
// app/layouts/auth.vue
var _sfc_setup = auth_vue_vue_type_script_setup_true_lang_default.setup;
auth_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/auth.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var auth_default = auth_vue_vue_type_script_setup_true_lang_default;

export { auth_default as default };
//# sourceMappingURL=auth-CgHo5cb8.mjs.map
