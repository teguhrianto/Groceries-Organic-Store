<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { formatMoney, icon, products } from "@freshcery/core";
import {
  FcCartBadge,
  FcCartDrawer,
  FcProductCard,
  FcQuantityStepper,
  FcThemeToggle,
  useCart,
} from "@freshcery/vue";

const { state, setQuantity, remove, clear } = useCart();

const view = ref<"shop" | "cart">(location.hash.startsWith("#/cart") ? "cart" : "shop");
const activeCategory = ref("all");
const confirmation = ref<{ orderNumber: string; total: number } | null>(null);
const marquee = ["Farm direct", "Picked this morning", "No middlemen", "Plastic-free", "Seasonal only"];

const categories = [
  { id: "all", name: "All" },
  { id: "vegetables", name: "Vegetables" },
  { id: "fruits", name: "Fruits" },
  { id: "greens", name: "Greens" },
  { id: "bakery", name: "Bakery" },
  { id: "dairy-eggs", name: "Dairy & eggs" },
  { id: "pantry", name: "Pantry" },
];

const filtered = computed(() =>
  activeCategory.value === "all"
    ? products
    : products.filter((product) => product.category === activeCategory.value),
);

const delivery = computed(() => (state.value.amountToFreeShippingCents === 0 ? 0 : 590));
const total = computed(() => state.value.subtotalCents + delivery.value);
const progress = computed(() =>
  state.value.freeShippingThresholdCents > 0
    ? Math.min(
        100,
        Math.round((state.value.subtotalCents / state.value.freeShippingThresholdCents) * 100),
      )
    : 100,
);

function syncView(): void {
  view.value = location.hash.startsWith("#/cart") ? "cart" : "shop";
}

function go(hash: string): void {
  location.hash = hash;
}

