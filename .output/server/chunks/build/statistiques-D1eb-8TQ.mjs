import { n as navigateTo } from '../virtual/entry.mjs';
import { defineComponent, withAsyncContext, useSSRContext } from 'vue';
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
import 'vue/server-renderer';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';

// app/pages/statistiques.vue?vue&type=script&setup=true&lang.ts
var statistiques_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "statistiques",
	async setup(__props) {
		let __temp, __restore;
		[__temp, __restore] = withAsyncContext(() => navigateTo("/", { redirectCode: 301 })), await __temp, __restore();
		return () => {};
	}
});
// app/pages/statistiques.vue
var _sfc_setup = statistiques_vue_vue_type_script_setup_true_lang_default.setup;
statistiques_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/statistiques.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var statistiques_default = statistiques_vue_vue_type_script_setup_true_lang_default;

export { statistiques_default as default };
//# sourceMappingURL=statistiques-D1eb-8TQ.mjs.map
