# Pet Shop ("Little Paws") — Existing Design System

This document records the visual language of the original site **as it was before
the enhancement work**. Every change on `feature/pet-shop-enhancement` is expected
to reuse these tokens and patterns rather than introduce new ones.

## Brand

- Name / logo: "Little Paws" line-art dog & cat logo (`src/Images/Logo/1.png`).
- Tone: warm, playful, handmade. Paw-print accents (`src/Images/paws.png`) sit next
  to headings ("Buy Something Pawsome 🐾", "Subscribe to our newsletter 🐾", About Us).
- Signature imagery: the peeking dog on the hero, peeking cat on Login,
  standing cat on Sign Up, two portrait photos in About Us.

## Colour palette

| Token (CSS var added in `App.css`) | Value | Where it is used originally |
| --- | --- | --- |
| `--brown` | `#492710` | Primary: nav link blocks, primary buttons, headings, card text |
| `--sand` | `#e4d5b8` | Nav search bar, table headers, social icon discs, checkout summary, footer link text |
| `--cream` | `#fff8f2` | Hero background, About section, footer mailing-list panel |
| `--caramel` | `#b48362` | Product-details accent: title, size boxes, Add/Buy buttons |
| `--price-green` | `green` | Prices on product cards |
| `--muted` | `rgb(91, 87, 87)` / `#777` | Secondary links and captions |
| white | `#fff` | Page background, text on brown |

No other hues are introduced by the enhancement. Error text reuses a muted red
(`#b3261e`) only for validation messages, which previously had no styling.

## Typography

- One font family across the whole UI: **Sour Gummy** (Google Fonts), applied with
  `* { font-family: "Sour Gummy", sans-serif; }`.
- Hero headline: 5rem / weight 900 / brown.
- Section headings (`h1`): centred, brown.
- Card titles `h2`, body copy default size.
- The original stylesheet also imported Barlow Condensed and Roboto, but neither
  was referenced; they are dropped to save a render-blocking download. Sour Gummy is unchanged.

## Layout patterns

- **Nav bar** (desktop): three blocks in a 3rem-high strip — brown left block
  (Home, Products), sand centre block with a borderless search field, brown right
  block (Cart, Profile / Log In). On ≤500px it becomes a sand strip with a brown
  ☰ hamburger + search; the menu opens as a brown panel.
- **Hero**: cream full-height band, centred headline with paw, wide dog image.
- **Product card**: 20rem wide, square image on top, brown title, green price,
  black description, small outlined "Shop Now" button (1px brown border, transparent).
- **Section rhythm**: Highlights → `<hr>` → newsletter → `<hr>` → Latest Updates →
  cream About Us → `<hr>` → footer.
- **Forms (Login / Sign Up)**: centred white box with a hard offset shadow
  (`box-shadow: 3px 5px 5px 2px`), full-width inputs, brown submit button,
  grey text link underneath, illustration.
- **Tables (Cart, Order history)**: full-width, sand header row, thin grey row dividers.
- **Cart totals**: two bordered boxes (Discount/Delivery, Subtotal/Total).
- **Buttons**:
  - Primary: solid brown, white text, square corners (cart Checkout, nav, subscribe).
  - Secondary: transparent with 1px brown border (Cancel, Shop Now).
  - Product details: caramel solid "Buy Now" and caramel outline "Add To Cart", 10px radius.
  - Profile: brown, 4px radius.
- **Footer**: logo + round sand social icons, two link columns in sand text,
  cream "Sign Up For Our Mailing List" panel, grey copyright line.

## Motion

- `transition: 0.3s` on size boxes, Buy Now and Place Order hover states.
- Size box hover lifts its shadow. These are preserved; new hover/focus states use the same 0.3s timing.

## Rules for the enhancement

1. Reuse the colours above; no new brand colours or gradients.
2. Keep Sour Gummy everywhere.
3. Keep every existing section, image and component identity (nav blocks, card
   shape, outlined Shop Now, offset-shadow form boxes, sand table headers).
4. New UI that is needed for functionality (search filters, quantity steppers,
   status messages, empty states) is built from these same primitives:
   brown/caramel buttons, sand surfaces, cream panels.
5. Responsive fixes change sizes and wrapping only, not the look.
