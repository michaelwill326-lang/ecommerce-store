import Icon from "./Icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { CartContext } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import ThemeSwitcher from "./ThemeSwitcher";

const styles = {
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 32px",
    background: "var(--nav-bg)",
    borderBottom: "1px solid var(--nav-border)",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    width: "100%",
    boxSizing: "border-box",
  },
  logoWrap: {
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoImg: {
    height: "36px",
    width: "auto",
    objectFit: "contain",
  },
  logoText: {
    color: "var(--text-primary)",
    fontFamily: "'Sora', 'Inter', system-ui, sans-serif",
    fontWeight: "700",
    fontSize: "20px",
    letterSpacing: "-1px",
  },
  desktopLinks: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
  },
  userWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "var(--brand-yellow)",
    color: "var(--brand-ink)",
    fontSize: "14px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  userName: {
    color: "var(--text-primary)",
    fontSize: "14px",
    fontWeight: "600",
  },
  logoutBtn: {
    background: "transparent",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "6px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
  },
  signupBtn: {
    padding: "8px 18px",
    background: "var(--brand-yellow)",
    color: "var(--brand-ink)",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "700",
  },
  cartWrap: {
    position: "relative",
    padding: "8px 14px",
    borderRadius: "10px",
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s",
  },
  cartBadge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    background: "var(--brand-yellow)",
    color: "var(--brand-ink)",
    borderRadius: "50%",
    fontSize: "10px",
    fontWeight: "700",
    width: "18px",
    height: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  hamburger: {
    background: "transparent",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    fontSize: "18px",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  mobileMenu: {
    position: "fixed",
    top: "65px",
    left: 0,
    right: 0,
    background: "var(--nav-bg)",
    borderBottom: "1px solid var(--nav-border)",
    padding: "20px 24px",
    maxHeight: "calc(100dvh - 65px)",
    overflowY: "auto",
    overscrollBehavior: "contain",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    zIndex: 999,
    boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
  },
  mobileUser: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 0",
    borderBottom: "1px solid var(--nav-border)",
    marginBottom: "8px",
  },
  mobileUserName: {
    color: "var(--text-primary)",
    fontWeight: "700",
    fontSize: "15px",
    margin: 0,
  },
  mobileUserEmail: {
    color: "var(--text-muted)",
    fontSize: "13px",
    margin: 0,
  },
  mobileLink: {
    color: "var(--text-secondary)",
    textDecoration: "none",
    fontSize: "15px",
    fontWeight: "500",
    padding: "12px 0",
    borderBottom: "1px solid var(--nav-border)",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  mobileBadge: {
    background: "var(--brand-yellow)",
    color: "var(--brand-ink)",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
    padding: "2px 8px",
  },
  mobileLogoutBtn: {
    background: "transparent",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "12px 0",
    borderRadius: "0",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "500",
    textAlign: "left",
    marginTop: "8px",
  },
};

