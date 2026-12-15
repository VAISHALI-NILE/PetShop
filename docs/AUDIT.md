# Pet Shop — Pre-enhancement Audit

Audited on 2026-12-09 against the code on `master` (frontend) / `master` (backend) and
the live deployment at https://pet-shop-nine-tau.vercel.app (browser-tested with
Playwright at 1440px, 768px and 375px).

## 0. Production status at the time of the audit

- **The production backend (`petshop-backend-4fxk.onrender.com`) cannot reach its
  MongoDB Atlas database.** Every query fails with
  ``Operation `products.find()` buffering timed out after 10000ms``. As a result the
  live Products page is empty and nobody can log in or sign up. This needs action in
  the MongoDB Atlas dashboard (resume the cluster / allow Render's IPs); it can't be
  fixed from code.
- **Resolution:** the backend PR moves the API from MongoDB to PostgreSQL, so it can
  run on a free Neon database. The API routes and responses are unchanged. Render only
  needs `DATABASE_URL` and `JWT_SECRET` set; the tables and the catalogue are created
  automatically on start-up. See the backend README.

## 1. Working features

- Routing between Home, Products, Cart, Profile, Login, Sign Up, Checkout (client-side).
- Vercel SPA fallback: deep links such as `/products` return the app.
- Home page static layout, hero, Highlights / Latest Updates cards (static data).
- Products page fetches `GET /product/get` and renders cards (when the DB is up).
- Product Details page renders the product passed in router state.
- Backend: sign-up with bcrypt hashing, login issuing a JWT, cart add, order create,
  order list by user.
- Mobile hamburger menu toggles.

## 2. Partially implemented

| Area | Issue |
| --- | --- |
| Cart page | Loads items, but **Subtotal / Total / Discount / Delivery are hard-coded** (`$260.00`, `$280.00`). Size column always shows "L". Remove (X) only removes from screen; the server cart is untouched. No quantity controls. "Cancel" button does nothing. |
| Checkout | Total ignores quantity; shipping hard-coded `$20`; "X" buttons in summary do nothing; **"Update Details" is a submit button inside a form → reloads the page**; State select shows "Maharashtra" but its value is `undefined`, so the address is saved as `"... undefined ..."`; no validation (empty address accepted); success message is shown even though no payment is taken; cart is not cleared after ordering. |
| Product Details | Sizes are hard-coded Small/Mid/Large and ignore `product.sizes`; size is required even for products that have none; quantity `<select>` is read-only (controlled without `onChange`); uses `alert()`; "Similar Products" are three hard-coded items unrelated to the product. |
| Profile | "Edit Details" and "Change Password" show *"coming soon"* alerts. Products in orders are often "Product Not Found" (ObjectId vs string comparison). Raw ISO dates. Log Out leaves the token in storage. |
| Home cards | Use hard-coded demo items with numeric ids → "Shop Now" opens a details page whose Add to Cart sends `productId: undefined` (400 error). Prices on Home (`$12.00`) don't match the backend (`1200`). |
| Auth | Token saved as `token` but the request helper reads `access_token`, so **no request is ever authenticated**. Nav only re-checks login on mount. |

## 3. Broken functionality

1. **Login and Sign Up post to `http://localhost:5000`** — they can never work on the deployed site.
2. **`/checkout` opened directly (or refreshed) crashes to a blank page** — `TypeError: Cannot read properties of null (reading 'map')`.
3. **`/product-details` refreshed or shared crashes** — product comes only from router state.
4. **Search boxes (desktop + mobile) do nothing.**
5. Newsletter forms (Home + footer) do nothing; footer form reloads the page.
6. Profile with no orders: the backend returns **404** for "no orders", which the request helper shows as an error popup.
7. `GET /user/:id` returns the **bcrypt password hash** to the browser.
8. The `request helper` treats any 401 by clearing storage and redirecting, but `Object.keys(errorMessage)` throws on undefined messages.
9. Backend `middleware/auth.js` uses `module.exports` in an ES-module project (would crash if imported) and is unused.
10. Backend cart total drifts: computed incrementally, and ignores discounts.

## 4. Missing functionality expected by the existing UI

- Search, category filter and sorting on Products.
- Quantity update / remove in cart persisted to the server, and a cart count in the nav.
- Order confirmation screen (only an alert, then `navigate(-1)`).
- Editing profile details and changing password (buttons exist).
- Stock and discount information (both exist in the product data but are never shown).
- 404 page for unknown routes.

## 5. Frontend improvement opportunities

- Shared API layer with a single base URL (env-configurable), consistent errors.
- Shared state for auth, cart and the product catalogue instead of per-page fetching.
- Single currency/price formatter (currently `$` strings, raw numbers and `₹`-scale prices mixed).
- Dead code: `CartCard.jsx`, unused imports, `console.log` of requests/payloads (logs user data).
- `class=` instead of `className=` on the search icons (React warning).

## 6. Responsiveness issues (measured)

| Viewport | Issue |
| --- | --- |
| 768px (tablet) | **118px horizontal overflow** on Home, Products, Login, Sign Up, Cart, Profile (search input fixed at `60vw` + nav padding). Hero headline (5rem) wraps awkwardly; About section keeps `19rem` side padding, so text becomes a narrow column. Footer columns squeezed. |
| 1024–1280px | Home card rows (3 × 20rem + 5rem gaps + padding) don't wrap → overflow on smaller laptops. |
| 375px (mobile) | **Cart page overflows by 191px** (table). Card images collapse to a narrow strip. Login/Sign Up boxes are 50% wide. Checkout inputs are fixed 20rem with 1rem margins. Mobile menu stays open after navigation. |

## 7. Performance & accessibility

- **~26 MB of images in `src/Images`; the hero alone is 7.3 MB (3704×1345 PNG)** and
  About photos are 3–3.3 MB each at ~3000×4700 px while displayed at ≤20rem tall.
- Render-blocking Google Fonts `@import` for three families (only one used) and the
  full Font Awesome CSS from a CDN for a single search icon.
- `<title>React App</title>`, default description, manifest named "Create React App Sample".
- Images without `alt` text; clickable `<div>` size boxes not keyboard-accessible;
  inputs without labels; no visible focus styles on nav search; `alert()` popups.
- External product images (gstatic) have no fallback when they fail to load.

## 8. Security (backend)

- **MongoDB connection string with username + password and the JWT secret are
  committed in source** (`dbConnect.js`, `routes/userRoute.js`). They are in git
  history, so the Atlas password and JWT secret should be **rotated** even after the
  code is fixed.
- No route checks that the caller owns the `userId` they ask for (any user's cart,
  orders and profile can be read or modified by id).
- Order total is trusted from the client.
- `cros` (typo of `cors`) is an unused third-party dependency.
