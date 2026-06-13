type MetricCardProps = {
  label: string;
  value: string;
  meta: string;
  tone?: "default" | "success";
};

export function MetricCard({
  label,
  value,
  meta,
  tone = "default",
}: MetricCardProps) {
  return (
    <div className={`stat-card fade-up-delay-2${tone === "success" ? " stat-card-success" : ""}`}>
      <div className="stat-kicker">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-meta">{meta}</div>
    </div>
  );
}
