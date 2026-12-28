import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const linkStyle = {
    color: "var(--text-secondary)",
    textDecoration: "none",
    fontSize: "13px",
  };

  return (
    <footer
      style={{
        background: "var(--bg-secondary)",
        borderTop: "1px solid var(--border-color)",
        padding: "28px 24px 80px",
        marginTop: "auto",
        textAlign: "center",
      }}
    >
      <p
        style={{
          color: "var(--cta-color)",
          fontWeight: "900",
          fontSize: "22px",
          margin: "0 0 16px",
        }}
      >
        TechMart
      </p>

      <nav
        aria-label="Customer information"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px 24px",
          marginBottom: "20px",
        }}
      >
        <Link to="/buyer-protection" style={linkStyle}>Buyer Protection</Link>
        <Link to="/policy" style={linkStyle}>Policies & Refunds</Link>
      </nav>

      <p
        style={{
          color: "var(--text-muted)",
          fontSize: "12px",
          margin: 0,
        }}
      >
        © {currentYear} TechMart. All rights reserved.
      </p>
    </footer>
  );
}
