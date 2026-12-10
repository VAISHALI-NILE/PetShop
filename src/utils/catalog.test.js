import { filterProducts, relatedProducts } from "./catalog";
import { demoProducts } from "../data/demoProducts";

describe("filterProducts", () => {
  test("searches name, description and category (all words must match)", () => {
    expect(filterProducts(demoProducts, { q: "collar" }).map((p) => p.name)).toEqual(["Dog Collar"]);
    expect(filterProducts(demoProducts, { q: "cat toy" }).map((p) => p.name)).toEqual(
      expect.arrayContaining(["Cat Tunnel Toy", "Catnip Toy"])
    );
    expect(filterProducts(demoProducts, { q: "zzz" })).toHaveLength(0);
  });

  test("filters by category", () => {
    const toys = filterProducts(demoProducts, { category: "Toys" });
    expect(toys.length).toBeGreaterThan(0);
    expect(toys.every((p) => p.category === "Toys")).toBe(true);
  });

  test("sorts by price and name", () => {
    const asc = filterProducts(demoProducts, { sort: "price-asc" }).map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = filterProducts(demoProducts, { sort: "price-desc" }).map((p) => p.price);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
    const names = filterProducts(demoProducts, { sort: "name-asc" }).map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});

test("relatedProducts prefers the same category and excludes the product", () => {
  const collar = demoProducts.find((p) => p.name === "Dog Collar");
  const related = relatedProducts(demoProducts, collar, 3);
  expect(related).toHaveLength(3);
  expect(related).not.toContain(collar);
  expect(related.every((p) => p.category === collar.category)).toBe(true);
});
