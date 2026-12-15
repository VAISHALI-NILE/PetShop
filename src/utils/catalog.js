export const CATEGORIES = ["Accessories", "Clothing", "Toys", "Electronics", "Miscellaneous"];

export const SORTS = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "name-asc": "Name: A to Z",
};

const effective = (p) => (p.price || 0) * (1 - (p.discount || 0) / 100);

// Search (name, description, category), filter by category and sort.
export function filterProducts(products, { q = "", category = "", sort = "featured" } = {}) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  let list = products.filter((p) => {
    if (category && p.category !== category) return false;
    if (!terms.length) return true;
    const hay = `${p.name} ${p.description || ""} ${p.category || ""}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
  if (sort === "price-asc") list = [...list].sort((a, b) => effective(a) - effective(b));
  else if (sort === "price-desc") list = [...list].sort((a, b) => effective(b) - effective(a));
  else if (sort === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

// Up to `limit` products from the same category, topped up with others.
export function relatedProducts(products, product, limit = 3) {
  if (!product) return [];
  const others = products.filter((p) => p._id !== product._id);
  const same = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...same, ...rest].slice(0, limit);
}
