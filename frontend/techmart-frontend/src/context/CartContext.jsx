import { createContext, useEffect, useState, useCallback } from "react";

const API =
  import.meta.env.VITE_API_URL ||
  "https://techmart-backend-ecbi.onrender.com";

export const CartContext = createContext();

// Keep different variants of the same product as separate cart entries.
export const getCartItemKey = (item) => {
  const productId = String(item?.productId || item?._id || "");
  const variant = item?.selectedVariant;

  if (!variant) return productId;

  const variantIdentity = variant._id
    ? String(variant._id)
    : [
        variant.name, variant.color, variant.size, variant.storage,
        variant.ram, variant.battery, variant.grade,
        variant.workingStatus, variant.condition, variant.price,
      ].map((value) => String(value ?? "").trim()).join("|");

  return `${productId}::variant::${variantIdentity}`;
};

export function CartProvider({ children }) {
  const isLoggedIn = () => !!sessionStorage.getItem("token");

  // Never expose a customer's cart to a logged-out visitor.
  const [cart, setCart] = useState(() => {
    if (!isLoggedIn()) return [];

    try {
      const saved = localStorage.getItem("cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persist the browser copy ONLY while authenticated.
  useEffect(() => {
    if (isLoggedIn()) {
      localStorage.setItem("cart", JSON.stringify(cart));
    } else {
      localStorage.removeItem("cart");
    }
  }, [cart]);

  // Sync the authenticated customer's cart to the backend.
  const syncCartToServer = useCallback(async () => {
    const token = sessionStorage.getItem("token");

    if (!token) return;

    try {
      await fetch(`${API}/api/cart/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: cart }),
      });
    } catch {
      // Keep the local authenticated cart if the server is temporarily unavailable.
    }
  }, [cart]);

  // Load the authenticated customer's persistent cart.
  const loadCartFromServer = useCallback(async () => {
    const token = sessionStorage.getItem("token");

    if (!token) {
      setCart([]);
      return;
    }

    try {
      const res = await fetch(`${API}/api/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error(`Cart request failed: ${res.status}`);
      }

      const data = await res.json();

      if (Array.isArray(data.items)) {
        setCart(data.items);
      } else {
        setCart([]);
      }
    } catch {
      // Do not expose a stale guest/browser cart after authentication fails.
      setCart([]);
    }
  }, []);

  // Handle login/logout events.
  useEffect(() => {
    const handleAuthChange = (e) => {
      if (e?.key !== "token" && e?.type !== "techmart-auth-change") {
        return;
      }

      const token = sessionStorage.getItem("token");

      if (!token) {
        // Logout/inactivity logout:
        // immediately remove the browser-visible customer cart.
        setCart([]);
        localStorage.removeItem("cart");
        return;
      }

      // Login:
      // load the cart belonging to the authenticated account.
      loadCartFromServer();
    };

    window.addEventListener("storage", handleAuthChange);
    window.addEventListener("techmart-auth-change", handleAuthChange);

    if (isLoggedIn()) {
      loadCartFromServer();
    }

    return () => {
      window.removeEventListener("storage", handleAuthChange);
      window.removeEventListener("techmart-auth-change", handleAuthChange);
    };
  }, [loadCartFromServer]);

  // Sync changes to MongoDB after the user pauses cart activity.
  useEffect(() => {
    if (!isLoggedIn()) return;

    const timer = setTimeout(() => {
      syncCartToServer();
    }, 2000);

    return () => clearTimeout(timer);
  }, [cart, syncCartToServer]);

  // SINGLE AUTHENTICATED CART ENTRY POINT.
  const addToCart = (product) => {
    if (!isLoggedIn()) {
      return false;
    }

    setCart((prev) => {
      const productKey = getCartItemKey(product);
      const existing = prev.find(
        (item) => getCartItemKey(item) === productKey
      );

      const stockValue = product.selectedVariant?.stock ?? product.stock;
      const maxStock = Number(stockValue);

      if (stockValue != null && Number.isFinite(maxStock)) {
        const currentQuantity = Number(existing?.quantity || 0);

        if (currentQuantity >= maxStock) {
          return prev;
        }
      }

      if (existing) {
        return prev.map((item) =>
          getCartItemKey(item) === productKey
            ? {
                ...item,
                quantity: (item.quantity || 1) + 1,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          quantity: 1,
        },
      ];
    });

    return true;
  };

  const removeFromCart = (cartItem) => {
    if (!isLoggedIn()) return;

    const itemKey =
      typeof cartItem === "object"
        ? getCartItemKey(cartItem)
        : String(cartItem);

    setCart((prev) =>
      prev.filter((item) => getCartItemKey(item) !== itemKey)
    );
  };

  const updateQuantity = (cartItem, quantity) => {
    if (!isLoggedIn()) return;
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;

    const itemKey =
      typeof cartItem === "object"
        ? getCartItemKey(cartItem)
        : String(cartItem);

    setCart((prev) => {
      const target = prev.find((item) => getCartItemKey(item) === itemKey);
      if (!target) return prev;

      const stockValue = target.selectedVariant?.stock ?? target.stock;
      const maxStock = Number(stockValue);

      if (
        stockValue != null &&
        Number.isFinite(maxStock) &&
        quantity > maxStock
      ) {
        return prev;
      }

      return prev.map((item) =>
        getCartItemKey(item) === itemKey
          ? {
              ...item,
              quantity,
            }
          : item
      );
    });
  };

  const clearCart = () => {
    const token = sessionStorage.getItem("token");

    setCart([]);

    localStorage.setItem(
      "lastCartItems",
      localStorage.getItem("cart") || "[]"
    );

    localStorage.removeItem("cart");

    if (token) {
      fetch(`${API}/api/cart/clear`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => {});
    }
  };

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart: isLoggedIn() ? cart : [],
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal: isLoggedIn() ? cartTotal : 0,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
