# Loomline: a checkout-UX case study

[![CI and Pages deploy](https://github.com/S-Harshni/Checkout-Experience-Optimization/actions/workflows/deploy.yml/badge.svg)](https://github.com/S-Harshni/Checkout-Experience-Optimization/actions/workflows/deploy.yml)

**Live demo:** [s-harshni.github.io/Checkout-Experience-Optimization](https://s-harshni.github.io/Checkout-Experience-Optimization/)

Loomline is a small fashion storefront built to study one thing: the path from "I like this" to "order placed". It started as a static team clone of a large Indian fashion store. This version rebuilds it as an original brand, with React and TypeScript, and fixes every checkout friction point found in an audit of the original.

It is a demo. No payment is taken, nothing ships, and card details are never stored.

![Shop page, desktop](docs/screenshots/desktop-shop.png)

| Bag (375 px) | Payment (1280 px) | Confirmation (375 px) |
|---|---|---|
| ![Bag](docs/screenshots/mobile-bag.png) | ![Payment](docs/screenshots/desktop-payment.png) | ![Confirmation](docs/screenshots/mobile-confirmation.png) |

Every screenshot in `docs/screenshots/` is captured by the Playwright suite at 375, 768 and 1280 px.

## Friction points and what changed

Each row is a problem found in the original code, and what the rebuild does instead. No conversion numbers are claimed. This project has no real traffic to measure.

| # | Original friction point | Rebuild |
|---|---|---|
| 1 | **Card number and CVV saved in `localStorage`** (`Dpayment.js`). A serious security flaw. | Card fields exist only in component state. They are checked (Luhn, expiry, CVV length by brand) and then discarded. Order history stores only a label like "Card (Visa)". An e2e test asserts that no card digits, expiry or CVV reach `localStorage` or `sessionStorage`. |
| 2 | Order ID hardcoded in the confirmation HTML. | A random ID (`LL-YYMMDD-XXXXXX`, from `crypto.getRandomValues`, with no 0/O/1/I) is generated per order and saved to order history. |
| 3 | "Remove" and "Move to wishlist" in the bag did nothing. | Both work, with an Undo toast. "Save for later" was added. |
| 4 | No size selection. Items went into the bag with no size. | Size is required. A missing size gives an inline message, not a dead button. Size can be changed in the bag. |
| 5 | Validation was `alert("Fill all the Details")` for any error. | Inline, field-level messages that say what to fix. They appear on blur, plus an error summary on submit that links to each field. Fields use `aria-invalid` and `aria-describedby`. |
| 6 | No format checks (PIN code, phone, email). | 6-digit PIN code not starting with 0. Indian mobile numbers (6-9 start, optional +91/0). Email. UPI ID format. |
| 7 | "Login" was an OTP screen made of `alert()` and a redirect. Sign-in script imported a missing file. | Removed. Checkout is guest-only: email for the receipt, no account wall. |
| 8 | Coupon field with no listed codes and no feedback. | Available coupons are listed with their minimum. Locked coupons show how much more to add. Bad codes explain why they failed. A coupon that stops qualifying after edits explains why it no longer applies. |
| 9 | Delivery fee and totals only visible late. | The same price breakdown appears in the bag, each step and the receipt. A free-delivery meter shows the gap. The COD fee is shown on the option and added to the total before review. |
| 10 | No sense of progress through checkout. | Four-step stepper (Bag, Address, Payment, Review). Completed steps are links. Review has Edit/Change links for items, address and payment. |
| 11 | Re-typing the address on every order. | Addresses are saved on the device and can be picked with one tap, edited or deleted. |
| 12 | Product images hotlinked from the original store's CDN, plus a stock photo for the success tick. | All artwork is generated SVG drawn in the app. No external images, no third-party marks. |
| 13 | No viewport meta. 211 of 228 images had no alt text. 2,200-line `index.html`. | Responsive at 375/768/1280. Semantic landmarks, skip link, focus moved to the page heading on navigation, visible focus rings, 44 px touch targets, `prefers-reduced-motion` respected. |
| 14 | Seven duplicate draft folders next to the deployed one. | Removed. One app in `src/`. |

## Features

- Browse with search, audience, category, price and size filters, and sorting. Filters live in the URL, so a filtered view can be shared.
- Product page with size picker, delivery estimate, wishlist.
- Bag: quantity stepper (max 5 per line), change size, remove with undo, save for later, move to wishlist, coupons, free-delivery meter, sticky mobile total.
- Address step: guest email, saved addresses, inline validation.
- Payment step: UPI, card or cash on delivery. Clearly labelled as a demo.
- Review step, then confirmation with a generated order ID and an estimated delivery date (4 business days, skipping Sundays).
- Order history, kept on the device.
- Bag, wishlist, addresses and orders persist in `localStorage` and sync across tabs. Stored data is validated when it loads.

## Stack

React 19, TypeScript, Vite, React Router (hash routing for GitHub Pages). Space Grotesk and Cormorant Garamond, self-hosted through Fontsource. Vitest for logic, Playwright for end-to-end. No UI framework and no CDN dependencies.

## Architecture

```mermaid
flowchart LR
  subgraph UI[src/pages + src/components]
    Shop --> Product --> Bag --> Address --> Payment --> Review --> Confirmation
  end
  subgraph State[src/state]
    Store[StoreProvider<br/>useReducer]
    Toast[ToastProvider]
  end
  subgraph Logic[src/lib, pure and unit-tested]
    cart[cart.ts]
    pricing[pricing.ts]
    coupons[coupons.ts]
    validation[validation.ts]
    orders[orders.ts]
    catalog[catalog.ts]
  end
  UI --> Store
  Store --> cart & pricing & coupons & orders
  Address & Payment --> validation
  Shop --> catalog
  Store <-->|bag, wishlist, addresses, orders| LS[(localStorage)]
  Store <-->|selected address id| SS[(sessionStorage)]
  Payment -.->|brand + last 4, in memory only| Store
```

All business rules (cart merging, pricing, coupons, validators, order IDs) are pure functions in `src/lib`. Components only render and dispatch.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5112
```

No environment variables are needed. There is no backend.

## Tests

```bash
npm test                              # Vitest: cart, pricing, coupons, validation, orders, catalog
npx playwright install chromium
npm run e2e                           # builds, serves, runs the full checkout at 375, 768 and 1280 px
SCREENSHOTS=1 npx playwright test -g "full guest"   # refresh docs/screenshots
npm run lint && npm run typecheck
```

The e2e suite covers a full card checkout (with filter, size, quantity, coupon, address and card errors on the way), a UPI error then COD order, the empty-bag guard, persistence across reload, undo, save for later and wishlist moves. It also fails on any console error.

## Deployment

`.github/workflows/deploy.yml` runs lint, type-check, unit tests, the e2e suite and the build on every push and pull request. Pushes to `master` then deploy `dist/` to GitHub Pages.

## Limitations

- No real payment, inventory or backend. The UPI option does not send a collect request.
- Order history and saved addresses live only in the browser where they were made.
- Delivery dates are a simple estimate, not a courier lookup.
- Brands, products and prices are invented.

## Credits

The original static storefront was a team project, **team8_Myntra_clone_project**, by Hariom Tripathi, Chirag Arora, Rohit Kumar Gupta, Shubham Sharma and Md Dilnawaz Alam (see [`team.txt`](team.txt)). That code has been replaced. This rebuild is not affiliated with Myntra or any retailer. Icons are drawn inline in a Lucide-like style. Fonts: Space Grotesk and Cormorant Garamond (SIL Open Font License), through Fontsource.

## Author

**S Harshni** · [Portfolio](https://s-harshni.github.io/S-Harshni/) · [LinkedIn](https://www.linkedin.com/in/ks-harshni/) · [GitHub](https://github.com/S-Harshni)
