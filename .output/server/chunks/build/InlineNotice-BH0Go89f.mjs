import { defineComponent, mergeProps, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate } from 'vue/server-renderer';

// app/components/InlineNotice.vue?vue&type=script&setup=true&lang.ts
var InlineNotice_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "InlineNotice",
	__ssrInlineRender: true,
	props: {
		message: {},
		kind: { default: "info" }
	},
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.message) _push(`<p${ssrRenderAttrs(mergeProps({
				class: ["inline-notice", __props.kind],
				role: "status"
			}, _attrs))}>${ssrInterpolate(__props.message)}</p>`);
			else _push(`<!---->`);
		};
	}
});
// app/components/InlineNotice.vue
var _sfc_setup = InlineNotice_vue_vue_type_script_setup_true_lang_default.setup;
InlineNotice_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/InlineNotice.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var InlineNotice_default = Object.assign(InlineNotice_vue_vue_type_script_setup_true_lang_default, { __name: "InlineNotice" });

export { InlineNotice_default as I };
//# sourceMappingURL=InlineNotice-BH0Go89f.mjs.map
