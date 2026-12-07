import type { Metadata } from "next";
import { AccountShell } from "../components/AccountShell";
import { DashboardView } from "../components/DashboardView";

export const metadata: Metadata = {
  title: "Your account",
  description: "Your Freshcery dashboard: next delivery, orders and saved details.",
};

export default function AccountPage() {
  return (
    <AccountShell
      active="overview"
      eyebrow="Your account"
      title="Account overview"
      description="Your next crate, recent orders and the details we use to get it to you."
    >
      <DashboardView />
    </AccountShell>
  );
}
