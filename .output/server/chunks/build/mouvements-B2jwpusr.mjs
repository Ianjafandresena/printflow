import { S as StockWorkspace_default } from './StockWorkspace-SwFRzBbm.mjs';
import { u as useHead } from './head-BjMjTgOo.mjs';
import { defineComponent, useSSRContext } from 'vue';
import { ssrRenderComponent } from 'vue/server-renderer';
import './PageHeading-DSitUVSx.mjs';
import './nuxt-link-BCO3UIY7.mjs';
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
import './render-list-DVh42H5X.mjs';
import './InlineNotice-BH0Go89f.mjs';
import './format-Cl37YJzi.mjs';
import 'lucide-vue-next';
import 'unhead/utils';

// app/pages/gestion-stock/mouvements.vue?vue&type=script&setup=true&lang.ts
var mouvements_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "mouvements",
	__ssrInlineRender: true,
	setup(__props) {
		useHead({ title: "Mouvements de stock | PrintFlow" });
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(StockWorkspace_default, _attrs, null, _parent));
		};
	}
});
// app/pages/gestion-stock/mouvements.vue
var _sfc_setup = mouvements_vue_vue_type_script_setup_true_lang_default.setup;
mouvements_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/gestion-stock/mouvements.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var mouvements_default = mouvements_vue_vue_type_script_setup_true_lang_default;

export { mouvements_default as default };
//# sourceMappingURL=mouvements-B2jwpusr.mjs.map
