export type ToastTone = "success" | "error" | "info";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  tone?: ToastTone;
  /** Time before auto-dismiss, in ms. Defaults to 3200. */
  duration?: number;
  action?: ToastAction;
}

let host: HTMLElement | null = null;

function ensureHost(): HTMLElement {
  if (host?.isConnected) return host;
  host = document.createElement("div");
  host.className = "fc-toasts";
  host.dataset.fcToasts = "";
  host.setAttribute("aria-label", "Notifications");
  host.setAttribute("aria-live", "polite");
  host.setAttribute("aria-relevant", "additions");
  document.body.append(host);
  return host;
}

/**
 * Small, dependency-free toast used across the examples and components.
 *
 * The host is created lazily on the client, so calling this during SSR is a
 * no-op. Consumers may style it with the tokens in `styles.css`.
 */
export function showToast(message: string, options: ToastOptions = {}): void {
  if (typeof document === "undefined" || !document.body) return;

  const tone = options.tone ?? "success";
  const duration = options.duration ?? 3200;
  const region = ensureHost();

  const toast = document.createElement("div");
  toast.className = `fc-toast fc-toast--${tone}`;
  toast.setAttribute("role", tone === "error" ? "alert" : "status");
  toast.setAttribute("aria-atomic", "true");

  const marker = document.createElement("span");
  marker.className = "fc-toast__marker";
  marker.setAttribute("aria-hidden", "true");
  marker.textContent = tone === "error" ? "!" : tone === "info" ? "i" : "✓";

  const copy = document.createElement("span");
  copy.className = "fc-toast__copy";
  copy.textContent = message;

  const action = options.action
    ? document.createElement("button")
    : null;
  if (action && options.action) {
    action.className = "fc-toast__action";
    action.type = "button";
    action.textContent = options.action.label;
  }

  const close = document.createElement("button");
  close.className = "fc-toast__close";
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss notification");
  close.textContent = "×";

  toast.append(marker, copy);
  if (action) toast.append(action);
  toast.append(close);
  region.append(toast);
  const reveal = () => toast.classList.add("is-visible");
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(reveal);
  else setTimeout(reveal, 0);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let removed = false;

  const dismiss = () => {
    if (removed) return;
    removed = true;
    if (timer) clearTimeout(timer);
    toast.classList.remove("is-visible");
    window.setTimeout(() => toast.remove(), 240);
  };

  const schedule = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(dismiss, duration);
  };

  close.addEventListener("click", dismiss);
  action?.addEventListener("click", () => {
    options.action?.onClick();
    dismiss();
  });
  toast.addEventListener("mouseenter", () => {
    if (timer) clearTimeout(timer);
  });
  toast.addEventListener("mouseleave", schedule);
  schedule();
}
