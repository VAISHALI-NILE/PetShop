import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import "./style/OrderConfirmation.css";
import "./style/Common.css";
import paw from "../Images/paws.png";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { formatDate, formatPrice, PAYMENT_LABELS, sizeLabel } from "../utils/format";
import StatusMessage from "./common/StatusMessage";
import ProductImage from "./common/ProductImage";

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const initial = location.state?.order?._id === id ? location.state.order : null;
  const [order, setOrder] = useState(initial);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) return;
    let cancelled = false;
    api
      .get(`${apiAuth.order}/${id}`)
      .then((res) => !cancelled && setOrder(res.order))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id, initial]);

  if (error) {
    return (
      <StatusMessage
        type="error"
        title="Order not found"
        action={
          <Link className="btn-primary" to="/profile">
            View my orders
          </Link>
        }
      >
        {error}
      </StatusMessage>
    );
  }
  if (!order) return <StatusMessage type="loading" title="Loading your order…" />;

  const justPlaced = location.state?.justPlaced;
  const itemsTotal = order.totalAmount - (order.deliveryCharge || 0);

  return (
    <div className="order-confirmation">
      <div className="order-header">
        <h1>
          {justPlaced ? "Thank you! Your order has been placed" : "Order details"}{" "}
          <img src={paw} alt="" className="order-paw" />
        </h1>
        <p>
          Order <strong>#{order._id.slice(-8).toUpperCase()}</strong> · placed{" "}
          {formatDate(order.createdAt)} · Status: <strong>{order.status}</strong>
        </p>
      </div>

      <div className="order-grid">
        <section className="order-items" aria-labelledby="order-items-h">
          <h2 id="order-items-h">Items</h2>
          {order.items.map((item) => (
            <div className="order-item" key={`${item.productId}-${item.size}`}>
              <ProductImage src={item.image} alt="" />
              <div>
                <h3>{item.name}</h3>
                <p>
                  Quantity: {item.quantity}
                  {item.size && <> · Size: {sizeLabel(item.size)}</>}
                </p>
                {item.price !== undefined && <p>{formatPrice(item.price)} each</p>}
              </div>
            </div>
          ))}
        </section>

        <aside className="order-info">
          <h2>Summary</h2>
          <ul>
            <li>
              <span>Items</span>
              <span>{formatPrice(itemsTotal)}</span>
            </li>
            <li>
              <span>Delivery</span>
              <span>{formatPrice(order.deliveryCharge || 0)}</span>
            </li>
            <li className="order-total">
              <span>Total to pay on delivery</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </li>
          </ul>
          <h2>Payment</h2>
          <p>{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</p>
          <p className="order-note">No payment has been taken online. Please pay when your order arrives.</p>
          <h2>Delivery</h2>
          <p>{order.address}</p>
          {order.status !== "Cancelled" && (
            <p className="order-note">Estimated delivery: {formatDate(order.dateOfDelivery)}</p>
          )}
        </aside>
      </div>

      <div className="checkout-div">
        <Link className="btn-primary" to="/profile">
          View my orders
        </Link>
        <Link className="btn-secondary" to="/products">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
