import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, GraduationCap, Settings, LogOut } from "lucide-react";

const Sidebar = () => {
  return (
    <div style={{
      width: "260px",
      background: "var(--sidebar-bg)",
      color: "var(--sidebar-text)",
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      position: "fixed",
      left: 0,
      top: 0,
      borderRight: "1px solid #334155"
    }}>
      <div style={{ padding: "24px", borderBottom: "1px solid #334155" }}>
        <h3 style={{ margin: 0, fontSize: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ color: "var(--primary)" }}>Cyber</span>Hub
        </h3>
      </div>

      <nav style={{ padding: "20px", flex: 1 }}>
        <h4 style={{ 
          textTransform: "uppercase", 
          fontSize: "12px", 
          color: "#94a3b8", 
          marginBottom: "10px", 
          paddingLeft: "12px" 
        }}>Menu</h4>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <NavItem to="/admin" end icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavItem to="/admin/employers" icon={<Users size={20} />} label="Employers" />
          <NavItem to="/admin/students" icon={<GraduationCap size={20} />} label="Students" />
        </div>

        <h4 style={{ 
            textTransform: "uppercase", 
            fontSize: "12px", 
            color: "#94a3b8", 
            marginTop: "30px",
            marginBottom: "10px", 
            paddingLeft: "12px" 
          }}>System</h4>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
             {/* Placeholder link for settings */}
             <div style={{...linkStyle, color: '#64748b', cursor: 'not-allowed'}}>
                <Settings size={20} />
                <span>Settings</span>
             </div>
          </div>
      </nav>

      <div style={{ padding: "20px", borderTop: "1px solid #334155" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ 
            width: "40px", 
            height: "40px", 
            borderRadius: "50%", 
            background: "var(--primary)", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            fontWeight: "bold" 
          }}>
            AD
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: "500", fontSize: "14px" }}>Admin User</p>
            <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>admin@cyber.com</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const NavItem = ({ to, icon, label, end }) => (
  <NavLink 
    to={to} 
    end={end}
    style={({ isActive }) => ({
      ...linkStyle,
      background: isActive ? "rgba(37, 99, 235, 0.1)" : "transparent",
      color: isActive ? "var(--primary)" : "#cbd5e1",
      borderLeft: isActive ? "3px solid var(--primary)" : "3px solid transparent",
    })}
  >
    {icon}
    <span>{label}</span>
  </NavLink>
);

const linkStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "12px",
  textDecoration: "none",
  borderRadius: "0 8px 8px 0",
  transition: "all 0.2s",
  fontSize: "14px",
  fontWeight: "500"
};

export default Sidebar;
