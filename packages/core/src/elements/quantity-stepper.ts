import { icon } from "../icons.js";
import { HTMLElementBase } from "./base.js";

function toInt(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * <fc-quantity-stepper value="1" min="1" max="24" label="Quantity">
 *
 * A controlled-friendly stepper that emits `fc:change` with `{ value }`.
 */
export class FcQuantityStepper extends HTMLElementBase {
  static observedAttributes = ["value", "min", "max", "step", "label", "size", "disabled"];

  private current = 1;
  private rendered = false;
  private hasValueProperty = false;
  private controller?: AbortController;

  get value(): number {
    return this.current;
  }

  set value(value: number) {
    this.hasValueProperty = true;
    this.current = this.clamp(value);
    if (this.rendered) this.sync();
  }

  get min(): number {
    return toInt(this.getAttribute("min"), 1);
  }

  get max(): number {
    return Math.max(this.min, toInt(this.getAttribute("max"), 99));
  }

  get step(): number {
    return Math.max(1, toInt(this.getAttribute("step"), 1));
  }

  // React and other adapters assign these as element properties. Keep them
  // writable so custom-element property assignment cannot hit a getter-only
  // accessor at runtime.
  set min(value: number | string) {
    this.setAttribute("min", String(value));
  }

  set max(value: number | string) {
    this.setAttribute("max", String(value));
  }

  set step(value: number | string) {
    this.setAttribute("step", String(value));
  }

  connectedCallback(): void {
    if (!this.hasValueProperty) {
      this.current = this.clamp(toInt(this.getAttribute("value"), 1));
    }
    this.controller?.abort();
    this.controller = new AbortController();
    const serverMarkup = this.querySelector(".fc-stepper");
    if (serverMarkup) {
      // The React adapter ships this fallback in SSR. Hydrate it in place so
      // custom-element upgrade does not replace DOM before React hydration.
      this.rendered = true;
    } else {
      this.render();
    }
    this.addEventListener("click", this.handleClick, { signal: this.controller.signal });
    this.addEventListener("change", this.handleInput, { signal: this.controller.signal });
  }

  disconnectedCallback(): void {
    this.controller?.abort();
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.rendered) return;
    if (name === "value") {
      this.current = this.clamp(toInt(value, this.current));
      this.sync();
      return;
    }
    if (name === "min" || name === "max" || name === "step" || name === "label" || name === "size" || name === "disabled") {
      this.render();
    }
  }

  private clamp(value: number): number {
    if (!Number.isFinite(value)) return this.min;
    return Math.min(Math.max(Math.round(value), this.min), this.max);
  }

  private get isDisabled(): boolean {
    return this.hasAttribute("disabled");
  }

  private render(): void {
    const label = this.getAttribute("label") ?? "Quantity";
    const small = this.getAttribute("size") === "sm";
    this.rendered = true;
    this.innerHTML = `<div class="fc-stepper${small ? " fc-stepper--sm" : ""}" role="group" aria-label="${label}">
      <button type="button" data-fc-step="-1" aria-label="Decrease ${label.toLowerCase()}" ${
        this.isDisabled || this.current <= this.min ? "disabled" : ""
      }>${icon("minus", 16)}</button>
      <input type="number" inputmode="numeric" pattern="[0-9]*" value="${this.current}" min="${this.min}" max="${this.max}" step="${this.step}" aria-label="${label}" ${
        this.isDisabled ? "disabled" : ""
      }>
      <button type="button" data-fc-step="1" aria-label="Increase ${label.toLowerCase()}" ${
        this.isDisabled || this.current >= this.max ? "disabled" : ""
      }>${icon("plus", 16)}</button>
    </div>`;
  }

  private sync(): void {
    const input = this.querySelector<HTMLInputElement>("input");
    const buttons = this.querySelectorAll<HTMLButtonElement>("[data-fc-step]");
    if (input) {
      input.value = String(this.current);
      input.min = String(this.min);
      input.max = String(this.max);
      input.disabled = this.isDisabled;
    }
    if (buttons[0]) buttons[0].disabled = this.isDisabled || this.current <= this.min;
    if (buttons[1]) buttons[1].disabled = this.isDisabled || this.current >= this.max;
  }

  private setValue(value: number): void {
    const next = this.clamp(value);
    if (next === this.current) {
      this.sync();
      return;
    }
    this.current = next;
    this.sync();
    this.dispatchEvent(
      new CustomEvent<{ value: number }>("fc:change", {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    const button = target?.closest<HTMLButtonElement>("[data-fc-step]");
    if (!button || button.disabled || this.isDisabled) return;
    const direction = button.dataset.fcStep === "-1" ? -1 : 1;
    this.setValue(this.current + direction * this.step);
  };

  private handleInput = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (input.tagName !== "INPUT") return;
    this.setValue(toInt(input.value, this.current));
  };
}
