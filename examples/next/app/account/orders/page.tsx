import type { Metadata } from "next";
import { AccountShell } from "../../components/AccountShell";
import { OrdersView } from "../../components/OrdersView";

export const metadata: Metadata = {
  title: "Orders & tracking",
  description: "Every Freshcery order, with live delivery tracking.",
};

export default function OrdersPage() {
  return (
    <AccountShell
      active="orders"
      eyebrow="Your account"
      title="Orders & tracking"
      description="Follow a crate from the field to your door, or look back at what you loved."
    >
      <OrdersView />
    </AccountShell>
  );
}
