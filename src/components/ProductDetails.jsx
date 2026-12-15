import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import "./style/ProductDetails.css";
import "./style/Common.css";
import { Card } from "./Card";
import { useCatalog } from "../context/CatalogContext";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { relatedProducts } from "../utils/catalog";
import { sizeLabel, sortSizes } from "../utils/format";
import ProductImage from "./common/ProductImage";
import Price from "./common/Price";
import StatusMessage from "./common/StatusMessage";
import DemoBanner from "./common/DemoBanner";

const MAX_QTY = 10;

function stockText(product) {
  if (product.isDemo) return null;
  if (product.stock <= 0) return { text: "Out of stock", cls: "stock-out" };
  if (product.stock <= 10) return { text: `Only ${product.stock} left`, cls: "stock-low" };
  return { text: "In stock", cls: "stock-ok" };
}

// Product loaded from the shared catalogue, or fetched directly when the
// page is opened from a link before the catalogue has it.
function useProduct(id) {
  const { products, status, findById } = useCatalog();
  const fromCatalog = findById(id);
  const [fetched, setFetched] = useState({ id: null, product: null, error: "" });

  useEffect(() => {
    if (fromCatalog || status === "loading" || status === "demo") return;
    if (fetched.id === id) return;
    let cancelled = false;
    api
      .get(`${apiAuth.getProduct}/${id}`)
      .then((product) => !cancelled && setFetched({ id, product, error: "" }))
      .catch((err) => !cancelled && setFetched({ id, product: null, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [id, fromCatalog, status, fetched.id]);

  if (fromCatalog) return { product: fromCatalog, loading: false, products };
  if (status === "loading" || (status === "ready" && fetched.id !== id)) {
    return { loading: true, products };
  }
  return { product: fetched.id === id ? fetched.product : null, loading: false, products };
}

function ProductDetails() {
  const { id } = useParams();
  const { product, loading, products } = useProduct(id);
  const { isLoggedIn } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSelectedSize("");
    setQuantity(1);
    setMessage({ type: "", text: "" });
  }, [id]);

  useEffect(() => {
    if (product) document.title = `${product.name} | Little Paws Pet Shop`;
    return () => {
      document.title = "Little Paws Pet Shop";
    };
  }, [product]);

  if (loading) return <StatusMessage type="loading" title="Loading product…" />;
  if (!product) {
    return (
      <StatusMessage
        type="error"
        title="Product not found"
        action={
          <Link className="btn-primary" to="/products">
            Browse all products
          </Link>
        }
      >
        This product may have been removed, or the link is incorrect.
      </StatusMessage>
    );
  }

  const sizes = sortSizes(product.sizes);
  const stock = stockText(product);
  const outOfStock = !product.isDemo && product.stock <= 0;
  const maxQty = product.isDemo ? 3 : Math.max(1, Math.min(MAX_QTY, product.stock));
  const canBuy = !product.isDemo && !outOfStock;

  const validate = () => {
    if (sizes.length && !selectedSize) {
      setMessage({ type: "error", text: "Please select a size." });
      return false;
    }
    if (!isLoggedIn) {
      navigate("/login", { state: { from: location, reason: "Please log in to shop." } });
      return false;
    }
    return true;
  };

  const handleAddCart = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      await add(product._id, quantity, selectedSize);
      setMessage({ type: "success", text: "Added to your cart." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleBuyNow = (event) => {
    event.preventDefault();
    if (!validate()) return;
    navigate("/checkout", {
      state: { buyNow: { productId: product._id, quantity, size: selectedSize } },
    });
  };

  return (
    <>
      <DemoBanner />
      <div className="details-page">
        <p className="breadcrumb">
          <Link to="/products">Products</Link>
          {product.category && (
            <>
              {" / "}
              <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
                {product.category}
              </Link>
            </>
          )}
        </p>
        <h1>Product Details</h1>
        <div className="details-container">
          <div className="details-image">
            <ProductImage src={product.image} alt={product.name} eager />
          </div>
          <div className="details">
            <form onSubmit={handleAddCart} noValidate>
              <h1>{product.name}</h1>
              <Price product={product} as="h2" className="details-price" />
              {stock && <p className={`stock ${stock.cls}`}>{stock.text}</p>}
              <p>{product.description}</p>

              {sizes.length > 0 && (
                <div>
                  <span className="field-label" id="size-label">
                    Size:
                  </span>
                  <div className="radio-boxes" role="radiogroup" aria-labelledby="size-label">
                    {sizes.map((size) => (
                      <button
                        type="button"
                        key={size}
                        role="radio"
                        aria-checked={selectedSize === size}
                        className={`box ${selectedSize === size ? "selected" : ""}`}
                        onClick={() => {
                          setSelectedSize(size);
                          setMessage({ type: "", text: "" });
                        }}
                      >
                        {sizeLabel(size)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="quantity">Quantity:</label>
                <select
                  name="quantity"
                  id="quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  disabled={!canBuy}
                >
                  {Array.from({ length: maxQty }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
              </div>

              <div aria-live="polite">
                {message.text && (
                  <p className={message.type === "error" ? "form-error" : "form-success"}>
                    {message.text}{" "}
                    {message.type === "success" && <Link to="/cart">View cart →</Link>}
                  </p>
                )}
                {product.isDemo && (
                  <p className="form-error">
                    This is a demo product, so it can't be bought while the live store is
                    unavailable.
                  </p>
                )}
              </div>

              <div className="details-actions">
                <button type="submit" className="add" disabled={!canBuy || busy}>
                  {busy ? "Adding…" : "Add To Cart"}
                </button>
                <button type="button" className="buy" onClick={handleBuyNow} disabled={!canBuy}>
                  Buy Now
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <hr />
      <section className="similar-products-section">
        <h2>Similar Products</h2>
        <div className="similar-products">
          {relatedProducts(products, product).map((p) => (
            <Card key={p._id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}

// The original app used /product-details with the product in router state.
// Keep old links working by redirecting to the new shareable URL.
export function LegacyProductDetails() {
  const { state } = useLocation();
  return <Navigate to={state?._id ? `/product/${state._id}` : "/products"} replace />;
}

export default ProductDetails;
