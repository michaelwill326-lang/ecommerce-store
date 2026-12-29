import { CircleCheck, CircleX, Lock, TriangleAlert } from "lucide-react";

const ICONS = {
  good: CircleCheck,
  bad: CircleX,
  warn: TriangleAlert,
  hold: Lock,
};

export default function Badge({ tone = "neutral", icon, children }) {
  const Icon = icon === false ? null : icon || ICONS[tone];
  const safeTone = ["neutral", "good", "bad", "warn", "hold"].includes(tone)
    ? tone
    : "neutral";

  return (
    <span className={`tm-badge tm-badge-${safeTone}`}>
      {Icon && <Icon size={13} strokeWidth={2} aria-hidden="true" />}
      {children}
    </span>
  );
}
