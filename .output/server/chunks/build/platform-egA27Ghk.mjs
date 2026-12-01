import { N as NuxtLink } from './nuxt-link-BCO3UIY7.mjs';
import { _ as _plugin_vue_export_helper_default } from '../virtual/entry.mjs';
import { mergeProps, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderSlot } from 'vue/server-renderer';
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
import 'nostics/formatters/ansi';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';

// app/layouts/platform.vue
var _sfc_main = {};
function _sfc_ssrRender(_ctx, _push, _parent, _attrs) {
	const _component_NuxtLink = NuxtLink;
	_push(`<div${ssrRenderAttrs(mergeProps({ class: "platform-shell" }, _attrs))} data-v-212cb89b><header class="platform-header" data-v-212cb89b>`);
	_push(ssrRenderComponent(_component_NuxtLink, {
		class: "platform-brand",
		to: "/plateforme"
	}, {
		default: withCtx((_, _push, _parent, _scopeId) => {
			if (_push) _push(`WAVOLUTION`);
			else return [createTextVNode("WAVOLUTION")];
		}),
		_: 1
	}, _parent));
	_push(`<span data-v-212cb89b>Administration PrintFlow</span></header><main class="platform-content" data-v-212cb89b>`);
	ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
	_push(`</main></div>`);
}
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/platform.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var platform_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["ssrRender", _sfc_ssrRender], ["__scopeId", "data-v-212cb89b"]]);

export { platform_default as default };
//# sourceMappingURL=platform-egA27Ghk.mjs.map
