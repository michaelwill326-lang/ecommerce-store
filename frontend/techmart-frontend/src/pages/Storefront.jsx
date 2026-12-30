import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import ProductCard from "../components/ProductCard";
import Badge from "../components/Badge";

const API = import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com";

export default function Storefront() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadStore = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API}/api/seller/store/${id}`);

        if (!active) return;

        setStore(response.data.seller);
        setProducts(response.data.products || []);
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.status === 404
            ? "This store is unavailable."
            : "We couldn't load this store. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStore();
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "grid", placeItems: "center", color: "var(--text-secondary)" }}>
        Loading store...
      </div>
    );
  }

  if (error || !store) {
    return (
      <div style={{ maxWidth: 700, margin: "60px auto", padding: 24, textAlign: "center", color: "var(--text-primary)" }}>
        <h2>Store unavailable</h2>
        <p style={{ color: "var(--text-secondary)" }}>{error || "This store could not be found."}</p>
        <Link to="/marketplace" style={{ color: "var(--cta-color)", fontWeight: 700 }}>
          Browse Marketplace
        </Link>
      </div>
    );
  }

  const storeName = store.storeName || store.name || "TechMart Store";
  const accent = store.storeColor || "var(--cta-color)";

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px 80px", color: "var(--text-primary)" }}>
      <Link to="/marketplace" style={{ display: "inline-block", marginBottom: 18, color: "var(--text-secondary)", textDecoration: "none", fontSize: 13 }}>
        ← Back to Marketplace
      </Link>

      <section style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 18,
        border: "1px solid var(--border-color)",
        background: "var(--bg-card)",
        marginBottom: 28
      }}>
        {store.storeBanner && (
          <div
            role="img"
            aria-label={`${storeName} store banner`}
            style={{
              height: 190,
              backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.58), rgba(0,0,0,.12)), url("${store.storeBanner}")`,
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
          />
        )}

        <div style={{ padding: "22px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          {store.storeLogo && (
            <img
              src={store.storeLogo}
              alt={`${storeName} logo`}
              onError={e => { e.currentTarget.style.display = "none"; }}
              style={{
                width: 76,
                height: 76,
                borderRadius: 14,
                objectFit: "cover",
                border: "2px solid var(--border-color)",
                background: "var(--bg-secondary)"
              }}
            />
          )}

          <div style={{ flex: 1, minWidth: 180 }}>
            <h1 style={{ margin: 0, fontSize: 25, fontWeight: 800 }}>{storeName}</h1>
            {store.verified === true && (
              <Badge tone="good">Verified Seller</Badge>
            )}
            {store.storeDescription && (
              <p style={{ margin: "10px 0 0", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {store.storeDescription}
              </p>
            )}
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px 14px",
              marginTop: 10,
              color: "var(--text-secondary)",
              fontSize: 13
            }}>
              {store.storeLocation && <span>📍 {store.storeLocation}</span>}
              {store.rating != null && (
                <span>★ {Number(store.rating).toFixed(1)} ({store.reviewCount} {store.reviewCount === 1 ? "review" : "reviews"})</span>
              )}
              <span>{store.completedSales || 0} completed sales</span>
            </div>
          </div>

          <div style={{
            padding: "9px 13px",
            borderRadius: 9,
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            color: accent,
            fontSize: 13,
            fontWeight: 700
          }}>
            {products.length} {products.length === 1 ? "Product" : "Products"}
          </div>
        </div>
      </section>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <h2 style={{ margin: 0, fontSize: 21 }}>Store Products</h2>
        <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
          Browse products from {storeName}
        </span>
      </div>

      {products.length === 0 ? (
        <div style={{
          padding: 40,
          textAlign: "center",
          borderRadius: 14,
          border: "1px solid var(--border-color)",
          background: "var(--bg-card)"
        }}>
          <h3>No products listed yet</h3>
          <p style={{ color: "var(--text-secondary)" }}>This seller hasn't added any products to their store.</p>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 205px), 1fr))",
          gap: 16
        }}>
          {products.map(product => (
            <ProductCard key={product._id} p={product} />
          ))}
        </div>
      )}
    </main>
  );
}
