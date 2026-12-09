import type { Metadata } from "next";
import { supports } from "@freshcery/core";
import { commerce } from "../../lib/commerce";
import { CheckoutView } from "../components/CheckoutView";
import { ShopifyCheckoutView } from "../components/ShopifyCheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Freshcery order. Demo checkout — no payment is taken.",
};

export default function CheckoutPage() {
  return supports(commerce, "hostedCheckout") ? <ShopifyCheckoutView /> : <CheckoutView />;
}
