import type { Metadata } from "next";
import Link from "next/link";
import { CartView } from "../components/CartView";

export const metadata: Metadata = {
  title: "Your basket",
  description: "Review your Freshcery basket before checkout.",
};

export default function CartPage() {
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="fc-container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Basket</span>
          </nav>
          <p className="fc-eyebrow">Almost dinner</p>
          <h1 className="page-hero__title">Your basket</h1>
        </div>
      </section>

      <section className="cart-page">
        <div className="fc-container">
          <CartView />
        </div>
      </section>
    </>
  );
}
