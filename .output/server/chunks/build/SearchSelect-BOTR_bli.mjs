import { s as ssrRenderList$2 } from './render-list-DVh42H5X.mjs';
import { defineComponent, ref, useId, computed, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrIncludeBooleanAttr, ssrRenderAttr, ssrRenderClass, ssrInterpolate, ssrRenderComponent } from 'vue/server-renderer';
import { ChevronDown, Search } from 'lucide-vue-next';

// app/components/SearchSelect.vue?vue&type=script&setup=true&lang.ts
var SearchSelect_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "SearchSelect",
	__ssrInlineRender: true,
	props: {
		modelValue: {},
		options: {},
		ariaLabel: {},
		placeholder: { default: "Sélectionner…" },
		searchPlaceholder: { default: "Rechercher…" },
		emptyMessage: { default: "Aucun résultat." },
		disabled: {
			type: Boolean,
			default: false
		},
		searchable: {
			type: Boolean,
			default: true
		}
	},
	emits: ["update:modelValue"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const root = ref(null);
		ref(null);
		ref(null);
		const open = ref(false);
		const search = ref("");
		const activeIndex = ref(0);
		const listId = `search-select-${useId()}`;
		const selectedOption = computed(() => props.options.find((option) => option.value === props.modelValue));
		const filteredOptions = computed(() => {
			const term = search.value.trim().toLocaleLowerCase();
			if (!term) return props.options;
			return props.options.filter((option) => `${option.label} ${option.secondary ?? ""}`.toLocaleLowerCase().includes(term));
		});
		const activeOptionId = computed(() => open.value && filteredOptions.value[activeIndex.value] ? optionId(activeIndex.value) : void 0);
		watch(search, () => {
			activeIndex.value = 0;
		});
		function optionId(index) {
			return `${listId}-option-${index}`;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({
				ref_key: "root",
				ref: root,
				class: ["search-select", {
					"is-open": open.value,
					"is-disabled": __props.disabled
				}]
			}, _attrs))}><button class="search-select-trigger" type="button"${ssrIncludeBooleanAttr(__props.disabled) ? " disabled" : ""} aria-haspopup="listbox"${ssrRenderAttr("aria-expanded", open.value)}${ssrRenderAttr("aria-label", __props.ariaLabel)}><span class="${ssrRenderClass({ "search-select-placeholder": !selectedOption.value })}">${ssrInterpolate(selectedOption.value?.label ?? __props.placeholder)}</span>`);
			_push(ssrRenderComponent(unref(ChevronDown), {
				size: 16,
				class: "search-select-chevron"
			}, null, _parent));
			_push(`</button>`);
			if (open.value) {
				_push(`<div class="search-select-popover">`);
				if (__props.searchable) {
					_push(`<div class="search-select-search">`);
					_push(ssrRenderComponent(unref(Search), { size: 15 }, null, _parent));
					_push(`<input${ssrRenderAttr("value", search.value)} type="search" role="combobox" aria-autocomplete="list"${ssrRenderAttr("aria-label", __props.searchPlaceholder)}${ssrRenderAttr("aria-expanded", open.value)}${ssrRenderAttr("aria-controls", listId)}${ssrRenderAttr("aria-activedescendant", activeOptionId.value)}${ssrRenderAttr("placeholder", __props.searchPlaceholder)}></div>`);
				} else _push(`<!---->`);
				_push(`<div${ssrRenderAttr("id", listId)} class="search-select-options" role="listbox"${ssrRenderAttr("aria-label", __props.ariaLabel)}><!--[-->`);
				ssrRenderList$2(filteredOptions.value, (option, index) => {
					_push(`<button${ssrRenderAttr("id", optionId(index))} class="${ssrRenderClass([{
						"is-active": index === activeIndex.value,
						"is-selected": option.value === __props.modelValue
					}, "search-select-option"])}" type="button" role="option"${ssrRenderAttr("aria-selected", option.value === __props.modelValue)}><span>${ssrInterpolate(option.label)}</span>`);
					if (option.secondary) _push(`<small>${ssrInterpolate(option.secondary)}</small>`);
					else _push(`<!---->`);
					_push(`</button>`);
				});
				_push(`<!--]-->`);
				if (!filteredOptions.value.length) _push(`<p class="search-select-empty">${ssrInterpolate(__props.emptyMessage)}</p>`);
				else _push(`<!---->`);
				_push(`</div></div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// app/components/SearchSelect.vue
var _sfc_setup = SearchSelect_vue_vue_type_script_setup_true_lang_default.setup;
SearchSelect_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/SearchSelect.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var SearchSelect_default = Object.assign(SearchSelect_vue_vue_type_script_setup_true_lang_default, { __name: "SearchSelect" });

export { SearchSelect_default as S };
//# sourceMappingURL=SearchSelect-BOTR_bli.mjs.map
