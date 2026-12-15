import React from "react";
import { useCatalog } from "../../context/CatalogContext";
import "../style/Common.css";

// Shown whenever the live store API is unavailable and demo data is on screen.
export default function DemoBanner() {
  const { isDemo, reload } = useCatalog();
  if (!isDemo) return null;
  return (
    <div className="demo-banner" role="status">
      <strong>Demo catalogue:</strong> the live store is unavailable right now, so you are
      seeing sample products. Prices and stock are not live, and items can't be added to the
      cart or ordered.{" "}
      <button type="button" className="link-btn" onClick={reload}>
        Try again
      </button>
    </div>
  );
}
