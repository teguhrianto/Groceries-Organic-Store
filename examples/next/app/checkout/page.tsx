import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutView } from "../components/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Freshcery order. Demo checkout — no payment is taken.",
};

export default function CheckoutPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/cart">Basket</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Checkout</span>
          </nav>
          <p className="fc-eyebrow">Last step</p>
          <h1 className="page-hero__title">Checkout</h1>
        </div>
      </section>

      <section className="checkout-page">
        <div className="fc-container">
          <CheckoutView />
        </div>
      </section>
    </>
  );
}
