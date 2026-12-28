export default function Footer() {
  const currentYear = new Date().getFullYear();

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
          margin: "0 0 8px",
        }}
      >
        TechMart
      </p>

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
