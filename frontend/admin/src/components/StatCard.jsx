import { TrendingUp, TrendingDown } from "lucide-react";

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color }) => {
  return (
    <div className="card" style={{ flex: 1, minWidth: "240px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div className="flex justify-between items-center">
        <div>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "14px", fontWeight: "500" }}>{title}</p>
          <h3 style={{ margin: "5px 0 0", fontSize: "28px", color: "var(--text-main)" }}>{value}</h3>
        </div>
        {Icon && (
          <div style={{
            padding: "12px",
            background: color ? `${color}20` : "#e2e8f0",
            borderRadius: "12px",
            color: color || "var(--text-muted)"
          }}>
            <Icon size={24} />
          </div>
        )}
      </div>

      {trend && (
        <div className="flex items-center gap-2" style={{ fontSize: "13px" }}>
          {trend === "up" ? (
            <TrendingUp size={16} color="var(--success)" />
          ) : (
            <TrendingDown size={16} color="var(--danger)" />
          )}
          <span style={{ color: trend === "up" ? "var(--success)" : "var(--danger)", fontWeight: "500" }}>
            {trendValue}
          </span>
          <span style={{ color: "var(--text-muted)" }}>vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;