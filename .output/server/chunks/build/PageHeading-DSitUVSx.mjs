import { defineComponent, mergeProps, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderSlot } from 'vue/server-renderer';

// app/components/PageHeading.vue?vue&type=script&setup=true&lang.ts
var PageHeading_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "PageHeading",
	__ssrInlineRender: true,
	props: {
		title: {},
		subtitle: {},
		eyebrow: { default: "Gestion commerciale" }
	},
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "page-heading" }, _attrs))}><div>`);
			if (__props.eyebrow) _push(`<p class="eyebrow">${ssrInterpolate(__props.eyebrow)}</p>`);
			else _push(`<!---->`);
			_push(`<h1>${ssrInterpolate(__props.title)}</h1><p class="subtitle">${ssrInterpolate(__props.subtitle)}</p></div>`);
			if (_ctx.$slots.actions) {
				_push(`<div class="page-actions">`);
				ssrRenderSlot(_ctx.$slots, "actions", {}, null, _push, _parent);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/PageHeading.vue
var _sfc_setup = PageHeading_vue_vue_type_script_setup_true_lang_default.setup;
PageHeading_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PageHeading.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var PageHeading_default = Object.assign(PageHeading_vue_vue_type_script_setup_true_lang_default, { __name: "PageHeading" });

export { PageHeading_default as P };
//# sourceMappingURL=PageHeading-DSitUVSx.mjs.map
