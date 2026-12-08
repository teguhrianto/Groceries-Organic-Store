import type { Metadata } from "next";
import { CheckoutView } from "../components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Freshcery order. Demo checkout — no payment is taken.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
