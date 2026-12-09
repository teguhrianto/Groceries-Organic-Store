import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supports } from "@freshcery/core";
import { commerce } from "../../../lib/commerce";
import { AccountShell } from "../../components/AccountShell";
import { OrdersView } from "../../components/OrdersView";

export const metadata: Metadata = {
  title: "Orders & tracking",
  description: "Every Freshcery order, with live delivery tracking.",
};

export default function OrdersPage() {
  if (!supports(commerce, "orders")) notFound();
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
