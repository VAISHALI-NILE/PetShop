import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./style/Cart.css";
import "./style/Common.css";
import { useCart } from "../context/CartContext";
import { formatPrice, sizeLabel } from "../utils/format";
import ProductImage from "./common/ProductImage";
import StatusMessage from "./common/StatusMessage";

const MAX_QTY = 10;
const lineKey = (item) => `${item.productId}-${item.size || ""}`;

const Cart = () => {
  const navigate = useNavigate();
  const { cart, status, error, refresh, update, remove } = useCart();
  const [busyLine, setBusyLine] = useState("");
  const [lineError, setLineError] = useState("");

  const run = async (item, action) => {
    setBusyLine(lineKey(item));
    setLineError("");
    try {
      await action();
    } catch (err) {
      setLineError(err.message);
    } finally {
      setBusyLine("");
    }
  };

  if (status === "loading" && cart.items.length === 0) {
    return <StatusMessage type="loading" title="Loading your cart…" />;
  }
  if (status === "error") {
    return (
      <StatusMessage
        type="error"
        title="We couldn't load your cart"
        action={
          <button type="button" className="btn-primary" onClick={refresh}>
            Try again
          </button>
        }
      >
        {error}
      </StatusMessage>
    );
  }

  const { items, summary } = cart;

  if (items.length === 0) {
    return (
      <div className="cart">
        <h1>Your Cart</h1>
        <StatusMessage
          title="Your cart is empty"
          action={
            <Link className="btn-primary" to="/products">
              Start shopping
            </Link>
          }
        >
          Find something pawsome for your pet and it will show up here.
        </StatusMessage>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1>Your Cart</h1>
      {lineError && (
        <p className="form-error" role="alert">
          {lineError}
        </p>
      )}
      <div>
        <table className="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Size</th>
              <th>Quantity</th>
              <th>
                <span className="visually-hidden">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const busy = busyLine === lineKey(item);
              const max = Math.min(MAX_QTY, item.stock);
              return (
                <tr key={lineKey(item)} aria-busy={busy}>
                  <td className="cart-product">
                    <Link to={`/product/${item.productId}`}>
                      <ProductImage src={item.image} alt="" />
                    </Link>
                    <div>
                      <h2>
                        <Link to={`/product/${item.productId}`}>{item.name}</Link>
                      </h2>
                      <p>{item.category}</p>
                    </div>
                  </td>
                  <td data-label="Price">
                    <span>
                      {formatPrice(item.unitPrice)}
                      {item.discount > 0 && (
                        <span className="price-original">{formatPrice(item.price)}</span>
                      )}
                    </span>
                  </td>
                  <td data-label="Size">{sizeLabel(item.size)}</td>
                  <td data-label="Quantity">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={busy || item.quantity <= 1}
                        onClick={() =>
                          run(item, () => update(item.productId, item.size, item.quantity - 1))
                        }
                      >
                        −
                      </button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={busy || item.quantity >= max}
                        onClick={() =>
                          run(item, () => update(item.productId, item.size, item.quantity + 1))
                        }
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="remove-from-cart"
                      aria-label={`Remove ${item.name} from cart`}
                      disabled={busy}
                      onClick={() => run(item, () => remove(item.productId, item.size))}
                    >
                      X
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="total">
        <div>
          <ul>
            <li>Discount</li>
            <li>Delivery</li>
          </ul>
          <ul>
            <li>−{formatPrice(summary.discount)}</li>
            <li>{formatPrice(summary.delivery)}</li>
          </ul>
        </div>
        <div>
          <ul>
            <li>Subtotal</li>
            <li>Total</li>
          </ul>
          <ul>
            <li>{formatPrice(summary.subtotal)}</li>
            <li>
              <strong>{formatPrice(summary.total)}</strong>
            </li>
          </ul>
        </div>
      </div>

      <div className="checkout-div">
        <button className="checkout" onClick={() => navigate("/checkout")}>
          Checkout
        </button>
        <button className="cancel" onClick={() => navigate("/products")}>
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default Cart;
