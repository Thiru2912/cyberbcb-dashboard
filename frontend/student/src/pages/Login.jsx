import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import loginIllustration from "../assets/images/login_illustration.png";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed. Please try again.");
      }

      // Fetch complete profile data
      const profileRes = await fetch(`http://localhost:5000/api/auth/profile/${data.user.id}`);
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        // Merge login data with profile data
        const completeUser = { ...data.user, ...profileData };
        localStorage.setItem("user", JSON.stringify(completeUser));
      } else {
        // If profile fetch fails, just use login data
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "An error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <AuthLayout>
        <div className="auth-container">
          <div className="auth-card">
            <div className="illustration-section">
              <div className="illustration-content">
                <img src={loginIllustration} alt="Login Illustration" className="floating-img" />
                <div className="text-content">
                  <h2>Empower Your Learning</h2>
                  <p>Access your personalized student dashboard today.</p>
                </div>
              </div>
            </div>

            <div className="form-section">
              <div className="form-content">
                <div className="brand-logo">
                  <div className="logo-icon">E</div>
                  <span>EduPortal</span>
                </div>

                <div className="form-header">
                  <h1>Welcome Back</h1>
                  <p>Please enter your credentials</p>
                </div>

                <form onSubmit={handleLogin} className="login-form-content">
                  <div className="input-group">
                    <label htmlFor="email">Email Address</label>
                    <div className="input-wrapper">
                      <i className="fas fa-envelope"></i>
                      <input
                        id="email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <div className="label-row">
                      <label htmlFor="password">Password</label>
                      <a href="/forgot-password">Forgot?</a>
                    </div>
                    <div className="input-wrapper">
                      <i className="fas fa-lock"></i>
                      <input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <label className="checkbox-container">
                      <input type="checkbox" />
                      <span className="checkmark"></span>
                      Remember me
                    </label>
                  </div>

                  {error && <div className="error-alert">{error}</div>}

                  <button type="submit" className="submit-btn" disabled={isLoading}>
                    {isLoading ? (
                      <span className="loader"></span>
                    ) : (
                      <>
                        Sign In
                        <i className="fas fa-arrow-right"></i>
                      </>
                    )}
                  </button>
                </form>

                <div className="social-divider">
                  <span>Or continue with</span>
                </div>

                <div className="social-grid">
                  <button className="social-icon-btn google">
                    <i className="fab fa-google"></i>
                  </button>
                  <button className="social-icon-btn github">
                    <i className="fab fa-github"></i>
                  </button>
                </div>

                <p className="footer-note">
                  Don't have an account? <a href="/signup">Sign up</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </AuthLayout>
    </div>
  );
};

export default Login;
