"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { apiFetch, normalizeRole } from "@/lib/api";

const CartContext = createContext({
  cart: { items: [], summary: { totalQuantity: 0, totalAmount: 0, subtotal: 0, discount: 0, deliveryCharge: 0 } },
  cartCount: 0,
  cartLoading: false,
  refreshCart: async () => {},
  addToCart: async () => false,
  updateCartQuantity: async () => false,
  removeFromCart: async () => false,
  clearCart: async () => {},
  sessionToken: null,
  userRole: "customer",
  user: null,
  sessionLoading: true,
});

const EMPTY_CART = {
  items: [],
  summary: {
    grossSubtotal: 0,
    subtotal: 0,
    discount: 0,
    deliveryCharge: 0,
    freeDeliveryThreshold: 50,
    totalAmount: 0,
    totalQuantity: 0,
    currency: "usd",
  },
};

export function Providers({ children }) {
  const { data: sessionData, isPending: sessionLoading } = useSession();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const sessionToken = sessionData?.session?.token || null;
  const user = sessionData?.user || null;
  const userRole = normalizeRole(user?.role);

  const refreshCart = useCallback(async () => {
    if (!sessionToken) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      setCartLoading(true);
      const res = await apiFetch("/api/cart", {}, sessionToken);
      setCart(res.data || EMPTY_CART);
    } catch {
      // Never clear valid auth session on transient cart fetch failure
    } finally {
      setCartLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading) {
      refreshCart();
    }
  }, [sessionLoading, sessionToken, refreshCart]);

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      if (!sessionToken) {
        toast.info("Please log in to add items to your cart.");
        return { ok: false, requiresAuth: true };
      }
      try {
        setCartLoading(true);
        const res = await apiFetch(
          "/api/cart/items",
          {
            method: "POST",
            body: JSON.stringify({ productId, quantity }),
          },
          sessionToken
        );
        setCart(res.data || EMPTY_CART);
        toast.success(res.message || "Added to cart!");
        return { ok: true };
      } catch (err) {
        toast.error(err.message || "Could not add item to cart.");
        return { ok: false, error: err.message };
      } finally {
        setCartLoading(false);
      }
    },
    [sessionToken]
  );

  const updateCartQuantity = useCallback(
    async (productId, quantity) => {
      if (!sessionToken) return false;
      try {
        setCartLoading(true);
        const res = await apiFetch(
          `/api/cart/items/${productId}`,
          {
            method: "PATCH",
            body: JSON.stringify({ quantity }),
          },
          sessionToken
        );
        setCart(res.data || EMPTY_CART);
        return true;
      } catch (err) {
        toast.error(err.message || "Failed to update quantity.");
        return false;
      } finally {
        setCartLoading(false);
      }
    },
    [sessionToken]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (!sessionToken) return false;
      try {
        setCartLoading(true);
        const res = await apiFetch(
          `/api/cart/items/${productId}`,
          { method: "DELETE" },
          sessionToken
        );
        setCart(res.data || EMPTY_CART);
        toast.success("Item removed from cart.");
        return true;
      } catch (err) {
        toast.error(err.message || "Failed to remove item.");
        return false;
      } finally {
        setCartLoading(false);
      }
    },
    [sessionToken]
  );

  const clearCart = useCallback(async () => {
    if (!sessionToken) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      await apiFetch("/api/cart", { method: "DELETE" }, sessionToken);
      setCart(EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    }
  }, [sessionToken]);

  const value = useMemo(
    () => ({
      cart,
      cartCount: cart?.summary?.totalQuantity || 0,
      cartLoading,
      refreshCart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      sessionToken,
      userRole,
      user,
      sessionLoading,
    }),
    [
      cart,
      cartLoading,
      refreshCart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      sessionToken,
      userRole,
      user,
      sessionLoading,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useApp() {
  return useContext(CartContext);
}
