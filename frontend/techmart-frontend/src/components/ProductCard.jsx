import { Link } from "react-router-dom";

const FALLBACK = "https://placehold.co/300x200?text=No+Image";

export default function ProductCard({ p }) {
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
        }
        .tm-card:hover {
          transform: translateY(-3px);
          border-color: var(--cta-color);
          box-shadow: 0 8px 22px var(--shadow);
        }
        .tm-card-img {
          width: 100%;
          height: 145px;
          object-fit: cover;
          background: var(--bg-secondary);
          display: block;
        }
        .tm-card-category {
          font-size: 10px;
          color: var(--cta-color);
          text-transform: uppercase;
          letter-spacing: .6px;
          margin: 0 0 5px;
          font-weight: 700;
        }
        .tm-card-name {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.4;
          margin: 0 0 7px;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .tm-card-price {
          font-size: 16px;
          color: var(--cta-color);
          font-weight: 800;
          margin: 0;
        }
        @media(min-width:600px) {
          .tm-card-img { height: 165px; }
          .tm-card-name { font-size: 15px; }
        }
        @media(min-width:900px) {
          .tm-card-img { height: 180px; }
        }
      `}</style>
      <Link to={`/product/${p._id}`} className="tm-card">
        <div style={{ position: "relative" }}>
          <img
            src={p.images?.[0] || FALLBACK}
            alt={p.name}
            onError={e => { e.target.onerror = null; e.target.src = FALLBACK; }}
            loading="lazy"
            decoding="async"
            className="tm-card-img"
          />
          {p.stock === 0 && (
            <span style={{ position: "absolute", top: 8, left: 8, background: "#dc2626", color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 9px", borderRadius: 999 }}>
              Out of Stock
            </span>
          )}
          {p.stock > 0 && p.stock <= 5 && (
            <span style={{ position: "absolute", top: 8, left: 8, background: "#b45309", color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 9px", borderRadius: 999 }}>
              Only {p.stock} left
            </span>
          )}
        </div>
        <div style={{ padding: "12px" }}>
          {p.category && <p className="tm-card-category">{p.category}</p>}
          <p className="tm-card-name">{p.name}</p>
          <p className="tm-card-price">₦{p.price?.toLocaleString()}</p>
        </div>
      </Link>
    </>
  );
}
