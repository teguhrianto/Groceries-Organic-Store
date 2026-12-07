import { NextResponse } from "next/server";
import { orderStore } from "../../../../lib/order-store";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const order = orderStore.get(id);
  if (!order) {
    return NextResponse.json({ message: "Order not found." }, { status: 404 });
  }
  return NextResponse.json(order);
}
