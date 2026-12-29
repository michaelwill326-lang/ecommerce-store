export default function EmptyState({
  icon,
  title,
  subtitle,
  description,
  action,
  onAction,
  children,
}) {
  const isIconComponent = icon != null && typeof icon !== "string";

  return (
    <div
      className="tm-empty"
      style={{
        textAlign: "center",
        padding: "48px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }}
    >
      {icon && isIconComponent ? (
        (() => {
          const Icon = icon;
          return <Icon size={30} strokeWidth={1.75} />;
        })()
      ) : (
        <div style={{ fontSize: "48px", lineHeight: 1 }}>
          {icon ?? "📭"}
        </div>
      )}

      <p style={{
        color: "var(--text-primary)",
        fontWeight: "700",
        fontSize: "16px",
        margin: 0,
      }}>
        {title || "Nothing here yet"}
      </p>

      {(children ?? subtitle ?? description) && (
        <p style={{
          color: "var(--text-muted)",
          fontSize: "13px",
          margin: 0,
          maxWidth: "260px",
          lineHeight: "1.5",
        }}>
          {children ?? subtitle ?? description}
        </p>
      )}

      {action && (
        typeof action === "string" ? (
          onAction && (
            <button
              onClick={onAction}
              style={{
                marginTop: "8px",
                padding: "10px 24px",
                background: "var(--cta-primary)",
                color: "var(--cta-text)",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "14px",
              }}
            >
              {action}
            </button>
          )
        ) : action
      )}
    </div>
  );
}
