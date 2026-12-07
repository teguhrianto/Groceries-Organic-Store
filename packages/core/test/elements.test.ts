// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCart, setDefaultCart } from "../src/cart.js";
import { products } from "../src/catalog.js";
import { defineFreshcery } from "../src/define.js";

const tomato = products[0]!;

beforeEach(() => {
  defineFreshcery();
  setDefaultCart(createCart({ storage: null }));
  document.body.innerHTML = "";
});

describe("<fc-product-card>", () => {
  it("hydrates from the product-data attribute and adds to the cart", () => {
    const element = document.createElement("fc-product-card");
    element.setAttribute("product-data", JSON.stringify(tomato));
    document.body.append(element);

    expect(element.querySelector(".fc-card__title")?.textContent).toContain("Heirloom Tomatoes");

    const onAdd = vi.fn();
    element.addEventListener("fc:add-to-cart", onAdd);
    element.querySelector<HTMLButtonElement>("[data-fc-add]")?.click();

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect((onAdd.mock.calls[0]?.[0] as CustomEvent).detail.product.id).toBe(tomato.id);
    expect(element.querySelector<HTMLElement>(".fc-add__text")?.textContent).toBe("Added");
  });

  it("supports the product property for framework adapters", () => {
    const element = document.createElement("fc-product-card") as HTMLElement & {
      product: typeof tomato;
    };
    document.body.append(element);
    element.product = tomato;
    expect(element.querySelector(".fc-card__title")).not.toBeNull();
  });
});

describe("<fc-quantity-stepper>", () => {
  it("accepts min/max/step as writable properties", () => {
    const element = document.createElement("fc-quantity-stepper") as HTMLElement & {
      min: number;
      max: number;
      step: number;
    };
    document.body.append(element);
    element.min = 2;
    element.max = 5;
    element.step = 2;
    expect(element.getAttribute("min")).toBe("2");
    expect(element.getAttribute("max")).toBe("5");
    expect(element.getAttribute("step")).toBe("2");
    expect(element.min).toBe(2);
    expect(element.max).toBe(5);
  });

  it("clamps to min/max and emits fc:change", () => {
    const element = document.createElement("fc-quantity-stepper");
    element.setAttribute("value", "2");
    element.setAttribute("min", "1");
    element.setAttribute("max", "3");
    document.body.append(element);

    const onChange = vi.fn();
    element.addEventListener("fc:change", onChange);
    const plus = element.querySelector<HTMLButtonElement>('[data-fc-step="1"]');
    plus?.click();
    plus?.click();

    expect((element as HTMLElement & { value: number }).value).toBe(3);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(plus?.disabled).toBe(true);
  });
});

describe("<fc-cart-badge>", () => {
  it("shows the live count and opens the drawer", () => {
    const cart = createCart({ storage: null });
    setDefaultCart(cart);
    cart.add(tomato, 2);

    const badge = document.createElement("fc-cart-badge");
    document.body.append(badge);
    cart.add(tomato);

    expect(badge.querySelector(".fc-cart-badge__count")?.textContent).toBe("3");

    const onOpen = vi.fn();
    document.addEventListener("fc:cart-open", onOpen);
    badge.querySelector<HTMLButtonElement>(".fc-cart-badge")?.click();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("<fc-cart-drawer>", () => {
  it("opens on fc:cart-open, shows lines and closes on Escape", () => {
    const cart = createCart({ storage: null });
    setDefaultCart(cart);
    cart.add(tomato);
    const drawer = document.createElement("fc-cart-drawer");
    document.body.append(drawer);

    document.dispatchEvent(new CustomEvent("fc:cart-open"));
    expect(drawer.hasAttribute("open")).toBe(true);
    expect(drawer.querySelector(".fc-drawer.is-open")).not.toBeNull();
    expect(drawer.textContent).toContain("Heirloom Tomatoes");

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(drawer.hasAttribute("open")).toBe(false);
  });

  it("removes a line when Remove is clicked", () => {
    const cart = createCart({ storage: null });
    setDefaultCart(cart);
    cart.add(tomato);
    const drawer = document.createElement("fc-cart-drawer");
    drawer.setAttribute("open", "");
    document.body.append(drawer);

    drawer.querySelector<HTMLButtonElement>('[data-fc-action="remove"]')?.click();
    expect(cart.getState().count).toBe(0);
  });
});

describe("<fc-theme-toggle>", () => {
  it("switches between light and dark", () => {
    const toggle = document.createElement("fc-theme-toggle");
    document.body.append(toggle);
    const button = toggle.querySelector<HTMLButtonElement>(".fc-theme-toggle");
    expect(button).not.toBeNull();
    button?.click();
    expect(["light", "dark"]).toContain(document.documentElement.dataset.theme);
    const first = document.documentElement.dataset.theme;
    button?.click();
    expect(document.documentElement.dataset.theme).not.toBe(first);
  });
});
