import { icon } from "../icons.js";
import { getResolvedTheme, initTheme, toggleTheme, watchSystemTheme } from "../theme.js";
import { HTMLElementBase } from "./base.js";

/**
 * <fc-theme-toggle> — a persistent light/dark switch that respects system
 * preference until the shopper makes an explicit choice.
 */
export class FcThemeToggle extends HTMLElementBase {
  private controller?: AbortController;
  private stopWatching?: () => void;
  private documentController?: AbortController;
  private rendered = false;

  connectedCallback(): void {
    initTheme();
    this.controller?.abort();
    this.controller = new AbortController();
    this.addEventListener("click", this.handleClick, { signal: this.controller.signal });

    this.documentController?.abort();
    this.documentController = new AbortController();
    document.addEventListener("fc:theme-change", this.sync, {
      signal: this.documentController.signal,
    });
    this.stopWatching?.();
    this.stopWatching = watchSystemTheme(this.sync);

    if (!this.rendered) {
      this.innerHTML = `<button class="fc-theme-toggle" type="button"></button>`;
      this.rendered = true;
    }
    this.sync();
  }

  disconnectedCallback(): void {
    this.controller?.abort();
    this.documentController?.abort();
    this.stopWatching?.();
  }

  private handleClick = (): void => {
    toggleTheme();
    this.sync();
  };

  private sync = (): void => {
    if (!this.rendered) return;
    const button = this.querySelector<HTMLButtonElement>(".fc-theme-toggle");
    if (!button) return;
    const dark = getResolvedTheme() === "dark";
    const next = dark ? "light" : "dark";
    button.setAttribute("aria-label", `Switch to ${next} theme`);
    button.title = `Switch to ${next} theme`;
    button.innerHTML = icon(dark ? "sun" : "moon", 18);
  };
}
