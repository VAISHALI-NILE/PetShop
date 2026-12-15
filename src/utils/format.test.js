import { formatPrice, sizeLabel, sortSizes, summarize, unitPrice } from "./format";

test("unitPrice applies the product discount", () => {
  expect(unitPrice({ price: 1200, discount: 10 })).toBe(1080);
  expect(unitPrice({ price: 999 })).toBe(999);
});

test("summarize matches the backend's cart totals", () => {
  // Same example as the backend API test: 2 x 1200 + 1 x 200, 10% off, 50 delivery
  const s = summarize([
    { product: { price: 1200, discount: 10 }, quantity: 2 },
    { product: { price: 200, discount: 10 }, quantity: 1 },
  ]);
  expect(s).toEqual({ itemCount: 3, subtotal: 2600, discount: 260, delivery: 50, total: 2390 });
  expect(summarize([]).total).toBe(0);
});

test("formatting helpers", () => {
  expect(formatPrice(1080)).toMatch(/1,080/);
  expect(sizeLabel("m")).toBe("Medium");
  expect(sizeLabel("")).toBe("—");
  expect(sortSizes(["s", "l", "m"])).toEqual(["s", "m", "l"]);
});