function placeOrder(): void {
  const orderTotal = total.value;
  confirmation.value = {
    orderNumber: `FR-${Date.now().toString(36).toUpperCase()}`,
    total: orderTotal,
  };
  clear();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

onMounted(() => {
  window.addEventListener("hashchange", syncView);
  syncView();
});

onUnmounted(() => window.removeEventListener("hashchange", syncView));
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <div class="announce">
      <div class="shell announce__inner">
        <p><span class="announce__dot"></span> Harvested this morning · free delivery over $60</p>
        <p class="announce__aside">38 local growers. Zero middlemen.</p>
      </div>
    </div>
    <div class="bar">
      <div class="shell bar__inner">
        <a class="brand" href="#/" aria-label="Freshcery home">
          <img src="/brand/logo-mark.svg" width="34" height="34" alt="" />
          <span>freshcery<span class="brand__dot">.</span></span>
        </a>

        <nav class="nav" aria-label="Primary">
          <a href="#/" :class="{ 'is-active': view === 'shop' }">Shop</a>
          <a href="#/cart" :class="{ 'is-active': view === 'cart' }">Basket</a>
        </nav>

        <div class="actions">
          <FcThemeToggle />
          <FcCartBadge label="Basket" />
        </div>
      </div>
    </div>
  </header>

  <main id="main">
    <template v-if="view === 'shop'">
      <section class="hero shell">
        <div class="hero__copy">
          <p class="hero__eyebrow"><span></span> Farm-direct · organic · zero middlemen</p>
          <h1>Groceries that <em>remember</em> the soil.</h1>
          <p class="hero__lede">
            Heirloom tomatoes still warm from the glasshouse. Eggs from hens that actually go
            outside. Bread that took a day to make. From 38 growers around the region, delivered
            within 24 hours of harvest.
          </p>
          <div class="hero__actions">
            <a class="fc-btn fc-btn--lg" href="#products">
              Shop the harvest <span v-html="icon('arrow-right', 17)"></span>
            </a>
            <a class="fc-btn fc-btn--lg fc-btn--outline" href="#about">Meet the growers</a>
          </div>
          <dl class="hero__stats">
            <div><dt>Farm to door</dt><dd>24h</dd></div>
            <div><dt>Local growers</dt><dd>38</dd></div>
            <div><dt>Certified organic</dt><dd>100%</dd></div>
          </dl>
        </div>

        <div class="hero__media">
          <div class="hero__frame">
            <img src="/editorial/hero-produce.jpg" alt="A wooden table covered with freshly harvested vegetables" width="1600" height="1067" />
          </div>
          <div class="hero__sticker">
            <span class="hero__sticker-icon" v-html="icon('sun', 18)"></span>
            <span><strong>Harvested today</strong><small>In 12 baskets near you</small></span>
          </div>
          <div class="hero__stamp"><span>100%</span><small>organic</small></div>
        </div>
      </section>

      <div class="marquee" aria-hidden="true">
        <div class="marquee__track">
          <span v-for="(item, index) in marquee" :key="index">
            {{ item }} <span v-html="icon('leaf', 14)"></span>
          </span>
          <span v-for="(item, index) in marquee" :key="'copy-' + index">
            {{ item }} <span v-html="icon('leaf', 14)"></span>
          </span>
        </div>
      </div>

      <section id="products" class="products shell">
        <div class="section-head">
          <div>
            <p class="fc-eyebrow">Shop by what is good right now</p>
            <h2 class="fc-title">The weekly harvest</h2>
          </div>
          <p class="section-count">{{ filtered.length }} things</p>
        </div>

        <div class="chips" role="group" aria-label="Filter by category">
          <button
            v-for="category in categories"
            :key="category.id"
            class="fc-chip"
            :class="{ 'is-active': activeCategory === category.id }"
            type="button"
            @click="activeCategory = category.id"
          >
            {{ category.name }}
          </button>
        </div>

        <div class="product-grid">
          <FcProductCard v-for="product in filtered" :key="product.id" :product="product" />
        </div>
      </section>

      <section id="about" class="about">
        <div class="shell about__grid">
          <div class="about__media">
            <img src="/editorial/farmer-portrait.jpg" alt="Mateo Ríos, a grower at Solana Grove" width="1600" height="1600" loading="lazy" />
          </div>
          <div>
            <p class="fc-eyebrow">Meet your grower</p>
            <blockquote>“If it doesn't taste like the place it grew, what are we even doing?”</blockquote>
            <p class="about__name">Mateo Ríos</p>
            <p class="about__role">Avocados, lemons and a very opinionated compost heap.</p>
            <p class="about__body">
              Mateo took over his family's coastal grove in 2004 and has been farming it without
              synthetic inputs ever since. You will find him at the Saturday market, usually covered
              in avocado leaves.
            </p>
          </div>
        </div>
      </section>
    </template>

    <section v-else class="cart shell">
      <p class="fc-eyebrow">Almost dinner</p>
      <h1 class="cart__title">Your basket</h1>

      <div v-if="confirmation" class="confirmation">
        <span class="confirmation__icon" v-html="icon('check', 30)"></span>
        <p class="fc-eyebrow">Order confirmed</p>
        <h2>Thank you, friend.</h2>
        <p>
          Your order <strong>{{ confirmation.orderNumber }}</strong> is with the growers. We will
          email you the moment it leaves the farm.
        </p>
        <dl>
          <div><dt>Total paid</dt><dd>{{ formatMoney(confirmation.total, "USD") }}</dd></div>
          <div><dt>Delivery</dt><dd>Tomorrow, 8am – 12pm</dd></div>
        </dl>
        <div class="confirmation__actions">
          <button class="fc-btn" type="button" @click="go('#/')">Keep shopping</button>
        </div>
        <p class="confirmation__demo">This is a demo checkout. No payment was taken.</p>
      </div>

      <div v-else-if="state.lines.length === 0" class="empty">
        <span class="empty__icon" v-html="icon('basket', 30)"></span>
        <h2>Your basket is empty.</h2>
        <p>That is easily fixed. The harvest is particularly good this week.</p>
        <button class="fc-btn fc-btn--lg" type="button" @click="go('#/')">Browse the harvest</button>
      </div>

      <div v-else class="cart__layout">
        <div class="cart__lines">
          <div class="cart__head">
            <h2>{{ state.count }} {{ state.count === 1 ? "item" : "items" }}</h2>
            <a class="text-link" href="#/">Add more</a>
          </div>

          <article v-for="line in state.lines" :key="line.product.id" class="line">
            <img :src="line.product.image" alt="" width="200" height="200" />
            <div class="line__info">
              <h3>{{ line.product.name }}</h3>
              <p>{{ line.product.farmer }} · {{ line.product.unit }}</p>
              <div class="line__controls">
                <FcQuantityStepper
                  :model-value="line.quantity"
                  :min="1"
                  :max="Math.min(line.product.stock, 24)"
                  size="sm"
                  :label="`Quantity of ${line.product.name}`"
                  @update:model-value="setQuantity(line.product.id, $event)"
                />
                <button type="button" class="line__remove" @click="remove(line.product.id)">Remove</button>
              </div>
            </div>
            <p class="line__price">{{ formatMoney(line.product.priceCents * line.quantity, line.product.currency) }}</p>
          </article>
        </div>

        <aside class="summary">
          <h2>Summary</h2>
          <p class="summary__shipping">
            {{ state.amountToFreeShippingCents === 0 ? "Free delivery unlocked." : `Add ${formatMoney(state.amountToFreeShippingCents, state.currency)} for free delivery.` }}
          </p>
          <div class="fc-progress" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
            <span :style="{ width: `${progress}%` }"></span>
          </div>
          <dl class="summary__totals">
            <div><dt>Subtotal</dt><dd>{{ formatMoney(state.subtotalCents, state.currency) }}</dd></div>
            <div><dt>Delivery</dt><dd>{{ delivery === 0 ? "Free" : formatMoney(delivery, state.currency) }}</dd></div>
            <div class="summary__total"><dt>Total</dt><dd>{{ formatMoney(total, state.currency) }}</dd></div>
          </dl>
          <button class="fc-btn fc-btn--lg summary__button" type="button" @click="placeOrder">
            Place demo order <span v-html="icon('arrow-right', 17)"></span>
          </button>
          <p class="summary__note">Demo checkout. No payment is taken and no data leaves this browser.</p>
        </aside>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="shell footer__inner">
      <div>
        <a class="brand brand--light" href="#/">
          <img src="/brand/logo-mark.svg" width="38" height="38" alt="" />
          <span>freshcery<span class="brand__dot">.</span></span>
        </a>
        <p>A shorter path from the people who grow your food to the people who eat it.</p>
      </div>
      <div class="footer__links">
        <a href="#products">Shop</a>
        <a href="#about">Our farms</a>
        <a href="#/cart">Basket</a>
        <a href="https://github.com/teguhrianto/Groceries-Organic-Store">Source</a>
      </div>
      <p class="footer__note">© {{ new Date().getFullYear() }} Freshcery. A Vue 3 demo for Freshcery UI.</p>
    </div>
  </footer>

  <FcCartDrawer checkout-url="#/cart" shop-url="#/" />
</template>
