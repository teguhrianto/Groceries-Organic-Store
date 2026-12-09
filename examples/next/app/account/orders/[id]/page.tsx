import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supports } from "@freshcery/core";
import { commerce } from "../../../../lib/commerce";
import { AccountShell } from "../../../components/AccountShell";
import { OrderDetailView } from "../../../components/OrderDetailView";

export const metadata: Metadata = {
  title: "Order details",
  description: "Track your Freshcery delivery and review the contents of your crate.",
};

type Params = Promise<{ id: string }>;

export default async function OrderDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  if (!supports(commerce, "orders")) notFound();
  return (
    <AccountShell
      active="orders"
      eyebrow="Order tracking"
      title="Order details"
      description="Live status, the route, the driver and everything in the crate."
    >
      <OrderDetailView id={id} />
    </AccountShell>
  );
}
