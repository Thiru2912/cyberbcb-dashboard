import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";
import { Mail, Lock, ArrowRight } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    const toastId = toast.loading("Logging in...");

    try {
      const res = await fetch("http://localhost:5000/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Login failed", { id: toastId });
        return;
      }

      toast.success("OTP sent to your email!", { id: toastId });
      // ✅ OTP sent → go to OTP page
      navigate("/verify-otp", { state: { email } });
    } catch (err) {
      toast.error("Something went wrong", { id: toastId });
      console.error(err);
    }
  };

  return (
    <AuthLayout>
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h2 style={{ fontSize: "20px", marginBottom: "8px" }}>Welcome Back</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: 0 }}>
          Enter your credentials to access the admin panel
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* Email Input */}
        <div style={{ position: "relative" }}>
          <Mail size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="email"
            placeholder="Email Address"
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 12px 12px 44px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              fontSize: "14px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        {/* Password Input */}
        <div style={{ position: "relative" }}>
          <Lock size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 12px 12px 44px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              fontSize: "14px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        <button
          onClick={handleLogin}
          className="btn-primary"
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "15px",
            marginTop: "10px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "8px"
          }}
        >
          Sign In
          <ArrowRight size={18} />
        </button>
      </div>

      <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "var(--text-muted)" }}>
        Don’t have an account? <Link to="/signup" style={{ color: "var(--primary)", fontWeight: "500", textDecoration: "none" }}>Create Account</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
