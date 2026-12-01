import { defineComponent, useSSRContext } from 'vue';

// app/pages/caisse/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	setup(__props) {
		return () => {};
	}
});
// app/pages/caisse/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/caisse/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var caisse_default = index_vue_vue_type_script_setup_true_lang_default;

export { caisse_default as default };
//# sourceMappingURL=caisse-CjkBCzQk.mjs.map
