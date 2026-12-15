# Paradise Nursery

A plant shop built with React, Vite, and Redux Toolkit. Shoppers browse five plant categories, add plants to a cart, and check out with a shipping address. Orders are pay-on-delivery. Placing an order emails a receipt through the Mail app on this Mac.

This started as the IBM *Developing Front-End Apps with React* shopping-cart project and adds a checkout form plus the receipt email.

## Features

- Landing page with an About section, then the shop
- Catalog grouped into Air Purifying, Aromatic Fragrant, Insect Repellent, Medicinal, and Low Maintenance plants
- Cart stored in Redux: add a plant, change quantity, remove a line, and see the item count and total
- Checkout form for name, email, street, city, state, and ZIP, with validation before the order is sent
- Order confirmation with an id, line items, total, and shipping address
- Receipt email sent from the iCloud account already set up in Mail

No card is charged.

## Run it

Node.js 18 or newer, on macOS if you want the receipt email.

```bash
npm install
npm run dev
```

Open [http://localhost:5173/shoppingreact](http://localhost:5173/shoppingreact). The app is served under `/shoppingreact`.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload and the receipt API |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Build, then serve it (the terminal shows the local URL) |
| `npm run lint` | ESLint on `.js` and `.jsx` files |

## Receipt email

Checkout posts the order to `/api/order-receipt`. A Vite plugin on the dev and preview servers accepts that request only from this computer, then `server/sendReceipt.js` sends the message with `osascript` and Mail.

Before the first order:

1. Open Mail and confirm an account can send (the error text refers to the iCloud account in Mail).
2. Place an order. macOS may ask to let the terminal or Node control Mail. Allow it under **System Settings → Privacy & Security → Automation**.

If Mail blocks the send, the checkout page stays on the form and shows the error. The cart is cleared only after Mail accepts the message.

`npm run build` by itself does not send mail. Use `npm run dev` or `npm run preview` on this Mac.

## Project layout

```
src/App.jsx            Landing page and shop toggle
src/AboutUs.jsx        About copy
src/ProductList.jsx    Catalog, add-to-cart, cart count
src/CartItem.jsx       Cart lines and the checkout entry
src/Checkout.jsx       Shipping form and order confirmation
src/CartSlice.jsx      Redux cart: add, remove, update quantity, clear
src/store.js           Redux store
server/sendReceipt.js  Validates the order and sends it through Mail
vite.config.js         Base path and the /api/order-receipt plugin
```