export default function Navbar() {
  const { cart } = useContext(CartContext);
  const [sellerMode, setSellerMode] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("techmart_mode") !== "buyer";
    return true;
  });
  const toggleMode = () => {
    const newMode = !sellerMode;
    setSellerMode(newMode);
    localStorage.setItem("techmart_mode", newMode ? "seller" : "buyer");
    if (newMode) window.location.href = "/seller/dashboard";
    else window.location.href = "/";
  };
  const { wishlist } = useWishlist();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" ? window.innerWidth <= 992 : false);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const isLoggedIn = !!sessionStorage.getItem("token");

  const wishlistCount = isLoggedIn ? wishlist.length : 0;

  const cartCount = isLoggedIn
    ? cart.reduce((total, item) => total + (item.quantity || 1), 0)
    : 0;

  useEffect(() => {
    const handleAuthChange = () => {
      try { setUser(JSON.parse(sessionStorage.getItem("user"))); } catch { setUser(null); }
    };
    window.addEventListener("techmart-auth-change", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);
    return () => {
      window.removeEventListener("techmart-auth-change", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  // Automatically track viewport adjustments so elements adapt seamlessly
  useEffect(() => {
    const handleResize = () => {
      const mobileView = window.innerWidth <= 992;
      setIsMobile(mobileView);
      if (!mobileView) setMenuOpen(false); // Autoclose dropdown if screen widens
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    const t = sessionStorage.getItem("token");
    if (t) fetch(`${import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com"}/api/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${t}` } }).catch(() => {});
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    localStorage.removeItem("deviceToken");
    localStorage.removeItem("techmart_last_activity");
    window.dispatchEvent(new Event("techmart-auth-change"));
    navigate("/login");
    setMenuOpen(false);
  };

  const linkStyle = (path) => ({
    color: location.pathname === path ? "var(--brand-accent-text)" : "var(--text-secondary)",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500",
    transition: "color 0.2s",
  });

  return (
    <>
      {/* Universal safety wrapper prevents header elements from bleeding off canvas */}
      <style>{`
        body { overflow-x: hidden !important; width: 100% !important; margin: 0; padding: 0; }
        #root { width: 100% !important; overflow-x: hidden !important; }
      `}</style>

      <nav style={{
        ...styles.nav,
        padding: isMobile ? "14px 16px" : "14px 32px" // Leaner padding layout for mobile devices
      }}>

        {/* LOGO */}
        <Link to="/" style={styles.logoWrap} onClick={() => setMenuOpen(false)}>
          <img
            src="/techmart.png"
            alt="TechMart"
            onError={(e) => { e.target.style.display = "none"; }}
            style={styles.logoImg}
          />
          <span style={styles.logoText}>TechMart</span>
        </Link>

        {/* DESKTOP LINKS (Conditionally completely removed from the DOM on mobile viewports) */}
        {!isMobile && (
          <div style={styles.desktopLinks}>
            <Link to="/" style={linkStyle("/")}>Home</Link>
            <Link to="/shop" style={linkStyle("/shop")}>Marketplace</Link>
            <Link to="/tracking" style={linkStyle("/tracking")}>Orders</Link>
            <Link to="/phone-checker" style={linkStyle("/phone-checker")}><Icon name="phone" size={16} /> Phone Check</Link>
            <Link to="/buyer-protection" style={linkStyle("/buyer-protection")}>Buyer Protection</Link>
            <Link to="/pay" style={{ ...linkStyle("/pay"), color: "/pay" === location.pathname ? "var(--brand-accent-text)" : "var(--text-secondary)", fontWeight: "700" }}>Pay</Link>

            {user?.role === "admin" && (
              <Link to="/admin" style={linkStyle("/admin")}>Admin</Link>
            )}
            {user?.role === "seller" && (
              <button onClick={toggleMode} style={{ padding: "8px 14px", background: "var(--brand-yellow)", color: "var(--brand-ink)", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>
                {sellerMode ? <><Icon name="bag" size={16} /> Shop as Buyer</> : <><Icon name="store" size={16} /> Manage Store</>}
              </button>
            )}

            <Link to="/wishlist" style={{ ...linkStyle("/wishlist"), position: "relative" }}>
              <div style={{
                ...styles.cartWrap,
                background: location.pathname === "/wishlist" ? "#1a1a1a" : "transparent",
                border: location.pathname === "/wishlist" ? "1px solid var(--brand-yellow)" : "1px solid #333",
              }}>
                <Icon name="heart" size={18} />
                {wishlistCount > 0 && (
                  <span style={styles.cartBadge}>{wishlistCount}</span>
                )}
              </div>
            </Link>

            {user ? (
              <div style={styles.userWrap}>
                <Link to="/account" style={{ textDecoration: "none" }}>
                  <div style={styles.avatar}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                </Link>
                <Link to="/account" style={{ textDecoration: "none" }}>
                  <span style={{ ...styles.userName, color: "var(--brand-accent-text)" }}>Hi, {user.name?.split(" ")[0]}</span>
                </Link>
                <button onClick={handleLogout} style={styles.logoutBtn}>
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" style={linkStyle("/login")}>Login</Link>
                <Link to="/signup">
                  <button style={styles.signupBtn}>Sign Up</button>
                </Link>
              </>
            )}

            <ThemeSwitcher />

            {/* CART */}
            <Link to="/cart" style={{ ...linkStyle("/cart"), position: "relative" }}>
              <div style={{
                ...styles.cartWrap,
                background: location.pathname === "/cart" ? "#1a1a1a" : "transparent",
                border: location.pathname === "/cart" ? "1px solid var(--brand-yellow)" : "1px solid #333",
              }}>
                <Icon name="cart" size={18} />
                {cartCount > 0 && (
                  <span style={styles.cartBadge}>{cartCount}</span>
                )}
              </div>
            </Link>
          </div>
        )}

        {/* MOBILE HAMBURGER BUTTON */}
        {isMobile && (
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              ...styles.hamburger,
              display: "block" // Toggles view visible instantly on mobile
            }}
          >
            {menuOpen ? <Icon name="close" size={22} /> : <Icon name="menu" size={22} />}
          </button>
        )}

      </nav>

      {/* MOBILE EXPANDED MENU DRAWER */}
      {isMobile && menuOpen && (
        <div style={styles.mobileMenu}>

          {user && (
            <div style={styles.mobileUser}>
              <div style={styles.avatar}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={styles.mobileUserName}>{user.name}</p>
                <p style={styles.mobileUserEmail}>{user.email}</p>
              </div>
            </div>
          )}

          <Link to="/" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="home" size={18} /> Home
          </Link>
          <Link to="/shop" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="store" size={18} /> Marketplace
          </Link>

          <Link to="/ai-search" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="search" size={18} /> AI Search
          </Link>

          <Link to="/tracking" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="package" size={18} /> My Orders
          </Link>

          <Link to="/phone-checker" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="phone" size={18} /> Phone Checker
          </Link>
          <Link to="/buyer-protection" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="shield" size={18} /> Buyer Protection
          </Link>

          <Link to="/policy" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="file-text" size={18} /> Policies & Refunds
          </Link>

          <Link to="/wishlist" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="heart" size={18} /> Wishlist {wishlistCount > 0 && (
              <span style={styles.mobileBadge}>{wishlistCount}</span>
            )}
          </Link>

          <Link to="/cart" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
            <Icon name="cart" size={18} /> Cart {cartCount > 0 && (
              <span style={styles.mobileBadge}>{cartCount}</span>
            )}
          </Link>
          <Link to="/pay" style={{...styles.mobileLink, color: "var(--brand-accent-text)", fontWeight: "700"}} onClick={() => setMenuOpen(false)}>
            <Icon name="card" size={18} /> TechMart Pay
          </Link>

          <div style={{ margin: "12px 0" }}>
            <ThemeSwitcher />
          </div>

          {user?.role === "admin" && (
            <Link to="/admin" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>
              <Icon name="shield" size={18} /> Admin Dashboard
            </Link>
          )}
          {user?.role === "seller" && (
            <button onClick={() => { toggleMode(); setMenuOpen(false); }} style={{ width: "100%", padding: "12px 16px", background: "var(--brand-yellow)", color: "var(--brand-ink)", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "14px", marginBottom: "8px", textAlign: "left" }}>
              {sellerMode ? <><Icon name="bag" size={16} /> Shop as Buyer</> : <><Icon name="store" size={16} /> Manage Store</>}
            </button>
          )}

          {user ? (
            <button onClick={handleLogout} style={styles.mobileLogoutBtn}>
              <Icon name="logOut" size={18} /> Logout
            </button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
              <Link to="/login" style={{ textDecoration: "none" }} onClick={() => setMenuOpen(false)}>
                <button style={{ ...styles.logoutBtn, width: "100%", padding: "12px" }}><Icon name="logIn" size={18} /> Login</button>
              </Link>
              <Link to="/signup" style={{ textDecoration: "none" }} onClick={() => setMenuOpen(false)}>
                <button style={{ ...styles.signupBtn, width: "100%", padding: "12px" }}><Icon name="userPlus" size={18} /> Sign Up</button>
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
