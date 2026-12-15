// Prices from the backend are in Indian Rupees (the shop delivers within India).
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatPrice = (value) => currency.format(Number(value) || 0);

// Mirrors backend lib/pricing.js so totals shown before ordering match.
export const DELIVERY_CHARGE = 50;
const round2 = (n) => Math.round(n * 100) / 100;

export const unitPrice = (product) =>
  round2((product.price || 0) * (1 - (product.discount || 0) / 100));

export const summarize = (lines) => {
  let subtotal = 0;
  let discount = 0;
  let itemCount = 0;
  for (const { product, quantity } of lines) {
    subtotal += product.price * quantity;
    discount += (product.price - unitPrice(product)) * quantity;
    itemCount += quantity;
  }
  subtotal = round2(subtotal);
  discount = round2(discount);
  const delivery = itemCount > 0 ? DELIVERY_CHARGE : 0;
  return { itemCount, subtotal, discount, delivery, total: round2(subtotal - discount + delivery) };
};

const SIZE_LABELS = { s: "Small", m: "Medium", l: "Large", xl: "X-Large" };
const SIZE_ORDER = ["xs", "s", "m", "l", "xl", "xxl"];

export const sizeLabel = (size) =>
  size ? SIZE_LABELS[String(size).toLowerCase()] || String(size).toUpperCase() : "—";

export const sortSizes = (sizes = []) =>
  [...(sizes || [])].sort(
    (a, b) => SIZE_ORDER.indexOf(a.toLowerCase()) - SIZE_ORDER.indexOf(b.toLowerCase())
  );

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export const PAYMENT_LABELS = {
  cash: "Cash on delivery",
  upi: "UPI on delivery",
  card: "Card on delivery",
};
