import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Card } from "./Card";
import "./style/Products.css";
import "./style/Common.css";
import { useCatalog } from "../context/CatalogContext";
import { CATEGORIES, SORTS, filterProducts } from "../utils/catalog";
import StatusMessage from "./common/StatusMessage";
import DemoBanner from "./common/DemoBanner";

const Products = () => {
  const { products, status } = useCatalog();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "featured";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && !(key === "sort" && value === "featured")) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const visible = useMemo(
    () => filterProducts(products, { q, category, sort }),
    [products, q, category, sort]
  );
  const filtered = q || category;

  return (
    <div className="products-container">
      <h1>Our Products</h1>
      <DemoBanner />

      <div className="product-toolbar">
        <div className="toolbar-field">
          <label htmlFor="category-filter">Category</label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => setParam("category", e.target.value)}
          >
            <option value="">All products</option>
            {CATEGORIES.filter((c) => products.some((p) => p.category === c)).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="toolbar-field">
          <label htmlFor="sort-by">Sort by</label>
          <select id="sort-by" value={sort} onChange={(e) => setParam("sort", e.target.value)}>
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {status !== "loading" && (
          <p className="result-count" aria-live="polite">
            {visible.length} {visible.length === 1 ? "product" : "products"}
            {q && (
              <>
                {" "}
                for “<strong>{q}</strong>”
              </>
            )}
            {filtered && (
              <>
                {" · "}
                <button type="button" className="link-btn" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              </>
            )}
          </p>
        )}
      </div>

      {status === "loading" ? (
        <StatusMessage type="loading" title="Loading products…" />
      ) : visible.length === 0 ? (
        <StatusMessage title="No products found">
          We couldn't find anything matching your search. Try a different word or browse all
          products.
          <div style={{ marginTop: "1rem" }}>
            <button type="button" className="btn-primary" onClick={() => setParams({}, { replace: true })}>
              Show all products
            </button>
          </div>
        </StatusMessage>
      ) : (
        <div className="product-grid">
          {visible.map((product) => (
            <Card key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
