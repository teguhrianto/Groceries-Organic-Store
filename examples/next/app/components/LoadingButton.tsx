"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel: string;
  children: ReactNode;
}

/** Shared busy button used by auth, checkout and form actions. */
export function LoadingButton({
  loading = false,
  loadingLabel,
  className,
  children,
  disabled,
  ...props
}: LoadingButtonProps) {
  return (
    <button
      {...props}
      className={`${className ?? ""}${loading ? " is-loading" : ""}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading ? (
        <>
          <span className="fc-spinner" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
