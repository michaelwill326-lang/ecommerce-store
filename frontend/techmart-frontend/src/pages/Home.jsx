import { FEATURES } from "../config/features";
import { useEffect, useState, useMemo, useRef, useCallback, useDeferredValue } from "react";
import { Link } from "react-router-dom";
import FlashSaleBanner from "../components/FlashSaleBanner";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/Skeleton";
import Badge from "../components/Badge";

const CATEGORIES = ["All", "Phones", "Laptops", "Tablets", "Audio", "Accessories", "Computers", "Wearables", "Printers"];
// The backend matches categories by substring, so send the singular stem
const CATEGORY_VALUES = { Phones: "Phone", Laptops: "Laptop", Tablets: "Tablet", Computers: "Computer", Wearables: "Wearable", Printers: "Printer" };
const CATEGORY_ALIASES = {
  phone: "phones",
  phones: "phones",
  laptop: "laptops",
  laptops: "laptops",
  tablet: "tablets",
  tablets: "tablets",
  audio: "audio",
  accessory: "accessories",
  accessories: "accessories",
  computer: "computers",
  computers: "computers",
  wearable: "wearables",
  wearables: "wearables",
  printer: "printers",
  printers: "printers",
};

const normalizeCategory = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  return CATEGORY_ALIASES[normalized] || normalized;
};

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Most Popular", value: "popular" },
];

