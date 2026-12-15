import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./style/Profile.css";
import "./style/Common.css";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { useAuth } from "../context/AuthContext";
import { useCatalog } from "../context/CatalogContext";
import { formatDate, formatPrice, PAYMENT_LABELS, sizeLabel } from "../utils/format";
import StatusMessage from "./common/StatusMessage";

const PHONE_RE = /^[0-9]{10}$/;

function EditDetails({ user, onSaved, onCancel }) {
  const [form, setForm] = useState({ name: user.name || "", phone: user.phone || "", address: user.address || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please enter your name.");
    if (!PHONE_RE.test(form.phone.trim())) return setError("Phone number must be 10 digits.");
    setSaving(true);
    setError("");
    try {
      const res = await api.put(`${apiAuth.getUser}/${user._id}`, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
      onSaved(res.user);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <div className="profile-field">
      <label htmlFor={`pf-${name}`}>{label}</label>
      <input
        id={`pf-${name}`}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        {...props}
      />
    </div>
  );

  return (
    <form className="profile-form" onSubmit={submit} noValidate>
      {field("name", "Name", { autoComplete: "name" })}
      {field("phone", "Phone", { type: "tel", inputMode: "numeric", maxLength: 10, autoComplete: "tel" })}
      {field("address", "Address", { autoComplete: "street-address" })}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="profile-actions">
        <button type="submit" className="edit-btn" disabled={saving}>
          {saving ? "Saving…" : "Save Details"}
        </button>
        <button type="button" className="secondary-btn" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ChangePassword({ userId, onDone }) {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword) return setError("Please enter your current password.");
    if (form.newPassword.length < 6) return setError("New password must be at least 6 characters.");
    if (form.newPassword !== form.confirm) return setError("New passwords do not match.");
    setSaving(true);
    setError("");
    try {
      await api.put(`${apiAuth.getUser}/${userId}/password`, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      onDone("Your password has been changed.");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const field = (name, label, autoComplete) => (
    <div className="profile-field">
      <label htmlFor={`pw-${name}`}>{label}</label>
      <input
        id={`pw-${name}`}
        type="password"
        autoComplete={autoComplete}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </div>
  );

  return (
    <form className="profile-form" onSubmit={submit} noValidate>
      {field("currentPassword", "Current password", "current-password")}
      {field("newPassword", "New password", "new-password")}
      {field("confirm", "Confirm new password", "new-password")}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="profile-actions">
        <button type="submit" className="edit-btn" disabled={saving}>
          {saving ? "Saving…" : "Update Password"}
        </button>
        <button type="button" className="secondary-btn" onClick={() => onDone("")} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const Profile = () => {
  const { user: auth, logout } = useAuth();
  const { refreshSilently } = useCatalog();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = auth.userId;

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [editing, setEditing] = useState(!!location.state?.edit);
  const [changingPassword, setChangingPassword] = useState(false);
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    setOrdersError("");
    try {
      const res = await api.get(`${apiAuth.getOrders}/${userId}`);
      setOrders(res.orders || []);
    } catch (err) {
      setOrdersError(err.message);
      setOrders([]);
    }
  }, [userId]);

  useEffect(() => {
    api
      .get(`${apiAuth.getUser}/${userId}`)
      .then(setUser)
      .catch((err) => setError(err.message));
    loadOrders();
  }, [userId, loadOrders]);

  if (error) {
    return (
      <StatusMessage
        type="error"
        title="We couldn't load your profile"
        action={
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Try again
          </button>
        }
      >
        {error}
      </StatusMessage>
    );
  }
  if (!user) return <StatusMessage type="loading" title="Loading your profile…" />;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleCancelOrder = async (order) => {
    const result = await Swal.fire({
      title: "Cancel this order?",
      text: `Order #${order._id.slice(-8).toUpperCase()} will be cancelled.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, cancel it",
      cancelButtonText: "Keep order",
      confirmButtonColor: "#492710",
    });
    if (!result.isConfirmed) return;
    try {
      const res = await api.put(`${apiAuth.order}/${order._id}`, { status: "Cancelled" });
      setOrders((list) => list.map((o) => (o._id === order._id ? res.order : o)));
      setNotice("Your order was cancelled.");
      refreshSilently();
    } catch (err) {
      setNotice("");
      Swal.fire({ icon: "error", title: "Couldn't cancel", text: err.message, confirmButtonColor: "#492710" });
    }
  };

  return (
    <div className="profile-page">
      <h1>My Profile</h1>
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}

      <section className="user-info">
        <h2>Personal Details</h2>
        {editing ? (
          <EditDetails
            user={user}
            onCancel={() => setEditing(false)}
            onSaved={(updated) => {
              setUser(updated);
              setEditing(false);
              setNotice("Your details have been updated.");
            }}
          />
        ) : (
          <>
            <div className="info-item">
              <strong>Name:</strong> {user.name}
            </div>
            <div className="info-item">
              <strong>Email:</strong> {user.email}
            </div>
            <div className="info-item">
              <strong>Phone:</strong> {user.phone || "—"}
            </div>
            <div className="info-item">
              <strong>Address:</strong> {user.address || "—"}
            </div>
            <button
              className="edit-btn"
              onClick={() => {
                setEditing(true);
                setNotice("");
              }}
            >
              Edit Details
            </button>
          </>
        )}
      </section>
      <hr />

      <section className="order-history">
        <h2>Order History</h2>
        {orders === null ? (
          <p>Loading orders…</p>
        ) : ordersError ? (
          <p className="form-error">
            {ordersError}{" "}
            <button type="button" className="link-btn" onClick={loadOrders}>
              Try again
            </button>
          </p>
        ) : orders.length > 0 ? (
          <div className="table-scroll">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Products</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>
                    <span className="visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td data-label="Order">
                      <Link to={`/order/${order._id}`}>#{order._id.slice(-8).toUpperCase()}</Link>
                      <div className="muted">{formatDate(order.createdAt)}</div>
                    </td>
                    <td data-label="Products">
                      {(order.items || []).map((item) => (
                        <div key={`${item.productId}-${item.size}`}>
                          {item.name} × {item.quantity}
                          {item.size && ` (${sizeLabel(item.size)})`}
                        </div>
                      ))}
                    </td>
                    <td data-label="Delivery">
                      {order.status === "Cancelled" ? "—" : formatDate(order.dateOfDelivery)}
                    </td>
                    <td data-label="Status">
                      <span className={`order-status status-${order.status.toLowerCase()}`}>{order.status}</span>
                    </td>
                    <td data-label="Total">{formatPrice(order.totalAmount)}</td>
                    <td data-label="Payment">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</td>
                    <td>
                      {order.status === "Pending" && (
                        <button type="button" className="cancel-order" onClick={() => handleCancelOrder(order)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>
            No orders yet. <Link to="/products">Start shopping</Link>
          </p>
        )}
      </section>

      <hr />

      <section className="account-settings">
        <h2>Account Settings</h2>
        {changingPassword ? (
          <ChangePassword
            userId={userId}
            onDone={(msg) => {
              setChangingPassword(false);
              setNotice(msg);
            }}
          />
        ) : (
          <button
            className="settings-btn"
            onClick={() => {
              setChangingPassword(true);
              setNotice("");
            }}
          >
            Change Password
          </button>
        )}
        <button className="settings-btn" onClick={handleLogout}>
          Log Out
        </button>
      </section>
    </div>
  );
};

export default Profile;
