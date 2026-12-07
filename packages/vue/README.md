# @freshcery/vue

Vue 3 bindings for [Freshcery UI](https://github.com/teguhrianto/Groceries-Organic-Store).

```bash
pnpm add @freshcery/vue @freshcery/core @freshcery/tokens vue
```

## Usage

```ts
import { createApp } from "vue";
import { FreshceryPlugin } from "@freshcery/vue";
import App from "./App.vue";

createApp(App).use(FreshceryPlugin).mount("#app");
```

```vue
<script setup lang="ts">
import { FcProductCard, FcQuantityStepper, FcCartBadge, FcCartDrawer, useCart } from "@freshcery/vue";

const { state, add, remove, setQuantity, clear } = useCart();
</script>

<template>
  <FcCartBadge label="Basket" />
  <FcProductCard :product="product" />
  <FcQuantityStepper v-model="quantity" :min="1" :max="12" />
  <FcCartDrawer checkout-url="/checkout" shop-url="/shop" />
</template>
```

`FreshceryPlugin` accepts `{ cart }`; it sets the shared store so the Web
Components and `useCart()` stay in sync. `useCart()` returns `state` (shallow
ref), `count`, `subtotalCents`, `cart` and the cart actions. Components are render-function components, so no SFC build step
is required by the package.

Requires Vue 3.4+. MIT licensed.
