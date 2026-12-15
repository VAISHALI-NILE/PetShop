# Little Paws Pet Shop: Frontend

React storefront for the Little Paws pet shop: browse and search pet products,
add them to a cart, place pay-on-delivery orders and manage your account.

- Live site: https://pet-shop-nine-tau.vercel.app/
- Backend API: [PetShop-backend](https://github.com/VAISHALI-NILE/PetShop-backend) (Express + PostgreSQL on a free [Neon](https://neon.tech) database, deployed on Render)

![Home page](docs/screenshots/desktop-home.jpg)

## Features

| Area | What works |
| --- | --- |
| Product discovery | Catalogue from the API, search from the nav bar (name, description, category), category filter, sorting (price, name), result counts, empty state. Filters live in the URL, so results can be shared. |
| Product details | Shareable `/product/:id` pages, discount and original price, stock status, the product's real sizes, quantity limited by stock, related products from the same category. |
| Cart | Server-side cart per account: add, change quantity, remove, size-aware lines. Subtotal, discount, delivery and total come from the server. Cart count shows in the nav. |
| Checkout | Uses the cart or a single "Buy Now" item. Address validation (6-digit PIN), payment preference, order confirmation page. **No online payment is taken.** Orders are pay-on-delivery and the UI says so. |
| Account | Sign up (auto login), login with return to the page you came from, edit details, change password, order history with cancel for pending orders, log out. Expired sessions log out with a message. |
| Newsletter | Home and footer forms subscribe through the API. |
| Resilience | If the API is unreachable, a clearly labelled **demo catalogue** is shown for browsing, and buying is disabled. Loading and error states throughout. Broken product photos fall back to an on-brand placeholder. |

## Design

The original visual identity is preserved: palette, Sour Gummy typeface, nav blocks,
cards, offset-shadow forms and section rhythm. See
[docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) for the documented tokens and rules, and
[docs/AUDIT.md](docs/AUDIT.md) for the pre-enhancement audit.

| Before → after (desktop) | Before → after (tablet) |
| --- | --- |
| ![](docs/screenshots/before-after-desktop-home.jpg) | ![](docs/screenshots/before-after-tablet-home.jpg) |

More screenshots are in [docs/screenshots](docs/screenshots).

## Tech

- React 18 + React Router 6 (Create React App), axios, SweetAlert2.
- State: small React contexts in `src/context`: `AuthContext` (token/session),
  `CatalogContext` (products and demo fallback), `CartContext` (server cart).
- API calls go through `src/utils/api.js` (auth header, user-safe error messages,
  session-expiry handling). Endpoints are in `src/utils/url.js`.
- Pages other than Home are code-split with `React.lazy`.

```
src/
  components/        pages and UI (original component names kept)
    common/          Layout, StatusMessage, ProductImage, Price, RequireAuth, ...
    style/           original stylesheets + Common.css / OrderConfirmation.css
  context/           Auth, Catalog, Cart providers
  data/demoProducts.js   labelled demo catalogue (used only when the API is down)
  utils/             api client, endpoints, price/format helpers, catalogue filtering
```

## Getting started

```bash
npm install
```

```bash
npm start
```

The app talks to the Render backend by default. To use another API (for example a
local backend on port 5000), copy `.env.example` to `.env.local` and set:

```
REACT_APP_API_URL=http://localhost:5000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Dev server on http://localhost:3000 |
| `npm run build` | Production build in `build/` |
| `npm test` | Unit and component tests (Jest + Testing Library) |

`CI=true npm run build` also fails on any ESLint warning, which is how linting is checked.
`docs/e2e-flows.js` contains the Playwright end-to-end journeys used to verify the
shop against a local backend.

## Deployment

Deployed on Vercel with the default Create React App settings (no `vercel.json`
needed; client-side routes fall back to `index.html`). Optionally set
`REACT_APP_API_URL` in the Vercel project settings.

## Known limitations

- No online payment gateway: orders are recorded as pay-on-delivery.
- Delivery is limited to the three states the original form offered (Maharashtra, Goa, Delhi).
- Some product photo URLs in the database no longer work; those products show a placeholder until new images are added.
- The About Us text is still placeholder (lorem ipsum) copy, and the footer info links and social icons have no destinations yet.
