import { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { CartContext, getCartItemKey } from "../context/CartContext";

const FALLBACK_IMG = "https://placehold.co/150x150?text=No+Image";

const styles = {
  container: { maxWidth: "1100px", margin: "0 auto", padding: "16px", paddingBottom: "80px", minHeight: "100vh" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" },
  title: { color: "var(--text-primary)", fontSize: "22px", fontWeight: "800", display: "flex", alignItems: "center", gap: "10px" },
  badge: { background: "var(--cta-color)", color: "var(--text-primary)", fontSize: "12px", fontWeight: "600", padding: "3px 8px", borderRadius: "999px" },
  layout: { display: "grid", gridTemplateColumns: "1fr 340px", gap: "32px", alignItems: "start" },
  layoutMobile: { display: "flex", flexDirection: "column", gap: "12px" },
  summaryMobile: { background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" },
  itemsCol: { display: "flex", flexDirection: "column", gap: "12px" },
  card: { background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "12px", display: "flex", gap: "12px", alignItems: "center" },
  img: { width: "72px", height: "72px", objectFit: "cover", borderRadius: "10px", background: "var(--bg-input)", flexShrink: 0 },
  details: { flex: 1, minWidth: "0" },
  itemName: { color: "var(--text-primary)", fontSize: "16px", fontWeight: "700", marginBottom: "4px" },
  itemCategory: { color: "var(--text-muted)", fontSize: "12px", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "1px" },
  itemPrice: { color: "var(--cta-color)", fontSize: "18px", fontWeight: "800", marginBottom: "4px" },
  qtyRow: { display: "flex", alignItems: "center", gap: "12px", marginTop: "12px" },
  qtyBtn: { width: "32px", height: "32px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },
  qtyNum: { color: "var(--text-primary)", fontSize: "16px", fontWeight: "700", minWidth: "24px", textAlign: "center" },
  removeBtn: { background: "transparent", border: "1px solid var(--border-color)", borderRadius: "8px", padding: "8px 12px", fontSize: "18px", cursor: "pointer", color: "var(--text-primary)" },
  clearBtn: { background: "transparent", border: "1px solid var(--border-color)", color: "var(--text-muted)", padding: "12px 20px", borderRadius: "10px", cursor: "pointer", fontSize: "14px", alignSelf: "flex-start", marginTop: "8px" },
  summary: { background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "24px", position: "sticky", top: "90px" },
  summaryTitle: { color: "var(--text-primary)", fontSize: "18px", fontWeight: "700", marginBottom: "20px" },
  summaryRow: { display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "15px" },
  divider: { borderTop: "1px solid var(--border-color)", margin: "16px 0" },
  checkoutBtn: { width: "100%", padding: "14px", background: "var(--cta-color)", color: "var(--text-primary)", border: "none", borderRadius: "12px", fontSize: "16px", fontWeight: "700", cursor: "pointer" },
  emptyWrap: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", textAlign: "center" },
  blackBtn: { padding: "10px 18px", background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-color)", borderRadius: "8px", cursor: "pointer", fontSize: "14px" },
  orangeBtn: { padding: "14px 28px", background: "var(--cta-color)", color: "var(--text-primary)", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "700", fontSize: "16px" },
};

export default function Cart() {
  const { cart, removeFromCart, clearCart, updateQuantity } = useContext(CartContext);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 768 : false);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (cart.length === 0) {
    return (
      <div style={styles.emptyWrap}>
        <span style={{ fontSize: "64px" }}>🛒</span>
        <h2 style={{ color: "var(--text-primary)", marginTop: "16px" }}>Your cart is empty</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>Looks like you haven't added anything yet.</p>
        <Link to="/"><button style={styles.orangeBtn}>Shop Now</button></Link>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          🛒 Shopping Cart
          <span style={styles.badge}>{totalItems} item{totalItems !== 1 ? "s" : ""}</span>
        </h1>
        <Link to="/"><button style={styles.blackBtn}>← Continue Shopping</button></Link>
      </div>

      <div style={isMobile ? styles.layoutMobile : styles.layout}>
        {isMobile && (
          <div style={styles.summaryMobile}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>Total ({totalItems} item{totalItems !== 1 ? "s" : ""})</span>
              <span style={{ color: "var(--cta-color)", fontWeight: "800", fontSize: "20px" }}>₦{total.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>Delivery</span>
              <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>Calculated at checkout</span>
            </div>
            <Link to="/checkout" style={{ display: "block" }}>
              <button style={styles.checkoutBtn}>Proceed to Payment →</button>
            </Link>
          </div>
        )}
        <div style={styles.itemsCol}>
          {cart.map((item) => (
            <div key={getCartItemKey(item)} style={styles.card}>
              <img
                src={item.images?.[0] || FALLBACK_IMG}
                alt={item.name}
                onError={(e) => { e.target.src = FALLBACK_IMG; }}
                style={styles.img}
              />
              <div style={styles.details}>
                <h3 style={styles.itemName}>{item.name}</h3>
                <p style={styles.itemCategory}>{item.category}</p>
                <p style={styles.itemPrice}>
                  ₦{(item.price * (item.quantity || 1)).toLocaleString()}
                </p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>₦{item.price?.toLocaleString()} each</p>
                <div style={styles.qtyRow}>
                  <button onClick={() => updateQuantity(item, (item.quantity || 1) - 1)} style={styles.qtyBtn}>−</button>
                  <span style={styles.qtyNum}>{item.quantity || 1}</span>
                  <button
                    onClick={() => updateQuantity(item, (item.quantity || 1) + 1)}
                    disabled={
                      Number.isFinite(Number(item.selectedVariant?.stock ?? item.stock))
                      && Number(item.quantity || 1) >= Number(item.selectedVariant?.stock ?? item.stock)
                    }
                    style={{
                      ...styles.qtyBtn,
                      opacity:
                        Number.isFinite(Number(item.selectedVariant?.stock ?? item.stock))
                        && Number(item.quantity || 1) >= Number(item.selectedVariant?.stock ?? item.stock)
                          ? 0.45 : 1,
                      cursor:
                        Number.isFinite(Number(item.selectedVariant?.stock ?? item.stock))
                        && Number(item.quantity || 1) >= Number(item.selectedVariant?.stock ?? item.stock)
                          ? "not-allowed" : "pointer"
                    }}
                  >+</button>
                </div>
              </div>
              <button onClick={() => removeFromCart(item)} style={styles.removeBtn}>🗑️</button>
            </div>
          ))}
          <button onClick={clearCart} style={styles.clearBtn}>🗑️ Clear Cart</button>
        </div>

        {!isMobile && (
          <div style={styles.summary}>
            <h2 style={styles.summaryTitle}>Order Summary</h2>
            <div style={styles.summaryRow}>
              <span style={{ color: "var(--text-muted)" }}>Subtotal ({totalItems} items)</span>
              <span style={{ color: "var(--text-primary)" }}>₦{total.toLocaleString()}</span>
            </div>
            <div style={styles.summaryRow}>
              <span style={{ color: "var(--text-muted)" }}>Delivery</span>
              <span style={{ color: "var(--text-muted)" }}>Calculated at checkout</span>
            </div>
            <div style={styles.divider} />
            <div style={styles.summaryRow}>
              <span style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "18px" }}>Total</span>
              <span style={{ color: "var(--cta-color)", fontWeight: "800", fontSize: "20px" }}>₦{total.toLocaleString()}</span>
            </div>
            <Link to="/checkout" style={{ display: "block", marginTop: "24px" }}>
              <button style={styles.checkoutBtn}>Proceed to Payment →</button>
            </Link>
            <Link to="/" style={{ display: "block", marginTop: "12px", textAlign: "center" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>or continue shopping</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
