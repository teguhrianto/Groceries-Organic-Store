import {
  computed,
  defineComponent,
  h,
  inject,
  onMounted,
  onUnmounted,
  provide,
  shallowRef,
  watch,
  type App,
  type ComputedRef,
  type InjectionKey,
  type PropType,
  type Ref,
} from "vue";
import {
  cartBadgeFallback,
  defineFreshcery,
  getDefaultCart,
  productCardFallback,
  setDefaultCart,
  themeToggleFallback,
} from "@freshcery/core";
import type { CartState, CartStore, Product } from "@freshcery/core";

export const CART_KEY: InjectionKey<CartStore> = Symbol("freshcery-cart");

export function provideCart(cart: CartStore): CartStore {
  // Keep the Web Components and the composable on the same store.
  setDefaultCart(cart);
  provide(CART_KEY, cart);
  return cart;
}

export function useCartStore(): CartStore {
  return inject(CART_KEY, null) ?? getDefaultCart();
}

export interface UseCartReturn {
  cart: CartStore;
  state: Readonly<Ref<CartState>>;
  count: ComputedRef<number>;
  subtotalCents: ComputedRef<number>;
  add: (product: Product, quantity?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  increment: (productId: string, delta?: number) => void;
  clear: () => void;
}

/** Reactive cart state for a Vue component. */
export function useCart(): UseCartReturn {
  const cart = useCartStore();
  const state = shallowRef(cart.getState());
  let unsubscribe: (() => void) | undefined;

  onMounted(() => {
    state.value = cart.getState();
    unsubscribe = cart.subscribe((next) => {
      state.value = next;
    });
  });

  onUnmounted(() => unsubscribe?.());

  return {
    cart,
    state,
    count: computed(() => state.value.count),
    subtotalCents: computed(() => state.value.subtotalCents),
    add: (product, quantity) => cart.add(product, quantity),
    remove: (productId) => cart.remove(productId),
    setQuantity: (productId, quantity) => cart.setQuantity(productId, quantity),
    increment: (productId, delta) => cart.increment(productId, delta),
    clear: () => cart.clear(),
  };
}

type ProductElement = HTMLElement & { product: Product; value: number };

export const FcProductCard = defineComponent({
  name: "FcProductCard",
  props: {
    product: { type: Object as PropType<Product>, required: true },
    baseUrl: { type: String, default: "/products" },
    priority: { type: Boolean, default: false },
  },
  emits: {
    add: (_product: Product) => true,
  },
  setup(props, { attrs, emit }) {
    const element = shallowRef<ProductElement | null>(null);

    const onAdd = (event: Event) => {
      emit("add", (event as CustomEvent<{ product: Product }>).detail.product);
    };

    onMounted(() => {
      defineFreshcery();
      const node = element.value;
      if (!node) return;
      node.product = props.product;
      node.addEventListener("fc:add-to-cart", onAdd);
    });

    onUnmounted(() => {
      element.value?.removeEventListener("fc:add-to-cart", onAdd);
    });

    watch(
      () => props.product,
      (product) => {
        if (element.value) element.value.product = product;
      },
    );

    return () =>
      h("fc-product-card", {
        ...attrs,
        ref: element,
        "product-data": JSON.stringify(props.product),
        "base-url": props.baseUrl,
        priority: props.priority ? "" : undefined,
        innerHTML: productCardFallback(props.product, {
          baseUrl: props.baseUrl,
          priority: props.priority,
        }),
      });
  },
});

export const FcCartBadge = defineComponent({
  name: "FcCartBadge",
  props: {
    label: { type: String, default: "Basket" },
  },
  setup(props, { attrs }) {
    onMounted(() => defineFreshcery());
    return () =>
      h("fc-cart-badge", {
        ...attrs,
        label: props.label,
        innerHTML: cartBadgeFallback(0, props.label),
      });
  },
});

export const FcCartDrawer = defineComponent({
  name: "FcCartDrawer",
  props: {
    checkoutUrl: { type: String, default: "/checkout" },
    shopUrl: { type: String, default: "/shop" },
    baseUrl: { type: String, default: "/products" },
    locale: { type: String, default: undefined },
  },
  setup(props, { attrs }) {
    onMounted(() => defineFreshcery());
    return () =>
      h("fc-cart-drawer", {
        ...attrs,
        "checkout-url": props.checkoutUrl,
        "shop-url": props.shopUrl,
        "base-url": props.baseUrl,
        locale: props.locale,
      });
  },
});

export const FcQuantityStepper = defineComponent({
  name: "FcQuantityStepper",
  props: {
    modelValue: { type: Number, required: true },
    min: { type: Number, default: 1 },
    max: { type: Number, default: 99 },
    label: { type: String, default: "Quantity" },
    size: { type: String as PropType<"sm" | "md">, default: undefined },
  },
  emits: {
    "update:modelValue": (_value: number) => true,
    change: (_value: number) => true,
  },
  setup(props, { attrs, emit }) {
    const element = shallowRef<ProductElement | null>(null);

    const onChange = (event: Event) => {
      const value = (event as CustomEvent<{ value: number }>).detail.value;
      emit("update:modelValue", value);
      emit("change", value);
    };

    onMounted(() => {
      defineFreshcery();
      const node = element.value;
      if (!node) return;
      node.addEventListener("fc:change", onChange);
      node.value = props.modelValue;
    });

    onUnmounted(() => {
      element.value?.removeEventListener("fc:change", onChange);
    });

    watch(
      () => props.modelValue,
      (value) => {
        if (element.value && element.value.value !== value) element.value.value = value;
      },
    );

    return () =>
      h("fc-quantity-stepper", {
        ...attrs,
        ref: element,
        value: String(props.modelValue),
        min: String(props.min),
        max: String(props.max),
        label: props.label,
        size: props.size,
      });
  },
});

export const FcThemeToggle = defineComponent({
  name: "FcThemeToggle",
  setup(_props, { attrs }) {
    onMounted(() => defineFreshcery());
    return () =>
      h("fc-theme-toggle", {
        ...attrs,
        innerHTML: themeToggleFallback(),
      });
  },
});

export interface FreshceryPluginOptions {
  cart?: CartStore;
}

/** app.use(FreshceryPlugin, { cart }) */
export const FreshceryPlugin = {
  install(app: App, options: FreshceryPluginOptions = {}): void {
    if (options.cart) {
      setDefaultCart(options.cart);
      app.provide(CART_KEY, options.cart);
    }
    app.component("FcProductCard", FcProductCard);
    app.component("FcCartBadge", FcCartBadge);
    app.component("FcCartDrawer", FcCartDrawer);
    app.component("FcQuantityStepper", FcQuantityStepper);
    app.component("FcThemeToggle", FcThemeToggle);
  },
};

declare module "vue" {
  export interface GlobalComponents {
    FcProductCard: typeof FcProductCard;
    FcCartBadge: typeof FcCartBadge;
    FcCartDrawer: typeof FcCartDrawer;
    FcQuantityStepper: typeof FcQuantityStepper;
    FcThemeToggle: typeof FcThemeToggle;
  }
}
