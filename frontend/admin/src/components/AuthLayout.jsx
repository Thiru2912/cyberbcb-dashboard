import { ShieldCheck } from "lucide-react";

const AuthLayout = ({ children }) => {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      padding: "20px"
    }}>
      <div className="card" style={{
        width: "100%",
        maxWidth: "420px",
        padding: "40px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)"
      }}>
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: "30px"
        }}>
          <div style={{
            width: "48px",
            height: "48px",
            background: "var(--primary)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            marginBottom: "16px"
          }}>
            <ShieldCheck size={28} />
          </div>
          <h1 style={{ fontSize: "24px", color: "var(--text-main)", margin: 0 }}>CyberCareerHub</h1>
          <p style={{ color: "var(--text-muted)", margin: "8px 0 0" }}>Admin Portal</p>
        </div>

        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
