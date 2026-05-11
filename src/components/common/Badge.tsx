type BadgeProps = {
  children: React.ReactNode;
  tone?: "active" | "draft" | "disabled" | "neutral";
};

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return <span className={tone === "neutral" ? "category-pill" : `status-pill ${tone}`}>{children}</span>;
}