export default function Home() {
  const [buyerJourneyStep, setBuyerJourneyStep] = useState(0);
  const buyerJourneySteps = [
    {
      title: "Choose your item",
      heading: "Your money stays with you.",
      summary: "Browse and choose a device.",
      description: "You choose an item and place an order. No payment has moved into escrow at this stage.",
      position: "buyer",
      positionLabel: "with you",
    },
    {
      title: "Pay securely",
      heading: "Payment is held securely.",
      summary: "Eligible payment enters escrow.",
      description: "For an eligible order, payment enters TechMart's escrow process. The seller cannot access the held funds while they fulfil the order.",
      position: "held",
      positionLabel: "held in TechMart Pay",
    },
    {
      title: "Receive and inspect",
      heading: "Your funds stay protected.",
      summary: "Check your device before confirming.",
      description: "Receive your device and inspect it. If there is a problem, raise a dispute. Funds remain held while the active dispute is reviewed.",
      position: "held",
      positionLabel: "held in TechMart Pay",
    },
    {
      title: "Confirm your order",
      heading: "Funds can be released.",
      summary: "Confirmation completes the flow.",
      description: "When you are satisfied, confirm your order. The escrow funds can then be released to the seller according to the order's protection flow.",
      position: "seller",
      positionLabel: "released to the seller",
    },
  ];
  const [products, setProducts] = useState([]);
  const [featuredStores, setFeaturedStores] = useState([]);
  const [categoryProducts, setCategoryProducts] = useState([]);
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
  const [conditions, setConditions] = useState([]);
  const [storages, setStorages] = useState([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") setMobileFiltersOpen(false);
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileFiltersOpen]);
  const [recent, setRecent] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("recent"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const refreshRecent = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("recent"));
        setRecent(Array.isArray(saved) ? saved : []);
      } catch {
        setRecent([]);
      }
    };

    window.addEventListener("focus", refreshRecent);
    window.addEventListener("pageshow", refreshRecent);
    window.addEventListener("storage", refreshRecent);

    return () => {
      window.removeEventListener("focus", refreshRecent);
      window.removeEventListener("pageshow", refreshRecent);
      window.removeEventListener("storage", refreshRecent);
    };
  }, []);
  const [page, setPage] = useState(1);
  const isLoggedIn = !!sessionStorage.getItem("token");
  const ITEMS_PER_PAGE = 20;
  const observerRef = useRef(null);

  const loaderRef = useRef(null);

  useEffect(() => {
    const trimmed = search.trim();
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

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com"}/api/seller/stores`)
      .then(res => { if (!res.ok) throw new Error("Stores request failed"); return res.json(); })
      .then(data => setFeaturedStores(Array.isArray(data) ? data : []))
      .catch(err => console.error("Featured stores unavailable:", err.message));
  }, []);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com"}/api/products`)
      .then(res => {
        if (!res.ok) throw new Error("Category listing request failed");
        return res.json();
      })
      .then(data => {
        const list = Array.isArray(data) ? data : Array.isArray(data.products) ? data.products : [];
        setCategoryProducts(list);
      })
      .catch(err => console.error("Category counts unavailable:", err.message));
  }, []);

  const categoryCards = useMemo(() => {
    const groups = [
      { label: "Phones", icon: "📱" },
      { label: "Laptops", icon: "💻" },
      { label: "Tablets", icon: "▭" },
      { label: "Audio", icon: "🎧" },
      { label: "Accessories", icon: "🔌" },
      { label: "Computers", icon: "🖥️" },
      { label: "Wearables", icon: "⌚" },
      { label: "Printers", icon: "🖨️" },
    ];

    return groups.map(group => ({
      ...group,
      value: group.label,
      count: categoryProducts.filter(
        product => normalizeCategory(product.category) === normalizeCategory(group.label)
      ).length,
    })).filter(group => group.count > 0);
  }, [categoryProducts]);

  // Latest real listings created within the last three months
  const listedThisWeek = useMemo(() => {
    const now = new Date();
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    return categoryProducts
      .filter(product => {
        const createdAt = new Date(product.createdAt);
        return Number.isFinite(createdAt.getTime()) &&
          createdAt >= threeMonthsAgo && createdAt <= now;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
  }, [categoryProducts]);

  // Real phone listings, ordered from lowest to highest price
  const phoneCarousel = useMemo(() => {
    return categoryProducts
      .filter(product =>
        normalizeCategory(product.category) === "phones" &&
        Number.isFinite(Number(product.price)) &&
        Number(product.price) > 0 &&
        Number(product.price) <= 300000
      )
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 6);
  }, [categoryProducts]);

  const toggleCondition = (value, checked) => {
    setConditions(current =>
      checked
        ? [...current.filter(item => item !== value), value]
        : current.filter(item => item !== value)
    );
  };

  const toggleStorage = (value, checked) => {
    setStorages(current =>
      checked
        ? [...current.filter(item => item !== value), value]
        : current.filter(item => item !== value)
    );
  };

  const availableConditions = useMemo(
    () => [...new Set(products.map(p => String(p.condition || "").trim()).filter(Boolean))].sort(),
    [products]
  );

  const availableStorage = useMemo(
    () => [...new Set(products.map(p => String(p.storage || "").trim()).filter(Boolean))].sort(),
    [products]
  );

  const filtered = useMemo(() => {
    let result = [...products];

    if (conditions.length) {
      const selectedConditions = conditions.map(value => value.toLowerCase());
      result = result.filter(p =>
        selectedConditions.includes(String(p.condition || "").trim().toLowerCase())
      );
    }

    if (storages.length) {
      const selectedStorages = storages.map(value => value.toLowerCase());
      result = result.filter(p =>
        selectedStorages.includes(String(p.storage || "").trim().toLowerCase())
      );
    }

    if (verifiedOnly) {
      result = result.filter(p => p.sellerVerification === "verified");
    }

    if (sortBy === "price_asc") result.sort((a,b) => a.price - b.price);
    else if (sortBy === "price_desc") result.sort((a,b) => b.price - a.price);
    else if (sortBy === "popular") result.sort((a,b) => (b.reviews?.length||0) - (a.reviews?.length||0));
    else result.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

    return result;
  }, [products, sortBy, conditions, storages, verifiedOnly]);

  const isFiltering = search || category !== "All" || minPrice || maxPrice || sortBy !== "newest" || conditions.length > 0 || storages.length > 0 || verifiedOnly;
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
  useEffect(() => { setPage(1); }, [search, category, sortBy, minPrice, maxPrice, conditions, storages, verifiedOnly]);


  if (loading) return <div className="tm-container"><ProductGridSkeleton count={8} /></div>;
  if (error) return <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"60vh"}}><p style={{color:"var(--cta-color)"}}>⚠️ {error}</p><button onClick={()=>window.location.reload()} style={{marginTop:"16px",padding:"10px 24px",background:"var(--cta-color)",color:"#fff",border:"none",borderRadius:"8px",cursor:"pointer"}}>Retry</button></div>;

  return (
    <>
      <style>{`
        .tm-market-hero{position:relative;overflow:hidden;margin:0 0 28px;padding:clamp(22px,4vw,38px);border:1px solid var(--border-color);border-radius:20px;background:linear-gradient(135deg,var(--bg-card),var(--bg-secondary));box-shadow:0 8px 28px var(--shadow)}
        .tm-market-hero:after{content:"";position:absolute;width:230px;height:230px;right:-90px;top:-110px;border-radius:50%;background:rgba(255,194,26,.13);pointer-events:none}
        .tm-v2-hero{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(230px,.65fr);align-items:center;gap:28px;min-height:300px;padding:clamp(24px,4vw,46px);background:linear-gradient(125deg,var(--bg-card) 0%,var(--bg-secondary) 72%,rgba(255,194,26,.09) 100%)}
        .tm-v2-hero-copy{position:relative;z-index:1}
        .tm-v2-hero h1{max-width:680px;margin:17px 0 12px;color:var(--text-primary);font-size:clamp(32px,5vw,52px);line-height:1.08;font-weight:900;letter-spacing:-1.8px}
        .tm-v2-hero-copy>p{max-width:620px;margin:0;color:var(--text-secondary);font-size:15px;line-height:1.8}
        .tm-v2-hero-side{position:relative;z-index:1;min-height:215px;display:flex;flex-direction:column;justify-content:space-between;gap:18px;padding:22px;overflow:hidden;border:1px solid var(--border-color);border-radius:18px;background:var(--bg-primary);box-shadow:0 14px 35px var(--shadow)}
        .tm-v2-hero-mark{position:absolute;right:17px;top:4px;color:var(--brand-yellow);font-size:112px;line-height:1;font-weight:900;opacity:.13}
        .tm-v2-hero-note{position:relative;display:grid;gap:9px;max-width:260px}
        .tm-v2-note-label,.tm-v2-eyebrow{color:var(--brand-accent-text);font-size:10px;font-weight:900;letter-spacing:1.2px}
        .tm-v2-hero-note strong{color:var(--text-primary);font-size:22px;line-height:1.2}
        .tm-v2-hero-note>span:last-child{color:var(--text-secondary);font-size:12px;line-height:1.6}
        .tm-v2-hero-tags{display:flex;flex-wrap:wrap;gap:7px}
        .tm-v2-hero-tags span{padding:7px 10px;border:1px solid var(--border-color);border-radius:999px;color:var(--text-secondary);font-size:11px;font-weight:700}
        .tm-v2-trust{display:grid;grid-template-columns:minmax(190px,.72fr) minmax(0,1.7fr);gap:20px;margin:0 0 22px;padding:22px;border:1px solid var(--border-color);border-radius:16px;background:var(--bg-card)}
        .tm-v2-trust-heading h2{margin:8px 0;color:var(--text-primary);font-size:22px;line-height:1.2}
        .tm-v2-trust-heading p{margin:0 0 14px;color:var(--text-secondary);font-size:12px;line-height:1.7}
        .tm-v2-trust-link{display:inline-flex;align-items:center;gap:7px;color:var(--brand-accent-text);font-size:12px;font-weight:800;text-decoration:none}
        .tm-v2-trust-link:hover{text-decoration:underline}
        .tm-v2-journey{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-width:0;border:1px solid var(--border-color);border-radius:13px;overflow:hidden;background:var(--bg-primary)}
        .tm-v2-journey-stage{display:flex;flex-direction:column;justify-content:space-between;gap:20px;min-width:0;padding:20px;background:var(--bg-secondary)}
        .tm-v2-journey-label{color:var(--brand-accent-text);font-size:9px;font-weight:900;letter-spacing:1.1px}
        .tm-v2-journey-stage h3{margin:8px 0;color:var(--text-primary);font-size:18px;line-height:1.25}
        .tm-v2-journey-stage>div:first-child>p{min-height:55px;margin:0;color:var(--text-secondary);font-size:12px;line-height:1.65}
        .tm-v2-money-rail{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
        .tm-v2-money-line{position:absolute;top:17px;left:16.66%;right:16.66%;height:4px;border-radius:9px;background:var(--border-color);overflow:hidden}
        .tm-v2-money-progress{display:block;height:100%;width:0;background:var(--brand-yellow);transition:width .25s ease}
        .tm-v2-money-progress.position-held{width:50%}
        .tm-v2-money-progress.position-seller{width:100%}
        .tm-v2-money-node{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:7px;color:var(--text-muted);font-size:10px;font-weight:700}
        .tm-v2-money-node>span{display:grid;place-items:center;width:36px;height:36px;border:1px solid var(--border-color);border-radius:50%;background:var(--bg-card);font-size:17px}
        .tm-v2-money-node.active>span{border-color:var(--brand-yellow);background:var(--brand-yellow);color:#1b1a12}
        .tm-v2-money-node.active{color:var(--text-primary)}
        .tm-v2-money-node small{font-size:9px;text-align:center}
        .tm-v2-journey-controls{display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--text-muted);font-size:10px}
        .tm-v2-journey-controls button{display:inline-flex;align-items:center;gap:8px;padding:9px 13px;border:0;border-radius:999px;background:var(--brand-yellow);color:#1b1a12;font-size:11px;font-weight:900;cursor:pointer}
        .tm-v2-journey-controls button:focus-visible,.tm-v2-journey-steps button:focus-visible{outline:2px solid var(--cta-color);outline-offset:3px}
        .tm-v2-journey-steps{display:grid;align-content:center;gap:5px;margin:0;padding:12px;list-style:none}
        .tm-v2-journey-steps button{display:flex;align-items:flex-start;gap:10px;width:100%;padding:10px;border:0;border-radius:10px;background:transparent;text-align:left;cursor:pointer}
        .tm-v2-journey-steps li.active button{background:rgba(255,194,26,.13)}
        .tm-v2-journey-steps .tm-v2-step-number{display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;border-radius:9px;background:var(--bg-secondary);color:var(--text-secondary);font-size:10px;font-weight:900}
        .tm-v2-journey-steps li.active .tm-v2-step-number{background:var(--brand-yellow);color:#1b1a12}
        .tm-v2-journey-steps li.past .tm-v2-step-number{background:var(--bg-secondary);color:var(--brand-accent-text)}
        .tm-v2-journey-step-copy{display:grid;gap:4px;min-width:0}
        .tm-v2-journey-step-copy strong{color:var(--text-primary);font-size:11px}
        .tm-v2-journey-step-copy small{color:var(--text-secondary);font-size:10px;line-height:1.5}
        .tm-v2-dispute-note{grid-column:1/-1;display:flex;align-items:flex-start;gap:9px;margin:0;padding:11px 13px;border:1px solid var(--border-color);border-radius:10px;color:var(--text-secondary);font-size:11px;line-height:1.6}
        .tm-v2-dispute-note span{flex:none}
        @media(max-width:900px){.tm-v2-trust{grid-template-columns:1fr}.tm-v2-journey{grid-template-columns:1fr 1fr}}
        @media(max-width:620px){.tm-v2-trust{padding:18px;gap:16px}.tm-v2-journey{grid-template-columns:1fr}.tm-v2-journey-stage{padding:17px}.tm-v2-journey-stage>div:first-child>p{min-height:0}.tm-v2-journey-steps{padding:9px}.tm-v2-journey-steps button{padding:9px}.tm-v2-journey-step-copy small{font-size:11px}.tm-v2-dispute-note{font-size:10px}}
        .tm-v2-categories{margin:0 0 22px}
        .tm-v2-categories-heading{display:flex;align-items:end;justify-content:space-between;gap:12px;margin-bottom:12px}
        .tm-v2-categories-heading .tm-title{margin:6px 0 0}
        .tm-v2-categories-total{color:var(--text-muted);font-size:11px}
        .tm-v2-category-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .tm-v2-category-card{display:grid;grid-template-columns:40px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;column-gap:11px;text-align:left;min-width:0;padding:13px;border:1px solid var(--border-color);border-radius:14px;background:var(--bg-card);color:var(--text-primary);cursor:pointer;transition:transform .18s,border-color .18s}
        .tm-v2-category-card:hover,.tm-v2-category-card.active{border-color:var(--cta-color);transform:translateY(-2px)}
        .tm-v2-category-icon{grid-row:1/3;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--bg-secondary);font-size:21px}
        .tm-v2-category-name{font-size:13px;font-weight:800}
        .tm-v2-category-count{margin-top:3px;color:var(--text-muted);font-size:11px}
        @media(min-width:600px){.tm-v2-category-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}}
        @media(max-width:900px){.tm-v2-trust{grid-template-columns:1fr}.tm-v2-trust-steps{gap:18px}.tm-v2-trust-link{justify-self:start}}
        @media(max-width:620px){.tm-v2-hero{grid-template-columns:1fr;gap:22px;min-height:0;padding:24px 20px 26px}.tm-v2-hero h1{font-size:34px;letter-spacing:-1.1px}.tm-v2-hero-copy>p{font-size:13px}.tm-v2-hero-side{min-height:180px;padding:19px}.tm-v2-hero-mark{font-size:90px}.tm-market-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.tm-market-link{min-height:48px;padding:10px 11px;text-align:center;line-height:1.25}.tm-market-link.primary{grid-column:1/-1}.tm-container{padding-bottom:calc(56px + env(safe-area-inset-bottom,0px))}.tm-v2-trust{padding:18px;gap:18px}.tm-v2-trust-steps{grid-template-columns:1fr;gap:15px}.tm-v2-trust-step p{font-size:12px}}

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
        .tm-multi-filter{position:relative;min-width:145px;color:var(--text-primary);font-size:13px}
        .tm-multi-filter>summary{display:flex;align-items:center;gap:9px;min-height:36px;padding:7px 12px;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);cursor:pointer;list-style:none}
        .tm-multi-filter>summary::-webkit-details-marker{display:none}
        .tm-multi-filter>summary:after{content:"▾";color:var(--text-muted)}
        .tm-multi-filter[open]>summary{border-color:var(--cta-color)}
        .tm-multi-filter-options{position:absolute;top:calc(100% + 6px);left:0;z-index:30;display:grid;gap:2px;min-width:190px;max-height:240px;overflow:auto;padding:8px;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-card);box-shadow:0 10px 28px var(--shadow)}
        .tm-multi-filter-options label,.tm-mobile-multi-options label{display:flex;align-items:center;gap:9px;padding:8px;border-radius:6px;color:var(--text-primary);font-size:13px;cursor:pointer}
        .tm-multi-filter-options label:hover,.tm-mobile-multi-options label:hover{background:var(--bg-secondary)}
        .tm-multi-filter-options input,.tm-mobile-multi-options input{width:16px;height:16px;accent-color:var(--cta-color)}
        .tm-filter-empty{padding:8px;color:var(--text-muted);font-size:12px}
        .tm-mobile-multi-filter{display:grid;gap:7px;color:var(--text-secondary);font-size:12px;font-weight:750}
        .tm-mobile-multi-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;padding:8px;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-secondary)}
        .tm-mobile-multi-options label{min-width:0;overflow-wrap:anywhere}
        @media(max-width:620px){.tm-multi-filter-options{position:static;min-width:0;max-height:180px;margin-top:6px;box-shadow:none}}
        .tm-price-input{width:100%;padding:8px 12px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);font-size:13px;outline:none;box-sizing:border-box}
        @media(min-width:600px){.tm-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.tm-title{font-size:19px}}
        @media(min-width:900px){.tm-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}.tm-title{font-size:21px}}
        @media(min-width:1200px){.tm-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:20px}}
        .tm-mobile-filter-trigger{display:none}
        .tm-mobile-filter-overlay{position:fixed;inset:0;z-index:10020;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.58)}
        .tm-mobile-filter-sheet{display:flex;flex-direction:column;width:100%;max-width:560px;max-height:88vh;max-height:88dvh;overflow-y:auto;padding:20px 18px calc(16px + env(safe-area-inset-bottom,0px));border:1px solid var(--border-color);border-bottom:0;border-radius:20px 20px 0 0;background:var(--bg-card);color:var(--text-primary);box-shadow:0 -12px 40px rgba(0,0,0,.22)}
        .tm-mobile-filter-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--border-color)}
        .tm-mobile-filter-header h2{margin:0;font-size:19px;font-weight:850;color:var(--text-primary)}
        .tm-mobile-filter-header p{margin:5px 0 0;color:var(--text-muted);font-size:12px}
        .tm-mobile-filter-close{width:38px;height:38px;border:1px solid var(--border-color);border-radius:50%;background:var(--bg-secondary);color:var(--text-primary);font-size:25px;line-height:1;cursor:pointer}
        .tm-mobile-filter-fields{display:grid;gap:15px;padding:18px 0}
        .tm-mobile-filter-fields>label{display:grid;gap:7px;color:var(--text-secondary);font-size:12px;font-weight:750}
        .tm-mobile-filter-fields .tm-select{width:100%;min-height:44px}
        .tm-mobile-price-fields{display:grid;gap:9px;color:var(--text-secondary);font-size:12px}
        .tm-mobile-price-fields>div{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .tm-mobile-price-fields .tm-price-input{min-height:44px}
        .tm-mobile-filter-footer{position:sticky;bottom:-1px;display:grid;grid-template-columns:1fr 1.5fr;gap:10px;padding-top:13px;border-top:1px solid var(--border-color);background:var(--bg-card)}
        .tm-mobile-filter-footer button{min-height:46px;padding:10px 14px;border:1px solid var(--border-color);border-radius:10px;background:var(--bg-secondary);color:var(--text-primary);font-size:13px;font-weight:800;cursor:pointer}
        .tm-mobile-filter-footer button:last-child{border-color:var(--cta-color);background:var(--cta-color);color:var(--cta-text)}
        @media(max-width:620px){.tm-desktop-filter-control,.tm-desktop-price-panel{display:none!important}.tm-mobile-filter-trigger{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 13px;border:1px solid var(--border-color);border-radius:9px;background:var(--bg-card);color:var(--text-primary);font-size:13px;font-weight:750;cursor:pointer}.tm-filter-row{justify-content:space-between}.tm-filter-row>span{margin-left:auto}}


        .tm-active-filters{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-2px 0 18px;padding:0}
        .tm-active-filters-label{color:var(--text-muted);font-size:12px;font-weight:750;margin-right:2px}
        .tm-filter-chip{display:inline-flex;align-items:center;gap:7px;min-height:32px;padding:6px 10px;border:1px solid var(--border-color);border-radius:999px;background:var(--bg-secondary);color:var(--text-primary);font-size:12px;font-weight:650;cursor:pointer;max-width:100%}
        .tm-filter-chip span{font-size:16px;line-height:12px;color:var(--text-muted)}
        .tm-filter-chip:hover{border-color:var(--cta-color)}
        .tm-filter-chip-clear{border-color:transparent;background:transparent;color:var(--cta-color);font-weight:800}
        @media(max-width:620px){.tm-active-filters{gap:7px;margin:0 0 16px}.tm-active-filters-label{width:100%;margin-bottom:1px}.tm-filter-chip{min-height:34px;padding:7px 10px}}
      `}
      </style>
      <div className="tm-container">
        <section className="tm-market-hero tm-v2-hero" aria-label="TechMart marketplace introduction">
          <div className="tm-v2-hero-copy">
            <span className="tm-market-kicker">✦ NIGERIA'S TECH MARKETPLACE</span>
            <h1>Find your next device. Buy with confidence.</h1>
            <p>Shop phones, laptops, and electronics from sellers across Nigeria. Check devices, discover trusted stores and use TechMart Pay for a more protected buying experience.</p>
            <nav className="tm-market-links" aria-label="Explore TechMart">
              <a className="tm-market-link primary" href="#tm-marketplace-products">Explore Marketplace <span aria-hidden="true">→</span></a>
              <Link className="tm-market-link" to="/phone-checker">Check a device</Link>
              <Link className="tm-market-link" to="/pay">Explore TechMart Pay</Link>
            </nav>
          </div>
          <div className="tm-v2-hero-side" aria-label="Shop with confidence">
            <div className="tm-v2-hero-mark" aria-hidden="true">T</div>
            <div className="tm-v2-hero-note">
              <span className="tm-v2-note-label">SHOP SMARTER</span>
              <strong>Your next device starts here.</strong>
              <span>Explore devices. Check before you buy. Stay in control.</span>
            </div>
            <div className="tm-v2-hero-tags">
              <span>Phones</span><span>Laptops</span><span>Electronics</span>
            </div>
          </div>
        </section>

        <section className="tm-v2-trust" aria-label="How buyer protection works">
          <div className="tm-v2-trust-heading">
            <span className="tm-v2-eyebrow">BUY WITH MORE CONFIDENCE</span>
            <h2>Follow your money through an order.</h2>
            <p>See how payment protection works for an eligible order covered by TechMart's escrow process.</p>
            <Link className="tm-v2-trust-link" to="/pay">Discover TechMart Pay <span aria-hidden="true">→</span></Link>
          </div>

          <div className="tm-v2-journey">
            <div className="tm-v2-journey-stage">
              <div>
                <span className="tm-v2-journey-label">YOUR ORDER JOURNEY</span>
                <h3>{buyerJourneySteps[buyerJourneyStep].heading}</h3>
                <p aria-live="polite">{buyerJourneySteps[buyerJourneyStep].description}</p>
              </div>

              <div className="tm-v2-money-rail" role="img" aria-label={`Illustration: money position is ${buyerJourneySteps[buyerJourneyStep].positionLabel}`}>
                <div className="tm-v2-money-line">
                  <span className={`tm-v2-money-progress position-${buyerJourneySteps[buyerJourneyStep].position}`} />
                </div>
                {[
                  { icon: "👤", label: "You", id: "buyer" },
                  { icon: "🔒", label: "TechMart Pay", id: "held" },
                  { icon: "🏪", label: "Seller", id: "seller" },
                ].map((node) => (
                  <div className={`tm-v2-money-node${node.id === buyerJourneySteps[buyerJourneyStep].position ? " active" : ""}`} key={node.id}>
                    <span>{node.icon}</span>
                    <small>{node.label}</small>
                  </div>
                ))}
              </div>

              <div className="tm-v2-journey-controls">
                <span>Step {buyerJourneyStep + 1} of {buyerJourneySteps.length}</span>
                <button
                  type="button"
                  onClick={() => setBuyerJourneyStep((current) => (current + 1) % buyerJourneySteps.length)}
                >
                  {buyerJourneyStep === buyerJourneySteps.length - 1 ? "Start again" : "Next step"}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            <ol className="tm-v2-journey-steps">
              {buyerJourneySteps.map((step, index) => (
                <li key={step.title} className={index === buyerJourneyStep ? "active" : index < buyerJourneyStep ? "past" : ""}>
                  <button
                    type="button"
                    aria-current={index === buyerJourneyStep ? "step" : undefined}
                    onClick={() => setBuyerJourneyStep(index)}
                  >
                    <span className="tm-v2-step-number">{index < buyerJourneyStep ? "✓" : `0${index + 1}`}</span>
                    <span className="tm-v2-journey-step-copy">
                      <strong>{step.title}</strong>
                      <small>{step.summary}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <p className="tm-v2-dispute-note">
            <span aria-hidden="true">🛡️</span>
            If something is wrong, report the issue and raise a dispute. Funds in escrow remain held while an active dispute is reviewed.
          </p>
        </section>

        <section className="tm-v2-categories" aria-label="Browse product categories">
          <div className="tm-v2-categories-heading">
            <div>
              <span className="tm-v2-eyebrow">FIND WHAT YOU NEED</span>
              <h2 className="tm-title">Browse by category</h2>
            </div>
            <span className="tm-v2-categories-total">{categoryCards.length} categories</span>
          </div>
          <div className="tm-v2-category-grid">
            {categoryCards.map(cat => (
              <button
                type="button"
                key={cat.label}
                className={`tm-v2-category-card${category === cat.value ? " active" : ""}`}
                onClick={() => { setCategory(cat.value); setPage(1); }}
              >
                <span className="tm-v2-category-icon" aria-hidden="true">{cat.icon}</span>
                <span className="tm-v2-category-name">{cat.label}</span>
                <span className="tm-v2-category-count">{cat.count} listings</span>
              </button>
            ))}
          </div>
        </section>

        <FlashSaleBanner />

        {phoneCarousel.length > 0 && (
          <section style={{ margin: "28px 0" }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "14px"
            }}>
              <div>
                <span style={{
                  color: "var(--text-muted)",
                  fontSize: "11px",
                  fontWeight: "800",
                  letterSpacing: "1px"
                }}>EXPLORE PHONES</span>
                <h2 className="tm-title" style={{ marginTop: "5px" }}>
                  📱 Phones under ₦300,000
                </h2>
                <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>
                  Affordable phones from real TechMart sellers
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setInputValue("");
                    setCategory("Phones");
                    setMaxPrice("300000");
                    setMinPrice("");
                    setConditions([]);
                    setStorages([]);
                    setVerifiedOnly(false);
                    setSortBy("price_asc");
                  }}
                  style={{ padding: "9px 13px", borderRadius: "9px", border: "1px solid var(--border-color)", background: "var(--bg-card)", color: "var(--text-primary)", cursor: "pointer", fontSize: "12px", fontWeight: "750", whiteSpace: "nowrap" }}
                >See all</button>
                <button
                  type="button"
                  aria-label="Scroll phones left"
                  onClick={() => document.getElementById("tm-phone-carousel")?.scrollBy({ left: -440, behavior: "smooth" })}
                  style={{ width: "38px", height: "38px", borderRadius: "50%", border: "1px solid var(--border-color)", background: "var(--bg-card)", color: "var(--text-primary)", cursor: "pointer", fontSize: "20px" }}
                >‹</button>
                <button
                  type="button"
                  aria-label="Scroll phones right"
                  onClick={() => document.getElementById("tm-phone-carousel")?.scrollBy({ left: 440, behavior: "smooth" })}
                  style={{ width: "38px", height: "38px", borderRadius: "50%", border: "1px solid var(--border-color)", background: "var(--bg-card)", color: "var(--text-primary)", cursor: "pointer", fontSize: "20px" }}
                >›</button>
              </div>
            </div>
            <div
              id="tm-phone-carousel"
              role="region"
              aria-label="Phones available on TechMart"
              tabIndex={0}
              style={{
                display: "grid",
                gridAutoFlow: "column",
                gridAutoColumns: "minmax(190px, 220px)",
                gap: "14px",
                overflowX: "auto",
                overscrollBehaviorX: "contain",
                scrollSnapType: "x mandatory",
                padding: "4px 2px 14px",
                scrollbarWidth: "thin"
              }}
            >
              {phoneCarousel.map(product => (
                <div key={product._id} style={{ minWidth: 0, scrollSnapAlign: "start" }}>
                  <ProductCard p={product} />
                </div>
              ))}
            </div>
          </section>
        )}

        {listedThisWeek.length > 0 && (
          <section style={{ margin: "24px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div>
                <span style={{ color: "var(--text-muted)", fontSize: "11px", fontWeight: "800", letterSpacing: "1px" }}>FRESH ON TECHMART</span>
                <h2 className="tm-title" style={{ marginTop: "5px" }}>✨ Listed in the last 3 months</h2>
              </div>
              <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>Recently added products</span>
            </div>
            <div className="tm-grid">
              {listedThisWeek.map(product => (
                <ProductCard key={product._id} p={product} />
              ))}
            </div>
          </section>
        )}

        {featuredStores.length > 0 && (
          <section aria-label="Featured stores" style={{ margin: "28px 0" }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "14px"
            }}>
              <div>
                <span style={{
                  color: "var(--text-muted)",
                  fontSize: "11px",
                  fontWeight: "800",
                  letterSpacing: "1px"
                }}>MEET OUR SELLERS</span>
                <h2 className="tm-title" style={{ marginTop: "5px" }}>
                  🏪 Featured Stores
                </h2>
                <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>
                  Discover approved stores and explore their available listings.
                </span>
              </div>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
              gap: "14px"
            }}>
              {featuredStores.map(store => (
                <Link
                  key={store._id}
                  to={`/store/${store._id}`}
                  aria-label={`Visit ${store.storeName}`}
                  style={{
                    minWidth: 0,
                    overflow: "hidden",
                    textDecoration: "none",
                    color: "var(--text-primary)",
                    background: "var(--bg-card)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "16px",
                    boxShadow: "0 4px 16px var(--shadow)"
                  }}
                >
                  <div style={{
                    height: "105px",
                    backgroundColor: store.storeColor || "var(--bg-secondary)",
                    backgroundImage: store.storeBanner
                      ? `url("${store.storeBanner}")`
                      : "none",
                    backgroundSize: "cover",
                    backgroundPosition: "center"
                  }} />
                  <div style={{ padding: "0 14px 16px" }}>
                    <div style={{
                      width: "58px",
                      height: "58px",
                      marginTop: "-29px",
                      position: "relative",
                      display: "grid",
                      placeItems: "center",
                      overflow: "hidden",
                      borderRadius: "14px",
                      border: "3px solid var(--bg-card)",
                      background: "var(--bg-secondary)",
                      color: "var(--text-primary)",
                      fontSize: "22px",
                      fontWeight: "800"
                    }}>
                      {store.storeLogo
                        ? <img src={store.storeLogo} alt="" loading="lazy"
                            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : String(store.storeName || "S").charAt(0).toUpperCase()}
                    </div>

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px",
                      marginTop: "10px"
                    }}>
                      <strong style={{ fontSize: "15px" }}>{store.storeName}</strong>
                      {store.verified && (
                        <Badge tone="good">Verified</Badge>
                      )}
                    </div>

                    <p style={{
                      color: "var(--text-secondary)",
                      fontSize: "12px",
                      lineHeight: 1.5,
                      margin: "7px 0 12px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      minHeight: "36px"
                    }}>
                      {store.storeDescription || "Explore this seller's available products on TechMart."}
                    </p>

                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px 12px",
                      color: "var(--text-secondary)",
                      fontSize: "11px",
                      marginBottom: "12px"
                    }}>
                      {store.storeLocation && <span>📍 {store.storeLocation}</span>}
                      {store.rating != null && (
                        <span>★ {Number(store.rating).toFixed(1)} ({store.reviewCount} {store.reviewCount === 1 ? "review" : "reviews"})</span>
                      )}
                      <span>{store.completedSales || 0} completed sales</span>
                    </div>

                    <span style={{
                      color: "var(--text-muted)",
                      fontSize: "12px",
                      fontWeight: "600"
                    }}>
                      {store.productCount} available {store.productCount === 1 ? "product" : "products"} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* SELLER CALL TO ACTION */}
        <section
          aria-label="Sell on TechMart"
          style={{
            margin: "32px 0",
            padding: "clamp(22px, 4vw, 36px)",
            borderRadius: "20px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            boxShadow: "0 8px 28px var(--shadow)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
            gap: "28px",
            alignItems: "center"
          }}
        >
          <div>
            <span style={{
              color: "var(--cta-color)",
              fontSize: "11px",
              fontWeight: "800",
              letterSpacing: "1.2px"
            }}>
              GROW WITH TECHMART
            </span>

            <h2 style={{
              color: "var(--text-primary)",
              fontSize: "clamp(24px, 3.5vw, 36px)",
              fontWeight: "850",
              lineHeight: 1.15,
              letterSpacing: "-.02em",
              margin: "12px 0"
            }}>
              Have devices to sell? Bring your store to TechMart.
            </h2>

            <p style={{
              color: "var(--text-secondary)",
              fontSize: "14px",
              lineHeight: 1.8,
              maxWidth: "480px",
              margin: "0 0 20px"
            }}>
              Reach buyers across Nigeria. Apply to become a seller,
              showcase your phones and electronics, and manage your
              store and orders with TechMart.
            </p>

            <Link
              to="/seller/apply"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "13px 20px",
                borderRadius: "10px",
                background: "var(--cta-color)",
                color: "var(--cta-text)",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: "800"
              }}
            >
              Apply to become a seller <span aria-hidden="true">→</span>
            </Link>

            <p style={{
              color: "var(--text-muted)",
              fontSize: "12px",
              margin: "14px 0 0"
            }}>
              Already approved?{" "}
              <Link
                to="/seller/login"
                style={{ color: "var(--cta-color)", fontWeight: "700" }}
              >
                Seller login
              </Link>
            </p>
          </div>

          <div style={{
            display: "grid",
            gap: "12px",
            padding: "clamp(16px, 3vw, 24px)",
            borderRadius: "16px",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)"
          }}>
            {[
              ["01", "Submit your application", "Tell us about yourself and your store."],
              ["02", "Get your store approved", "TechMart reviews your seller application."],
              ["03", "Start managing your store", "Add products and manage your orders."]
            ].map(([number, heading, description]) => (
              <div key={number} style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "14px",
                padding: "12px 0"
              }}>
                <span style={{
                  flex: "0 0 38px",
                  width: "38px",
                  height: "38px",
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "10px",
                  background: "var(--cta-color)",
                  color: "var(--cta-text)",
                  fontSize: "13px",
                  fontWeight: "900"
                }}>
                  {number}
                </span>
                <div>
                  <strong style={{
                    display: "block",
                    color: "var(--text-primary)",
                    fontSize: "14px",
                    marginBottom: "4px"
                  }}>
                    {heading}
                  </strong>
                  <span style={{
                    color: "var(--text-secondary)",
                    fontSize: "12px",
                    lineHeight: 1.6
                  }}>
                    {description}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PHONE VERIFICATION PROMO */}
        <section style={{
          margin: "24px 0",
          padding: "24px",
          borderRadius: "18px",
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          boxShadow: "0 8px 28px var(--shadow)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px",
          flexWrap: "wrap"
        }}>
          <div style={{ flex: "1 1 260px" }}>
            <span style={{
              color: "var(--cta-color)",
              fontSize: "11px",
              fontWeight: "800",
              letterSpacing: "1px"
            }}>
              BUY WITH CONFIDENCE
            </span>

            <h2 style={{
              color: "var(--text-primary)",
              fontSize: "clamp(19px, 3vw, 25px)",
              fontWeight: "900",
              margin: "8px 0"
            }}>
              🔍 Check before you buy.
            </h2>

            <p style={{
              color: "var(--text-secondary)",
              fontSize: "13px",
              lineHeight: 1.7,
              margin: "0 0 14px"
            }}>
              Don't take chances with your next phone. Use IMEI lookup
              or photo analysis to help check a device before purchasing.
            </p>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["IMEI Lookup", "📷 Photo Analysis", "🛡️ Device Verification"].map(item => (
                <span key={item} style={{
                  padding: "6px 10px",
                  borderRadius: "999px",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-secondary)",
                  fontSize: "11px",
                  fontWeight: "700"
                }}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <Link to="/phone-checker" style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "13px 22px",
            borderRadius: "12px",
            background: "var(--cta-color)",
            color: "var(--cta-text)",
            textDecoration: "none",
            fontWeight: "800",
            fontSize: "13px",
            whiteSpace: "nowrap"
          }}>
            Check a Device →
          </Link>
        </section>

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
        <div className="tm-filter-row" style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "16px", flexWrap: "wrap" }}>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="tm-select tm-desktop-filter-control">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <details className="tm-multi-filter tm-desktop-filter-control">
            <summary>Condition{conditions.length ? ` (${conditions.length})` : ""}</summary>
            <div className="tm-multi-filter-options">
              {availableConditions.length ? availableConditions.map(value => (
                <label key={value}>
                  <input type="checkbox" checked={conditions.includes(value)} onChange={e => toggleCondition(value, e.target.checked)} />
                  <span>{value}</span>
                </label>
              )) : <span className="tm-filter-empty">No conditions listed</span>}
            </div>
          </details>
          <details className="tm-multi-filter tm-desktop-filter-control">
            <summary>Storage{storages.length ? ` (${storages.length})` : ""}</summary>
            <div className="tm-multi-filter-options">
              {availableStorage.length ? availableStorage.map(value => (
                <label key={value}>
                  <input type="checkbox" checked={storages.includes(value)} onChange={e => toggleStorage(value, e.target.checked)} />
                  <span>{value}</span>
                </label>
              )) : <span className="tm-filter-empty">No storage listed</span>}
            </div>
          </details>
          <select
            value={verifiedOnly ? "verified" : ""}
            onChange={e => setVerifiedOnly(e.target.value === "verified")}
            className="tm-select tm-desktop-filter-control"
            aria-label="Filter by seller verification"
          >
            <option value="">All Sellers</option>
            <option value="verified">Verified Sellers</option>
          </select>
          <button className="tm-desktop-filter-control" onClick={() => setShowFilters(!showFilters)} style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid var(--border-color)", background: showFilters ? "var(--cta-color)" : "var(--bg-card)", color: showFilters ? "#fff" : "var(--text-primary)", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}>
            {showFilters ? "Hide Filters" : "Price Filter"}
          </button>
          {isFiltering && (
            <button onClick={() => { setSearch(""); setInputValue(""); setCategory("All"); setSortBy("newest"); setMinPrice(""); setMaxPrice(""); setConditions([]); setStorages([]); setVerifiedOnly(false); }} className="tm-desktop-filter-control" style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #dc2626", background: "transparent", color: "#dc2626", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}>
              Clear All
            </button>
          )}
          <button
            type="button"
            className="tm-mobile-filter-trigger"
            onClick={() => setMobileFiltersOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={mobileFiltersOpen}
          >
            ☷ Filters{isFiltering ? " • Active" : ""}
          </button>
          <span style={{ color: "var(--text-muted)", fontSize: "13px", marginLeft: "auto" }}>{filtered.length} product{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* PRICE FILTER */}
        {showFilters && (
          <div className="tm-desktop-price-panel" style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
            <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Price Range (₦)</p>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <input type="number" placeholder="Min price" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="tm-price-input" />
              <span style={{ color: "var(--text-muted)" }}>—</span>
              <input type="number" placeholder="Max price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="tm-price-input" />
            </div>
          </div>
        )}

        {mobileFiltersOpen && (
          <div
            className="tm-mobile-filter-overlay"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <section
              className="tm-mobile-filter-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tm-mobile-filter-title"
              onClick={event => event.stopPropagation()}
            >
              <header className="tm-mobile-filter-header">
                <div>
                  <h2 id="tm-mobile-filter-title">Filters and sorting</h2>
                  <p>{filtered.length} matching product{filtered.length !== 1 ? "s" : ""}</p>
                </div>
                <button
                  type="button"
                  className="tm-mobile-filter-close"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >×</button>
              </header>

              <div className="tm-mobile-filter-fields">
                <label>
                  <span>Sort by</span>
                  <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="tm-select">
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>

                <div className="tm-mobile-multi-filter">
                  <span>Condition</span>
                  <div className="tm-mobile-multi-options">
                    {availableConditions.length ? availableConditions.map(value => (
                      <label key={value}>
                        <input type="checkbox" checked={conditions.includes(value)} onChange={e => toggleCondition(value, e.target.checked)} />
                        <span>{value}</span>
                      </label>
                    )) : <span className="tm-filter-empty">No conditions listed</span>}
                  </div>
                </div>

                <div className="tm-mobile-multi-filter">
                  <span>Storage</span>
                  <div className="tm-mobile-multi-options">
                    {availableStorage.length ? availableStorage.map(value => (
                      <label key={value}>
                        <input type="checkbox" checked={storages.includes(value)} onChange={e => toggleStorage(value, e.target.checked)} />
                        <span>{value}</span>
                      </label>
                    )) : <span className="tm-filter-empty">No storage listed</span>}
                  </div>
                </div>

                <label>
                  <span>Seller verification</span>
                  <select
                    value={verifiedOnly ? "verified" : ""}
                    onChange={e => setVerifiedOnly(e.target.value === "verified")}
                    className="tm-select"
                  >
                    <option value="">All Sellers</option>
                    <option value="verified">Verified Sellers</option>
                  </select>
                </label>

                <div className="tm-mobile-price-fields">
                  <strong>Price range (₦)</strong>
                  <div>
                    <input type="number" min="0" inputMode="numeric" placeholder="Minimum price" aria-label="Minimum price" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="tm-price-input" />
                    <input type="number" min="0" inputMode="numeric" placeholder="Maximum price" aria-label="Maximum price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="tm-price-input" />
                  </div>
                </div>
              </div>

              <footer className="tm-mobile-filter-footer">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setInputValue("");
                    setCategory("All");
                    setSortBy("newest");
                    setMinPrice("");
                    setMaxPrice("");
                    setConditions([]);
                    setStorages([]);
                    setVerifiedOnly(false);
                    setShowFilters(false);
                  }}
                >Clear all</button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                >Show {filtered.length} product{filtered.length !== 1 ? "s" : ""}</button>
              </footer>
            </section>
          </div>
        )}

        {(search || category !== "All" || minPrice || maxPrice || conditions.length > 0 || storages.length > 0 || verifiedOnly || sortBy !== "newest") && (
          <div className="tm-active-filters" aria-label="Active filters">
            <span className="tm-active-filters-label">Active filters</span>

            {search && (
              <button type="button" className="tm-filter-chip" onClick={() => { setSearch(""); setInputValue(""); }}>
                Search: {search} <span aria-hidden="true">×</span>
              </button>
            )}

            {category !== "All" && (
              <button type="button" className="tm-filter-chip" onClick={() => setCategory("All")}>
                {category} <span aria-hidden="true">×</span>
              </button>
            )}

            {minPrice && (
              <button type="button" className="tm-filter-chip" onClick={() => setMinPrice("")}>
                Min: ₦{Number(minPrice).toLocaleString("en-NG")} <span aria-hidden="true">×</span>
              </button>
            )}

            {maxPrice && (
              <button type="button" className="tm-filter-chip" onClick={() => setMaxPrice("")}>
                Max: ₦{Number(maxPrice).toLocaleString("en-NG")} <span aria-hidden="true">×</span>
              </button>
            )}

            {conditions.map(value => (
              <button key={`condition-${value}`} type="button" className="tm-filter-chip" onClick={() => toggleCondition(value, false)}>
                {value} <span aria-hidden="true">×</span>
              </button>
            ))}

            {storages.map(value => (
              <button key={`storage-${value}`} type="button" className="tm-filter-chip" onClick={() => toggleStorage(value, false)}>
                {value} <span aria-hidden="true">×</span>
              </button>
            ))}

            {verifiedOnly && (
              <button type="button" className="tm-filter-chip" onClick={() => setVerifiedOnly(false)}>
                Verified sellers <span aria-hidden="true">×</span>
              </button>
            )}

            {sortBy !== "newest" && (
              <button type="button" className="tm-filter-chip" onClick={() => setSortBy("newest")}>
                Sort: {SORT_OPTIONS.find(option => option.value === sortBy)?.label || sortBy} <span aria-hidden="true">×</span>
              </button>
            )}

            <button
              type="button"
              className="tm-filter-chip tm-filter-chip-clear"
              onClick={() => {
                setSearch("");
                setInputValue("");
                setCategory("All");
                setSortBy("newest");
                setMinPrice("");
                setMaxPrice("");
                setConditions([]);
                setStorages([]);
                setVerifiedOnly(false);
              }}
            >Clear all</button>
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
                <button onClick={() => { setSearch(""); setInputValue(""); setCategory("All"); setSortBy("newest"); setMinPrice(""); setMaxPrice(""); setConditions([]); setStorages([]); setVerifiedOnly(false); }} style={{ marginTop: "12px", padding: "10px 24px", background: "var(--cta-color)", color: "var(--cta-text)", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>Clear Filters</button>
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
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
                  <h2 className="tm-title" style={{ margin: 0 }}>👀 Recently Viewed</h2>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem("recent");
                      setRecent([]);
                    }}
                    style={{
                      background: "transparent",
                      color: "var(--text-muted)",
                      border: "1px solid var(--border-color)",
                      borderRadius: "8px",
                      padding: "8px 12px",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    Clear history
                  </button>
                </div>
                <div className="tm-grid">{recent.map(p=><ProductCard key={p._id} p={p}/>)}</div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
