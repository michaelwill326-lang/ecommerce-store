import { FEATURES } from "../config/features";
import { useEffect, useState, useMemo, useRef, useCallback, useDeferredValue } from "react";
import { Link } from "react-router-dom";
import FlashSaleBanner from "../components/FlashSaleBanner";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/Skeleton";

const CATEGORIES = ["All", "Phones", "Laptops", "Tablets", "Audio", "Accessories", "Computers", "Wearables", "Printers"];
// The backend matches categories by substring, so send the singular stem
const CATEGORY_VALUES = { Phones: "Phone", Laptops: "Laptop", Tablets: "Tablet", Computers: "Computer", Wearables: "Wearable", Printers: "Printer" };
const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Most Popular", value: "popular" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [recent] = useState(() => { try { return JSON.parse(localStorage.getItem("recent")) || []; } catch { return []; } });
  const [page, setPage] = useState(1);
  const isLoggedIn = !!sessionStorage.getItem("token");
  const ITEMS_PER_PAGE = 20;
  const observerRef = useRef(null);

  const loaderRef = useRef(null);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed.length === 1) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, 700);
    return () => clearTimeout(timer);
  }, [search]);


  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (debouncedSearch.length >= 2) {
      params.set("search", debouncedSearch);
    }
    if (category !== "All") params.set("category", CATEGORY_VALUES[category] || category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    fetch(`${import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com"}/api/products?${params.toString()}`)
      .then(res => { if (!res.ok) throw new Error("Failed to fetch"); return res.json(); })
      .then(data => {
        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : [];

        setProducts(productList);

        setTrending(
          [...productList]
            .sort((a,b)=>(b.reviews?.length||0)-(a.reviews?.length||0))
            .slice(0,6)
        );

        setLoading(false);
      })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [debouncedSearch, category, minPrice, maxPrice]);

  const filtered = useMemo(() => {
    let result = [...products];
    if (sortBy === "price_asc") result.sort((a,b) => a.price - b.price);
    else if (sortBy === "price_desc") result.sort((a,b) => b.price - a.price);
    else if (sortBy === "popular") result.sort((a,b) => (b.reviews?.length||0) - (a.reviews?.length||0));
    else result.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    return result;
  }, [products, sortBy]);

  const isFiltering = search || category !== "All" || minPrice || maxPrice || sortBy !== "newest";
  const paginatedProducts = useMemo(() => filtered.slice(0, page * ITEMS_PER_PAGE), [filtered, page]);
  const hasMore = paginatedProducts.length < filtered.length;

  const handleObserver = useCallback((entries) => {
    const target = entries[0];
    if (target.isIntersecting && hasMore) {
      setPage(prev => prev + 1);
    }
  }, [hasMore]);

  useEffect(() => {
    const option = { root: null, rootMargin: "20px", threshold: 0 };
    observerRef.current = new IntersectionObserver(handleObserver, option);
    if (loaderRef.current) observerRef.current.observe(loaderRef.current);
    return () => { if (observerRef.current) observerRef.current.disconnect(); };
  }, [handleObserver]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [search, category, sortBy, minPrice, maxPrice]);


  if (loading) return <div className="tm-container"><ProductGridSkeleton count={8} /></div>;
  if (error) return <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"60vh"}}><p style={{color:"var(--cta-color)"}}>⚠️ {error}</p><button onClick={()=>window.location.reload()} style={{marginTop:"16px",padding:"10px 24px",background:"var(--cta-color)",color:"#fff",border:"none",borderRadius:"8px",cursor:"pointer"}}>Retry</button></div>;

  return (
    <>
      <style>{`
        .tm-market-hero{position:relative;overflow:hidden;margin:0 0 20px;padding:clamp(22px,4vw,38px);border:1px solid var(--border-color);border-radius:20px;background:linear-gradient(135deg,var(--bg-card),var(--bg-secondary));box-shadow:0 8px 28px var(--shadow)}
        .tm-market-hero:after{content:"";position:absolute;width:230px;height:230px;right:-90px;top:-110px;border-radius:50%;background:rgba(255,194,26,.13);pointer-events:none}
        .tm-market-kicker{display:inline-flex;padding:6px 11px;border-radius:999px;background:#ffc21a;color:#1b1a12;font-size:11px;font-weight:900;letter-spacing:.5px}
        .tm-market-hero h1{max-width:680px;margin:16px 0 10px;color:var(--text-primary);font-size:clamp(27px,5vw,43px);line-height:1.12;font-weight:900;letter-spacing:-1.2px}
        .tm-market-hero p{max-width:620px;margin:0;color:var(--text-secondary);font-size:14px;line-height:1.75}
        .tm-market-links{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
        .tm-market-link{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:10px 16px;border:1px solid var(--border-color);border-radius:999px;background:var(--bg-card);color:var(--text-primary);text-decoration:none;font-size:13px;font-weight:800;transition:transform .2s,border-color .2s}
        .tm-market-link:hover{transform:translateY(-2px);border-color:#ffc21a}
        .tm-market-link.primary{background:#ffc21a;border-color:#ffc21a;color:#1b1a12}
        .tm-container{max-width:1200px;margin:0 auto;padding:22px 14px 40px;box-sizing:border-box;width:100%;min-height:70vh}
        .tm-search{width:100%;padding:12px 20px;border-radius:999px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);font-size:15px;outline:none;box-sizing:border-box}
        .tm-search::placeholder{color:var(--text-muted)}
        .tm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:30px}



        .tm-title{font-size:17px;font-weight:800;margin:0 0 14px;color:var(--text-primary);letter-spacing:-.3px}
        .tm-cat-btn{padding:6px 14px;border-radius:999px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-secondary);font-size:12px;cursor:pointer;white-space:nowrap;font-weight:600;transition:all 0.2s}
        .tm-cat-btn.active{background:var(--cta-color);color:var(--cta-text);border-color:transparent}
        .tm-select{padding:8px 12px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);font-size:13px;outline:none;cursor:pointer}
        .tm-price-input{width:100%;padding:8px 12px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);font-size:13px;outline:none;box-sizing:border-box}
        @media(min-width:600px){.tm-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.tm-title{font-size:19px}}
        @media(min-width:900px){.tm-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}.tm-title{font-size:21px}}
        @media(min-width:1200px){.tm-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:20px}}
      `}</style>
      <div className="tm-container">
        <section className="tm-market-hero" aria-label="TechMart marketplace introduction">
          <span className="tm-market-kicker">✦ TECHMART MARKETPLACE</span>
          <h1>Find the tech you love. Shop with confidence.</h1>
          <p>Discover phones, laptops and electronics from sellers on TechMart. Explore our marketplace, check a device, and access secure digital payments in one place.</p>
          <nav className="tm-market-links" aria-label="Explore TechMart">
            <a className="tm-market-link primary" href="#tm-marketplace-products">Explore Marketplace ↓</a>
            <Link className="tm-market-link" to="/phone-checker">📱 Phone Checker</Link>
            <Link className="tm-market-link" to="/pay">💳 TechMart Pay</Link>
          </nav>
        </section>

        <FlashSaleBanner />

        {/* 💳 TECHMART PAY PROMO */}
        {FEATURES.payPromo && (
        <div style={{ margin:"0 0 20px", position:"relative", overflow:"hidden", borderRadius:"18px", background:"var(--bg-card)", border:"1px solid var(--border-color)", boxShadow:"0 8px 32px var(--shadow)" }}>
          <div style={{ position:"absolute", width:"200px", height:"200px", borderRadius:"50%", background:"rgba(99,102,241,0.1)", filter:"blur(40px)", top:"-60px", right:"-40px", pointerEvents:"none" }} />
          <div style={{ position:"relative", zIndex:1, padding:"20px 20px 18px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"16px", flexWrap:"wrap" }}>
            <div style={{ flex:"1 1 220px" }}>
              <div style={{ display:"inline-flex", alignItems:"center", gap:"6px", padding:"4px 10px", borderRadius:"999px", background:"rgba(99,102,241,0.15)", border:"1px solid rgba(99,102,241,0.3)", color:"#818cf8", fontSize:"10px", fontWeight:"800", letterSpacing:"0.6px", marginBottom:"10px" }}>
                💳 TECHMART PAY
              </div>
              <h3 style={{ margin:"0 0 6px", color:"var(--text-primary)", fontSize:"clamp(15px,3vw,20px)", fontWeight:"900", lineHeight:1.2 }}>Send Money. Pay Bills. Buy Airtime.</h3>
              <p style={{ margin:"0 0 14px", color:"var(--text-secondary)", fontSize:"12px", lineHeight:1.6 }}>TechMart's built-in fintech wallet — fund, send, save and pay all in one place.</p>
              <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
                {["💸 Send Money","📱 Airtime & Data","🧾 Pay Bills","🔒 Savings Vault","🔗 Pay Links"].map(f => (
                  <span key={f} style={{ padding:"4px 10px", borderRadius:"999px", background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.2)", color:"var(--text-secondary)", fontSize:"10px", fontWeight:"600" }}>{f}</span>
                ))}
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:"8px", flexShrink:0 }}>
              <Link to="/pay" style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:"6px", padding:"12px 22px", borderRadius:"12px", background:"linear-gradient(135deg,#6366f1,#4f46e5)", color:"#fff", textDecoration:"none", fontWeight:"800", fontSize:"13px", boxShadow:"0 6px 20px rgba(99,102,241,0.4)", whiteSpace:"nowrap" }}>
                Open TechMart Pay →
              </Link>
              {!isLoggedIn && (
                <Link to="/signup" style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", gap:"6px", padding:"10px 22px", borderRadius:"12px", background:"var(--bg-secondary)", border:"1px solid var(--border-color)", color:"var(--text-primary)", textDecoration:"none", fontWeight:"700", fontSize:"12px", whiteSpace:"nowrap" }}>
                  Create Free Account
                </Link>
              )}
            </div>
          </div>
        </div>
        )}

        {/* SEARCH BAR */}
        <div style={{ marginBottom: "16px", display: "flex", gap: "8px" }}>
          <input type="text" placeholder="🔍 Search products..." value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => { if (e.key === "Enter") setSearch(inputValue.trim()); }} className="tm-search" style={{ flex: 1 }} />
          <Link to="/ai-search" style={{ display: "flex", alignItems: "center", gap: "6px", padding: "12px 16px", background: "var(--cta-color)", color: "var(--cta-text)", borderRadius: "999px", textDecoration: "none", fontWeight: "700", fontSize: "13px", whiteSpace: "nowrap", flexShrink: 0 }}>
            🤖 AI Search
          </Link>
        </div>

        {/* CATEGORY PILLS */}
        <div className="hide-scrollbar" style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "8px", marginBottom: "12px" }}>
          {CATEGORIES.map(cat => (
            <button key={cat} className={`tm-cat-btn${category === cat ? " active" : ""}`} onClick={() => setCategory(cat)}>{cat}</button>
          ))}
        </div>

        {/* FILTER ROW */}
        <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "16px", flexWrap: "wrap" }}>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="tm-select">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button onClick={() => setShowFilters(!showFilters)} style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid var(--border-color)", background: showFilters ? "var(--cta-color)" : "var(--bg-card)", color: showFilters ? "#fff" : "var(--text-primary)", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}>
            {showFilters ? "Hide Filters" : "Price Filter"}
          </button>
          {isFiltering && (
            <button onClick={() => { setSearch(""); setInputValue(""); setCategory("All"); setSortBy("newest"); setMinPrice(""); setMaxPrice(""); }} style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #dc2626", background: "transparent", color: "#dc2626", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}>
              Clear All
            </button>
          )}
          <span style={{ color: "var(--text-muted)", fontSize: "13px", marginLeft: "auto" }}>{filtered.length} product{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* PRICE FILTER */}
        {showFilters && (
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
            <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Price Range (₦)</p>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <input type="number" placeholder="Min price" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="tm-price-input" />
              <span style={{ color: "var(--text-muted)" }}>—</span>
              <input type="number" placeholder="Max price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="tm-price-input" />
            </div>
          </div>
        )}

        {/* RESULTS */}
        {isFiltering ? (
          <section>
            <h2 className="tm-title">
              {search ? `🔍 Results for "${search}"` : category !== "All" ? `📱 ${category}` : "🛍 All Products"}
            </h2>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <p style={{ fontSize: "40px", margin: "0 0 12px" }}>😕</p>
                <p style={{ color: "var(--text-muted)" }}>No products found. Try different filters.</p>
                <button onClick={() => { setSearch(""); setInputValue(""); setCategory("All"); setSortBy("newest"); setMinPrice(""); setMaxPrice(""); }} style={{ marginTop: "12px", padding: "10px 24px", background: "var(--cta-color)", color: "var(--cta-text)", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>Clear Filters</button>
              </div>
            ) : (
              <div className="tm-grid">{filtered.map(p=><ProductCard key={p._id} p={p}/>)}</div>
            )}
          </section>
        ) : (
          <>
            {trending.length > 0 && (
              <section>
                <h2 className="tm-title">🔥 Trending</h2>
                <div className="tm-grid">{trending.map(p=><ProductCard key={p._id} p={p}/>)}</div>
              </section>
            )}
            <section id="tm-marketplace-products">
              <h2 className="tm-title">🛍 All Products</h2>
              <div className="tm-grid">{paginatedProducts.map(p=><ProductCard key={p._id} p={p}/>)}</div>
              <div ref={loaderRef} style={{ padding: "20px", textAlign: "center" }}>
                {hasMore && <div style={{ width: "30px", height: "30px", border: "3px solid var(--border-color)", borderTop: "3px solid var(--cta-color)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />}
                {!hasMore && filtered.length > ITEMS_PER_PAGE && <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>All {filtered.length} products loaded</p>}
              </div>
            </section>
            {recent.length > 0 && (
              <section>
                <h2 className="tm-title">👀 Recently Viewed</h2>
                <div className="tm-grid">{recent.map(p=><ProductCard key={p._id} p={p}/>)}</div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
