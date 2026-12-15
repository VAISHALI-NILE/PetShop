import React, { useEffect, useMemo, useState } from "react";
import "./style/CheckOut.css";
import "./style/Common.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import { formatPrice, PAYMENT_LABELS, sizeLabel, summarize, unitPrice } from "../utils/format";
import ProductImage from "./common/ProductImage";
import StatusMessage from "./common/StatusMessage";

// States the shop currently delivers to (unchanged from the original form).
const STATES = { MH: "Maharashtra", GOA: "Goa", DH: "Delhi" };
const PIN_RE = /^[1-9][0-9]{5}$/;

function CheckOut() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: auth } = useAuth();
  const cart = useCart();
  const catalog = useCatalog();
  const buyNow = location.state?.buyNow;

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ address: "", city: "", state: "", zip: "", paymentMethod: "cash" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get(`${apiAuth.getUser}/${auth.userId}`)
      .then((res) => {
        if (cancelled) return;
        setProfile(res);
        setForm((f) => (f.address ? f : { ...f, address: res.address || "" }));
      })
      .catch(() => !cancelled && setProfile(false));
    return () => {
      cancelled = true;
    };
  }, [auth.userId]);

  // Lines being ordered: either the single "Buy Now" item or the whole cart.
  const buyNowProduct = buyNow ? catalog.findById(buyNow.productId) : null;
  const lines = useMemo(() => {
    if (buyNow) {
      if (!buyNowProduct) return [];
      return [
        {
          productId: buyNowProduct._id,
          name: buyNowProduct.name,
          image: buyNowProduct.image,
          size: buyNow.size || "",
          quantity: buyNow.quantity,
          price: buyNowProduct.price,
          discount: buyNowProduct.discount || 0,
          unitPrice: unitPrice(buyNowProduct),
        },
      ];
    }
    return cart.cart.items;
  }, [buyNow, buyNowProduct, cart.cart.items]);

  const summary = buyNow
    ? summarize(lines.map((l) => ({ product: l, quantity: l.quantity })))
    : cart.cart.summary;

  const loading = buyNow ? catalog.status === "loading" : cart.status === "loading" && !lines.length;
  if (loading) return <StatusMessage type="loading" title="Preparing checkout…" />;

  if (!lines.length) {
    return (
      <StatusMessage
        title="Nothing to check out"
        action={
          <Link className="btn-primary" to="/products">
            Browse products
          </Link>
        }
      >
        Your cart is empty. Add a product to your cart, then come back here to place your order.
      </StatusMessage>
    );
  }

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.address.trim()) er.address = "Please enter your street address.";
    if (!form.city.trim()) er.city = "Please enter your city.";
    if (!form.state) er.state = "Please choose a state.";
    if (!PIN_RE.test(form.zip.trim())) er.zip = "Please enter a valid 6-digit PIN code.";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;
    setPlacing(true);
    const address = `${form.address.trim()}, ${form.city.trim()}, ${STATES[form.state]} - ${form.zip.trim()}`;
    try {
      const res = await api.post(apiAuth.createOrder, {
        userId: auth.userId,
        products: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, size: l.size })),
        address,
        paymentMethod: form.paymentMethod,
        fromCart: !buyNow,
      });
      if (!buyNow) await cart.refresh();
      catalog.refreshSilently();
      navigate(`/order/${res.order._id}`, { replace: true, state: { order: res.order, justPlaced: true } });
    } catch (err) {
      setSubmitError(err.message);
      setPlacing(false);
    }
  };

  const removeLine = async (line) => {
    try {
      await cart.remove(line.productId, line.size);
    } catch (err) {
      setSubmitError(err.message);
    }
  };

  const fieldProps = (name) => ({
    id: `co-${name}`,
    name,
    value: form[name],
    onChange: set(name),
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `co-${name}-err` : undefined,
  });
  const FieldError = ({ name }) =>
    errors[name] ? (
      <p className="field-error" id={`co-${name}-err`}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="checkout-page">
      <form className="checkout-form" id="checkout-form" onSubmit={handlePlaceOrder} noValidate>
        <div className="user-data">
          <h2>Personal Details</h2>
          {profile ? (
            <>
              <p className="info-item">
                <strong>Name:</strong> {profile.name}
              </p>
              <p className="info-item">
                <strong>Email:</strong> {profile.email}
              </p>
              <p className="info-item">
                <strong>Phone:</strong> {profile.phone || "—"}
              </p>
              <Link className="update-btn" to="/profile" state={{ edit: true }}>
                Update Details
              </Link>
            </>
          ) : profile === false ? (
            <p className="field-error">We couldn't load your details, but you can still place your order.</p>
          ) : (
            <p>Loading your details…</p>
          )}
        </div>
        <hr />
        <div>
          <h2>Address</h2>
          <label className="visually-hidden" htmlFor="co-address">Address</label>
          <input type="text" placeholder="Address" autoComplete="street-address" {...fieldProps("address")} />
          <FieldError name="address" />
          <label className="visually-hidden" htmlFor="co-city">City</label>
          <input type="text" placeholder="City" autoComplete="address-level2" {...fieldProps("city")} />
          <FieldError name="city" />
          <label className="visually-hidden" htmlFor="co-state">State</label>
          <select {...fieldProps("state")}>
            <option value="" disabled>
              Select State
            </option>
            {Object.entries(STATES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
          <FieldError name="state" />
          <label className="visually-hidden" htmlFor="co-zip">PIN code</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Zip"
            autoComplete="postal-code"
            {...fieldProps("zip")}
          />
          <FieldError name="zip" />
        </div>
        <hr />
        <div>
          <h2>Payment Method</h2>
          <label className="visually-hidden" htmlFor="co-paymentMethod">Payment method</label>
          <select {...fieldProps("paymentMethod")}>
            {Object.entries(PAYMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <p className="payment-note">
            Online payment isn't available yet. You will pay when your order is delivered; no money is
            charged now.
          </p>
        </div>
      </form>

      <aside className="cart-summary" aria-labelledby="summary-heading">
        <h2 id="summary-heading">{buyNow ? "Order Summary" : "Cart Summary"}</h2>
        {lines.map((line) => (
          <div className="summary-item" key={`${line.productId}-${line.size}`}>
            <ProductImage src={line.image} alt="" />
            <div>
              <h3>{line.name}</h3>
              <p>Price: {formatPrice(line.unitPrice)}</p>
              <p>Quantity: {line.quantity}</p>
              {line.size && <p>Size: {sizeLabel(line.size)}</p>}
            </div>
            {!buyNow && (
              <button type="button" aria-label={`Remove ${line.name}`} onClick={() => removeLine(line)}>
                X
              </button>
            )}
          </div>
        ))}
        <hr />
        <div className="summary-totals">
          <ul>
            <li>Subtotal</li>
            {summary.discount > 0 && <li>Discount</li>}
            <li>Shipping Cost</li>
            <li>
              <strong>Total Cost</strong>
            </li>
          </ul>
          <ul>
            <li>{formatPrice(summary.subtotal)}</li>
            {summary.discount > 0 && <li>−{formatPrice(summary.discount)}</li>}
            <li>{formatPrice(summary.delivery)}</li>
            <li>
              <strong>{formatPrice(summary.total)}</strong>
            </li>
          </ul>
        </div>
        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}
        <button type="submit" form="checkout-form" className="place-order" disabled={placing}>
          {placing ? "Placing order…" : "Place Order"}
        </button>
      </aside>
    </div>
  );
}

export default CheckOut;
