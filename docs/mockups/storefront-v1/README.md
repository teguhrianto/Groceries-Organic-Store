# Freshcery storefront — P2 direction comp

A **design proposal** for the storefront's high-trust flow, not production UI.
It covers the P2 issues found in the critique; there were no storefront P0s and
the P1s were landing-specific.

The four flows:

1. Product add state with a real basket action.
2. Checkout with required labels, free-delivery context and a summary that
   repeats address, window and payment.
3. A complete confirmation receipt: items, address, window, payment, total due
   and tracking.
4. A branded error state with recovery exits.

The comp uses GBP/UK pricing to match the existing Bristol address and phone.
That is a content decision: the current catalog is USD, so production would
need to change the catalog currency, seeded orders and delivery copy together.

Open via a local server from the repository root:

```bash
python3 -m http.server 3402
# http://localhost:3402/docs/mockups/storefront-v1/
```
