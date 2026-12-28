import React from "react";

const styles = {
  card: {
    background: "var(--bg-card)",
    border: "1px solid rgba(34, 197, 94, 0.35)",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    marginBottom: "16px",
  },
  icon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(34, 197, 94, 0.12)",
    fontSize: "21px",
    flexShrink: 0,
  },
  title: {
    margin: 0,
    color: "var(--text-primary)",
    fontSize: "16px",
    fontWeight: "800",
  },
  subtitle: {
    margin: "4px 0 0",
    color: "var(--text-muted)",
    fontSize: "12px",
    lineHeight: 1.5,
  },
  status: {
    marginLeft: "auto",
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },
  steps: {
    display: "flex",
    flexDirection: "column",
    gap: "0",
  },
  step: {
    display: "flex",
    gap: "12px",
    minHeight: "52px",
  },
  left: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    flexShrink: 0,
  },
  dot: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: "800",
    zIndex: 1,
  },
  line: {
    width: "2px",
    flex: 1,
    minHeight: "24px",
  },
  content: {
    paddingBottom: "14px",
    flex: 1,
  },
  label: {
    margin: "3px 0 3px",
    color: "var(--text-primary)",
    fontSize: "13px",
    fontWeight: "700",
  },
  desc: {
    margin: 0,
    color: "var(--text-muted)",
    fontSize: "11px",
    lineHeight: 1.45,
  },
  footer: {
    marginTop: "8px",
    padding: "11px 12px",
    borderRadius: "10px",
    background: "rgba(34, 197, 94, 0.07)",
    border: "1px solid rgba(34, 197, 94, 0.18)",
    color: "var(--text-muted)",
    fontSize: "11px",
    lineHeight: 1.5,
  },
};

