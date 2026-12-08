"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney, icon, showToast, type Product } from "@freshcery/core";
import { Button, QuantityStepper, useCart } from "@freshcery/react";

export function ProductPurchase({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { add } = useCart();
  const soldOut = product.stock < 1;
  const max = Math.max(1, Math.min(product.stock, 24));

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="purchase">
      <div className="purchase__row">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={1}
          max={max}
          label={`Quantity of ${product.name}`}
          className="purchase__stepper"
        />
        <Button
          className={`fc-btn--lg purchase__add${added ? " is-added" : ""}`}
          type="button"
          disabled={soldOut}
          onClick={() => {
            add(product, quantity);
            showToast(`${quantity} × ${product.name} added to your basket.`, { action: { label: "View basket", onClick: () => document.dispatchEvent(new CustomEvent("fc:cart-open")) } });
            setAdded(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setAdded(false), 2200);
          }}
        >
          {soldOut ? (
            "Sold out this week"
          ) : (
            <>
              <span>{added ? "Added to basket" : "Add to basket"}</span>
              <span className="purchase__add-price">
                {formatMoney(product.priceCents * quantity, product.currency)}
              </span>
              <span dangerouslySetInnerHTML={{ __html: icon(added ? "check" : "basket", 17) }} />
            </>
          )}
        </Button>
      </div>
      <p className="purchase__status" role="status" aria-live="polite">
        {added ? `${quantity} × ${product.name} added to your basket.` : ""}
      </p>
      <p className="purchase__stock">
        {soldOut
          ? "Back in the field soon."
          : product.stock < 15
            ? `Only ${product.stock} left from this week's harvest`
            : "In stock · picked to order"}
      </p>
    </div>
  );
}
