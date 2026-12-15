import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { demoProducts } from "../data/demoProducts";

const CatalogContext = createContext(null);

// Loads the product catalogue once and shares it with every page.
// If the store API is unreachable, falls back to the clearly-labelled demo
// catalogue so customers can still browse.
export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | demo
  const [error, setError] = useState("");

  // `silent` refreshes data (e.g. stock after an order) without a loading state.
  const load = useCallback(async (silent = false) => {
    if (silent !== true) setStatus("loading");
    setError("");
    try {
      const res = await api.get(apiAuth.getProducts);
      if (!Array.isArray(res)) throw new Error("Unexpected response");
      setProducts(res);
      setStatus("ready");
    } catch (err) {
      if (silent === true) return;
      setProducts(demoProducts);
      setError(err.message);
      setStatus("demo");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(
    () => ({
      products,
      status,
      error,
      isDemo: status === "demo",
      reload: () => load(false),
      refreshSilently: () => load(true),
      findById: (id) => products.find((p) => p._id === id),
      findByName: (name) => products.find((p) => p.name === name),
    }),
    [products, status, error, load]
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
