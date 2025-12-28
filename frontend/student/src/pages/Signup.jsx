import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import signupIllustration from "../assets/images/signup_illustration.png";
import "./Signup.css";

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/signup", {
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
        setError(data.message || "Signup failed. Please try again.");
        return;
      }

      setMessage("Account created successfully! Redirecting...");

      // Store user info in localStorage for profile page
      localStorage.setItem("user", JSON.stringify({
        id: data.userId || null,
        name: form.name,
        email: form.email
      }));

      setTimeout(() => {
        navigate("/profile");
      }, 2000);
    } catch (err) {
      setError("Server error. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-wrapper">
      <AuthLayout>
        <div className="auth-container">
          <div className="auth-card">
            <div className="form-section">
              <div className="form-content">
                <div className="brand-logo">
                  <div className="logo-icon">E</div>
                  <span>EduPortal</span>
                </div>

                <div className="form-header">
                  <h1>Create Account</h1>
                  <p>Join our learning community today</p>
                </div>

                <form onSubmit={handleSignup} className="signup-form-content">
                  <div className="input-group">
                    <label htmlFor="name">Full Name</label>
                    <div className="input-wrapper">
                      <i className="fas fa-user"></i>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="John Doe"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="email">Email Address</label>
                    <div className="input-wrapper">
                      <i className="fas fa-envelope"></i>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="input-grid">
                    <div className="input-group">
                      <label htmlFor="password">Password</label>
                      <div className="input-wrapper">
                        <i className="fas fa-lock"></i>
                        <input
                          id="password"
                          name="password"
                          type="password"
                          placeholder="••••••••"
                          value={form.password}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="input-group">
                      <label htmlFor="confirmPassword">Confirm</label>
                      <div className="input-wrapper">
                        <i className="fas fa-shield-alt"></i>
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type="password"
                          placeholder="••••••••"
                          value={form.confirmPassword}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {error && <div className="error-alert">{error}</div>}
                  {message && <div className="success-alert">{message}</div>}

                  <button type="submit" className="submit-btn" disabled={isLoading}>
                    {isLoading ? (
                      <span className="loader"></span>
                    ) : (
                      <>
                        Create Account
                        <i className="fas fa-user-plus"></i>
                      </>
                    )}
                  </button>
                </form>

                <div className="social-divider">
                  <span>Or sign up with</span>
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
                  Already have an account? <a href="/">Sign in</a>
                </p>
              </div>
            </div>

            <div className="illustration-section">
              <div className="illustration-content">
                <img src={signupIllustration} alt="Signup Illustration" className="floating-img" />
                <div className="text-content">
                  <h2>Start Your Journey</h2>
                  <p>Join thousands of students and get access to world-class resources.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AuthLayout>
    </div>
  );
};

export default Signup;
