import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";

const FALLBACK = "https://placehold.co/300x200?text=No+Image";

export default function ProductCard({ p }) {
  const navigate = useNavigate();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const wishlisted = isInWishlist(p._id);

  const handleWishlist = () => {

    if (wishlisted) {
      removeFromWishlist(p._id);
      return;
    }

    const added = addToWishlist(p);
    if (!added) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  };
  const stock = Number(p.stock);
  const hasStock = p.stock !== undefined && p.stock !== null;
  const batteryLabel =
    typeof p.battery === "string" && p.battery.trim()
      ? `${p.battery} battery`
      : p.battery?.healthPercent
        ? `${p.battery.healthPercent}% battery`
        : null;

  const specs = [p.condition, p.storage, batteryLabel].filter(Boolean);

  return (
    <>
      <style>{`
        .tm-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          overflow: hidden;
          text-decoration: none;
          color: var(--text-primary);
          display: block;
          transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
          min-width: 0;
        }
        .tm-card:hover {
          transform: translateY(-3px);
          border-color: var(--cta-color);
          box-shadow: 0 8px 22px var(--shadow);
        }
        .tm-card-image-link,
        .tm-card-body-link {
          display: block;
          color: inherit;
          text-decoration: none;
        }
        .tm-card-heart {
          position: absolute;
          top: 9px;
          right: 9px;
          z-index: 4;
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border: 1px solid var(--border-color);
          border-radius: 50%;
          background: var(--bg-card);
          color: var(--text-primary);
          box-shadow: 0 2px 8px var(--shadow);
          cursor: pointer;
          transition: color .2s ease, background .2s ease, border-color .2s ease;
        }
        .tm-card-heart[aria-pressed="true"] {
          color: #dc2626;
          border-color: #dc2626;
        }
        .tm-card-img-wrap {
          position: relative;
          overflow: hidden;
          background: var(--bg-secondary);
          border-radius: 13px;
          margin: 8px 8px 0;
        }
        .tm-card-img {
          width: 100%;
          aspect-ratio: 1 / .96;
          height: auto;
          object-fit: contain;
          padding: 10px;
          box-sizing: border-box;
          display: block;
          transition: transform .25s ease;
        }
        .tm-card:hover .tm-card-img {
          transform: scale(1.035);
        }
        .tm-card-body {
          padding: 12px;
        }
        .tm-card-category {
          font-size: 10px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: .7px;
          margin: 0 0 6px;
          font-weight: 700;
        }
        .tm-card-name {
          font-size: 15.5px;
          font-weight: 650;
          letter-spacing: -.01em;
          line-height: 1.3;
          margin: 0 0 9px;
          color: var(--text-primary);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 39px;
        }
        .tm-card-specs {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-bottom: 11px;
        }
        .tm-card-spec {
          display: inline-flex;
          align-items: center;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          border-radius: 6px;
          padding: 4px 8px;
          font-size: 11px;
          line-height: 1.3;
        }
        .tm-card-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
        }
        .tm-card-price {
          font-size: 20px;
          line-height: 1.3;
          color: var(--cta-color);
          font-weight: 800;
          letter-spacing: -.01em;
          margin: 0;
        }
        .tm-card-verified {
          color: var(--good, #15803d);
          background: var(--good-soft, rgba(21,128,61,.10));
          border-radius: 5px;
          padding: 4px 7px;
          font-size: 10px;
          font-weight: 700;
        }
        @media(min-width:600px) {
          .tm-card-name { font-size: 16px; }
          .tm-card-body { padding: 13px; }
        }
      `}</style>

      <article className="tm-card">
        <div className="tm-card-img-wrap">
          <Link to={`/product/${p._id}`} className="tm-card-image-link">
          <img
            src={p.images?.[0] || FALLBACK}
            alt={p.name || "Product"}
            onError={e => {
              e.target.onerror = null;
              e.target.src = FALLBACK;
            }}
            loading="lazy"
            decoding="async"
            className="tm-card-img"
          />
          </Link>

          {hasStock && stock === 0 && (
            <span style={{
              position: "absolute", top: 9, left: 9,
              background: "#dc2626", color: "#fff",
              fontSize: 10, fontWeight: 700,
              padding: "5px 9px", borderRadius: 999
            }}>
              Out of Stock
            </span>
          )}

          <button
            type="button"
            className="tm-card-heart"
            aria-label={wishlisted ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
            aria-pressed={wishlisted}
            title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            onClick={handleWishlist}
          >
            <Heart
              size={20}
              strokeWidth={2}
              fill={wishlisted ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>

          {hasStock && stock > 0 && stock <= 5 && (
            <span style={{
              position: "absolute", top: 9, left: 9,
              background: "#b45309", color: "#fff",
              fontSize: 10, fontWeight: 700,
              padding: "5px 9px", borderRadius: 999
            }}>
              Only {stock} left
            </span>
          )}

          {p.sellerVerification === "verified" && (
            <span style={{
              position: "absolute", top: 48, right: 9,
              background: "#dcfce7", color: "#166534",
              fontSize: 10, fontWeight: 700,
              padding: "5px 8px", borderRadius: 999
            }}>
              ✓ Verified
            </span>
          )}
        </div>

        <div className="tm-card-body">
          <Link to={`/product/${p._id}`} className="tm-card-body-link">
            {p.category && (
              <p className="tm-card-category">{p.category}</p>
            )}

            {p.imeiClean === true && (
              <span style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                marginBottom: 8,
                padding: "5px 9px",
                borderRadius: 999,
                background: "var(--bg-secondary)",
                border: "1px solid #16a34a",
                color: "#16a34a",
                fontSize: 10,
                fontWeight: 800
              }}>
                🛡 IMEI CLEAN
              </span>
            )}

            <p className="tm-card-name">{p.name}</p>
          </Link>

          {p.sellerStoreId && p.sellerStoreName && (
            <p style={{
              margin: "0 0 10px",
              fontSize: 11,
              color: "var(--text-muted)",
              fontWeight: 600
            }}>
              Store:{" "}
              <Link
                to={`/store/${p.sellerStoreId}`}
                style={{
                  color: "var(--cta-color)",
                  textDecoration: "none"
                }}
              >
                {p.sellerStoreName}
              </Link>
            </p>
          )}

          <Link to={`/product/${p._id}`} className="tm-card-body-link">
            {specs.length > 0 && (
              <div className="tm-card-specs">
                {specs.map((spec, index) => (
                  <span className="tm-card-spec" key={`${spec}-${index}`}>
                    {spec}
                  </span>
                ))}
              </div>
            )}

            <div className="tm-card-bottom">
              <p className="tm-card-price">
                {p.price != null
                  ? `₦${Number(p.price).toLocaleString("en-NG")}`
                  : "Price unavailable"}
              </p>
            </div>
          </Link>
        </div>
      </article>
    </>
  );
}