export default function EscrowProtectedCard({ order }) {
  if (!order) return null;

  const escrowStatus = order.escrowStatus || "none";
  const released =
    escrowStatus === "released" ||
    Boolean(order.escrowReleasedAt);

  const refunded = escrowStatus === "refunded";
  const hasActiveDispute = Boolean(order.activeDisputeId);
  const cancelled = order.status === "Cancelled";
  const notInEscrow = escrowStatus === "none" && !order.escrow;

  const delivered =
    order.status === "Delivered" ||
    Boolean(order.buyerConfirmed);

  const shipped =
    order.status === "Shipped" ||
    delivered;

  const paid =
    ["Paid", "Shipped", "Delivered"].includes(order.status) ||
    delivered ||
    Boolean(order.paymentStatus === "success");

  const steps = [
    {
      label: "Payment secured",
      desc: "Your payment is protected while the order is being fulfilled.",
      done: paid,
      icon: "💳",
    },
    {
      label: "Seller fulfillment",
      desc: hasActiveDispute && escrowStatus === "holding"
        ? "Order fulfillment is subject to the active dispute review. Escrow funds remain on hold."
        : shipped
        ? "The seller has moved the order into delivery."
        : "Funds remain protected while the seller prepares your order.",
      done: shipped,
      icon: "📦",
    },
    {
      label: "Delivery confirmed",
      desc: delivered
        ? "Delivery has been confirmed."
        : "Confirm delivery after you physically receive your order.",
      done: delivered,
      icon: "🚚",
    },
    {
      label: "Escrow released",
      desc: released
        ? "Escrow has been released according to the order's protection flow."
        : hasActiveDispute && escrowStatus === "holding"
        ? "Release is paused while the active dispute is being reviewed."
        : "Seller funds remain protected until the required confirmation.",
      done: released,
      icon: "🔓",
    },
  ];

  const disputeUnderReview =
    hasActiveDispute && escrowStatus === "holding";

  const moneyPosition =
    refunded ? "buyer" :
    released ? "seller" :
    escrowStatus === "holding" ? "held" : null;

  const moneyAmount = Number(order.amount);

  const moneyFlow = moneyPosition ? (
    <div
      style={{
        margin: "4px 0 18px",
        padding: "16px 12px",
        borderRadius: "12px",
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        <strong style={{ color: "var(--text-primary)", fontSize: "13px" }}>
          Where your money is
        </strong>

        {Number.isFinite(moneyAmount) && moneyAmount > 0 && (
          <strong style={{ color: "var(--text-primary)", fontSize: "15px" }}>
            ₦{moneyAmount.toLocaleString("en-NG")}
          </strong>
        )}
      </div>

      <div
        role="img"
        aria-label={
          moneyPosition === "held"
            ? "Money is held securely by TechMart Pay"
            : moneyPosition === "seller"
            ? "Money has been released to the seller"
            : "Money has been refunded to the buyer"
        }
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          alignItems: "start",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "18px",
            left: "16.666%",
            right: "16.666%",
            height: "4px",
            borderRadius: "999px",
            background: "var(--border-color)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width:
                moneyPosition === "buyer"
                  ? "0%"
                  : moneyPosition === "held"
                  ? "50%"
                  : "100%",
              background: "#22c55e",
              borderRadius: "999px",
              transition: "width 0.3s ease",
            }}
          />
        </div>

        {[
          { id: "buyer", icon: "👤", label: "You" },
          { id: "held", icon: "🔒", label: "TechMart Pay" },
          { id: "seller", icon: "🏪", label: "Seller(s)" },
        ].map((node) => {
          const active = moneyPosition === node.id;

          return (
            <div
              key={node.id}
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                minWidth: 0,
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "19px",
                  background: active
                    ? "rgba(34,197,94,0.16)"
                    : "var(--bg-card)",
                  border: active
                    ? "2px solid #22c55e"
                    : "1px solid var(--border-color)",
                  boxSizing: "border-box",
                  boxShadow: active
                    ? "0 0 0 4px rgba(34,197,94,0.08)"
                    : "none",
                }}
              >
                {node.icon}
              </div>

              <div
                style={{
                  color: active ? "#22c55e" : "var(--text-primary)",
                  fontSize: "11px",
                  fontWeight: active ? "800" : "600",
                  marginTop: "9px",
                  overflowWrap: "anywhere",
                  lineHeight: 1.4,
                }}
              >
                {node.label}
              </div>

              <div
                style={{
                  color: "var(--text-muted)",
                  fontSize: "10px",
                  marginTop: "3px",
                  minHeight: "14px",
                  lineHeight: 1.4,
                }}
              >
                {active
                  ? node.id === "held"
                    ? disputeUnderReview
                      ? "Dispute hold"
                      : "Funds held"
                    : node.id === "seller"
                    ? "Released"
                    : "Refunded"
                  : " "}
              </div>
            </div>
          );
        })}
      </div>

      <p
        style={{
          color: "var(--text-muted)",
          fontSize: "11px",
          lineHeight: 1.5,
          margin: "14px 0 0",
          textAlign: "center",
        }}
      >
        {moneyPosition === "held"
          ? disputeUnderReview
            ? "Your funds remain with TechMart Pay while the dispute is reviewed."
            : "Your funds remain protected until the escrow release conditions are met."
          : moneyPosition === "seller"
          ? "The escrow funds have been released to the seller."
          : "The escrow funds have been refunded to you."}
      </p>
    </div>
  ) : null;

  if (cancelled || refunded || notInEscrow) {
    const terminalStatus = refunded
      ? "REFUNDED"
      : cancelled
      ? "CANCELLED"
      : "NOT IN ESCROW";

    const terminalDescription = refunded
      ? "This order was cancelled and the escrow funds have been refunded. They are no longer being held."
      : cancelled
      ? "This order has been cancelled and is no longer progressing through delivery."
      : "This order was not processed through TechMart escrow protection.";

    return (
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.icon}>🛡️</div>
          <div>
            <h3 style={styles.title}>TechMart Escrow Protection</h3>
            <p style={styles.subtitle}>{terminalDescription}</p>
          </div>
          <span
            style={{
              ...styles.status,
              background: notInEscrow
                ? "rgba(148,163,184,0.12)"
                : "rgba(220,38,38,0.12)",
              color: notInEscrow ? "#94a3b8" : "#f87171",
            }}
          >
            {terminalStatus}
          </span>
        </div>
        {refunded && moneyFlow}
      </div>
    );
  }

  const statusText = disputeUnderReview
    ? "DISPUTE UNDER REVIEW"
    : released
    ? "RELEASED"
    : delivered
    ? "DELIVERY CONFIRMED"
    : "PROTECTED";

  const statusStyle = disputeUnderReview
    ? {
        background: "rgba(245,158,11,0.14)",
        color: "#f59e0b",
      }
    : released
    ? {
        background: "rgba(34,197,94,0.12)",
        color: "#22c55e",
      }
    : {
        background: "rgba(59,130,246,0.12)",
        color: "#60a5fa",
      };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.icon}>🔐</div>

        <div>
          <h3 style={styles.title}>TechMart Escrow Protection</h3>
          <p style={styles.subtitle}>
            {disputeUnderReview
              ? "A dispute is active. Your escrow funds remain on hold while TechMart reviews the case."
              : "Your payment is protected while this order moves through delivery."}
          </p>
        </div>

        <span style={{ ...styles.status, ...statusStyle }}>
          {statusText}
        </span>
      </div>

      {moneyFlow}

      <div style={styles.steps}>
        {steps.map((step, index) => (
          <div key={step.label} style={styles.step}>
            <div style={styles.left}>
              <div
                style={{
                  ...styles.dot,
                  background: step.done
                    ? "linear-gradient(135deg, #16a34a, #22c55e)"
                    : "var(--bg-secondary)",
                  border: step.done
                    ? "none"
                    : "2px solid var(--border-color)",
                  color: step.done ? "#fff" : "var(--text-muted)",
                }}
              >
                {step.done ? "✓" : step.icon}
              </div>

              {index < steps.length - 1 && (
                <div
                  style={{
                    ...styles.line,
                    background: steps[index + 1].done
                      ? "#22c55e"
                      : "var(--border-color)",
                  }}
                />
              )}
            </div>

            <div style={styles.content}>
              <p style={styles.label}>{step.label}</p>
              <p style={styles.desc}>{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          ...styles.footer,
          ...(disputeUnderReview
            ? {
                background: "rgba(245,158,11,0.08)",
                border: "1px solid rgba(245,158,11,0.25)",
              }
            : {}),
        }}
      >
        {disputeUnderReview ? (
          <>
            ⚖️ <strong>Dispute protection:</strong>{" "}
            Escrow release is paused while TechMart reviews this dispute.
            Funds remain on hold until the case is resolved.
          </>
        ) : (
          <>
            🛡️ <strong>Buyer protection:</strong>{" "}
            Only confirm delivery after you have actually received the order.
            The order's escrow state is controlled by the TechMart backend.
          </>
        )}
      </div>
    </div>
  );
}
