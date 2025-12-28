import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";
import { KeyRound, ArrowRight } from "lucide-react";

const VerifyOtp = () => {
  const [otp, setOtp] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const verifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter the OTP");
      return;
    }

    const toastId = toast.loading("Verifying...");

    try {
      const res = await fetch("http://localhost:5000/api/admin/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Invalid OTP", { id: toastId });
        return;
      }

      toast.success("Verified! Accessing Dashboard...", { id: toastId });

      // ✅ OTP verified → Admin Dashboard
      setTimeout(() => {
        navigate("/admin");
      }, 1000);
    } catch {
      toast.error("Verification failed", { id: toastId });
    }
  };

  if (!email) {
    return (
      <AuthLayout>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ color: "var(--danger)" }}>Error</h2>
          <p>No email found. Please login again.</p>
          <button onClick={() => navigate("/")} className="btn-primary">Go to Login</button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h2 style={{ fontSize: "20px", marginBottom: "8px" }}>Two-Factor Auth</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", margin: 0 }}>
          We sent a 6-digit code to <strong>{email}</strong>
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

        {/* OTP Input */}
        <div style={{ position: "relative" }}>
          <KeyRound size={20} color="#94a3b8" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            maxLength="6"
            onChange={(e) => setOtp(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 12px 12px 44px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              fontSize: "16px",
              letterSpacing: "4px",
              textAlign: "center", // Center text for OTP
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "var(--primary)"}
            onBlur={(e) => e.target.style.borderColor = "var(--border)"}
          />
        </div>

        <button
          onClick={verifyOtp}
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
          Verify & Enter
          <ArrowRight size={18} />
        </button>
      </div>

      <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "var(--text-muted)" }}>
        Didn't receive code? <span style={{ color: "var(--primary)", cursor: "pointer", fontWeight: "500" }}>Resend</span>
      </p>
    </AuthLayout>
  );
};

export default VerifyOtp;
