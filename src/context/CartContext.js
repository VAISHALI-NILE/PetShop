import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../utils/api";
import { apiAuth } from "../utils/url";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const EMPTY = { items: [], summary: { itemCount: 0, subtotal: 0, discount: 0, delivery: 0, total: 0 } };

// Server-backed cart for the logged-in user. Every change goes to the API and
// the UI shows the cart the server returns (so totals are always the real ones).
export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.userId;
  const [cart, setCart] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [error, setError] = useState("");

  const apply = (res) => {
    setCart(res?.cart?.items ? res.cart : EMPTY);
    return res;
  };

  const refresh = useCallback(async () => {
    if (!userId) {
      setCart(EMPTY);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      apply(await api.get(`${apiAuth.getCart}/${userId}`));
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (productId, quantity, size) =>
      apply(await api.post(apiAuth.addToCart, { userId, productId, quantity, size })),
    [userId]
  );

  const update = useCallback(
    async (productId, size, quantity) =>
      apply(await api.put(`${apiAuth.updateCart}/${userId}/${productId}`, { quantity, size })),
    [userId]
  );

  const remove = useCallback(
    async (productId, size) =>
      apply(
        await api.delete(
          `${apiAuth.removeFromCart}/${userId}/${productId}?size=${encodeURIComponent(size || "")}`
        )
      ),
    [userId]
  );

  const clear = useCallback(async () => {
    setCart(EMPTY);
    if (userId) await api.delete(`${apiAuth.clearCart}/${userId}`).catch(() => {});
  }, [userId]);

  const value = useMemo(
    () => ({ cart, status, error, count: cart.summary.itemCount, refresh, add, update, remove, clear, setCart }),
    [cart, status, error, refresh, add, update, remove, clear]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
