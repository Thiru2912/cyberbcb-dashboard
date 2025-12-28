import { useNavigate } from "react-router-dom";
import { LogOut, Bell, Search, Menu } from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Add real logout logic here later (clear tokens etc)
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div style={{
      background: "var(--bg-card)",
      padding: "16px 30px",
      borderBottom: "1px solid var(--border)",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      position: "sticky",
      top: 0,
      zIndex: 10
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <h2 style={{ margin: 0, fontSize: "20px" }}>Dashboard</h2>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        {/* Search Bar - Placeholder */}
        <div style={{
          display: "flex",
          alignItems: "center",
          background: "#f1f5f9",
          padding: "8px 12px",
          borderRadius: "8px",
          gap: "10px",
          width: "250px"
        }}>
          <Search size={18} color="#64748b" />
          <input
            type="text"
            placeholder="Search..."
            style={{
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: "14px",
              width: "100%"
            }}
          />
        </div>

        <div style={{ position: "relative", cursor: "pointer" }}>
          <Bell size={20} color="#64748b" />
          <span style={{
            position: "absolute",
            top: "-2px",
            right: "-2px",
            width: "8px",
            height: "8px",
            background: "red",
            borderRadius: "50%"
          }}></span>
        </div>

        <div style={{ height: "24px", width: "1px", background: "#e2e8f0" }}></div>

        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "transparent",
            border: "none",
            color: "#64748b",
            fontSize: "14px",
            fontWeight: "500"
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;