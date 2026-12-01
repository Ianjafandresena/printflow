import { defineComponent, useModel, ref, mergeProps, unref, mergeModels, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrGetDynamicModelProps, ssrRenderAttr, ssrRenderComponent } from 'vue/server-renderer';
import { EyeOff, Eye } from 'lucide-vue-next';

// app/components/PasswordInput.vue?vue&type=script&setup=true&lang.ts
var PasswordInput_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	inheritAttrs: false,
	__name: "PasswordInput",
	__ssrInlineRender: true,
	props: /*@__PURE__*/ mergeModels({
		id: {},
		autocomplete: {},
		minlength: {},
		maxlength: {},
		placeholder: {},
		required: {
			type: Boolean,
			default: false
		}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const password = useModel(__props, "modelValue");
		const isVisible = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			let _temp0;
			_push(`<span${ssrRenderAttrs(mergeProps({ class: "password-input-wrap" }, _attrs))}><input${ssrRenderAttrs((_temp0 = mergeProps(_ctx.$attrs, {
				id: __props.id,
				class: "password-input-field",
				type: unref(isVisible) ? "text" : "password",
				autocomplete: __props.autocomplete,
				minlength: __props.minlength,
				maxlength: __props.maxlength,
				placeholder: __props.placeholder,
				required: __props.required
			}), mergeProps(_temp0, ssrGetDynamicModelProps(_temp0, password.value))))}><button class="password-toggle-button" type="button"${ssrRenderAttr("aria-label", unref(isVisible) ? "Masquer le mot de passe" : "Afficher le mot de passe")}${ssrRenderAttr("aria-pressed", unref(isVisible))}${ssrRenderAttr("title", unref(isVisible) ? "Masquer le mot de passe" : "Afficher le mot de passe")}>`);
			if (unref(isVisible)) _push(ssrRenderComponent(unref(EyeOff), {
				size: 17,
				"aria-hidden": "true"
			}, null, _parent));
			else _push(ssrRenderComponent(unref(Eye), {
				size: 17,
				"aria-hidden": "true"
			}, null, _parent));
			_push(`</button></span>`);
		};
	}
});
// app/components/PasswordInput.vue
var _sfc_setup = PasswordInput_vue_vue_type_script_setup_true_lang_default.setup;
PasswordInput_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PasswordInput.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var PasswordInput_default = Object.assign(PasswordInput_vue_vue_type_script_setup_true_lang_default, { __name: "PasswordInput" });

export { PasswordInput_default as P };
//# sourceMappingURL=PasswordInput-CD2-d5d1.mjs.map
