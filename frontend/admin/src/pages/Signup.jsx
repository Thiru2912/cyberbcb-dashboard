import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";
import { User, Mail, Lock, CheckCircle, ArrowRight } from "lucide-react";

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async () => {
    if (!form.name || !form.email || !form.password) {
      toast.error("All fields are required");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const toastId = toast.loading("Creating account...");

    try {
      const res = await fetch("http://localhost:5000/api/admin/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Signup failed", { id: toastId });
        return;
      }

      toast.success("Account created! Redirecting...", { id: toastId });

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch {
      toast.error("Server error. Try again later.", { id: toastId });
    }
  };

  return (
    <AuthLayout>
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h2 style={{ fontSize: "20px", marginBottom: "8px" }}>Create Account</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: 0 }}>
          Join the platform as a new admin
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>

        {/* Name Input */}
        <div style={{ position: "relative" }}>
          <User size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            onChange={handleChange}
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        {/* Email Input */}
        <div style={{ position: "relative" }}>
          <Mail size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            onChange={handleChange}
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        {/* Password Input */}
        <div style={{ position: "relative" }}>
          <Lock size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        {/* Confirm Password Input */}
        <div style={{ position: "relative" }}>
          <CheckCircle size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            onChange={handleChange}
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        <button
          onClick={handleSignup}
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
          Register
          <ArrowRight size={18} />
        </button>
      </div>

      <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "var(--text-muted)" }}>
        Already have an account? <Link to="/" style={{ color: "var(--primary)", fontWeight: "500", textDecoration: "none" }}>Sign In</Link>
      </p>
    </AuthLayout>
  );
};

// Reusing input styles for cleaner component
const inputStyle = {
  width: "100%",
  padding: "12px 12px 12px 44px",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s"
};

export default Signup;
