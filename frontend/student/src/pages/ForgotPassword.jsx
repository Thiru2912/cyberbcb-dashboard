import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import "./ForgotPassword.css";

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (response.ok) {
                setIsSubmitted(true);
            } else {
                const data = await response.json();
                setError(data.message || "Something went wrong. Please try again.");
            }
        } catch (err) {
            setError("Server error. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="forgot-password-wrapper">
            <AuthLayout>
                <div className="forgot-password-container">
                    <div className="auth-card">
                        <div className="form-section">
                            <div className="form-content">
                                <div className="brand-logo">
                                    <div className="logo-icon">E</div>
                                    <span>EduPortal</span>
                                </div>

                                {!isSubmitted ? (
                                    <>
                                        <div className="form-header">
                                            <h1>Forgot Password?</h1>
                                            <p>Enter your email to receive a reset link</p>
                                        </div>

                                        <form onSubmit={handleSubmit} className="forgot-password-form">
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

                                            {error && <div className="error-alert">{error}</div>}

                                            <button type="submit" className="submit-btn" disabled={isLoading}>
                                                {isLoading ? (
                                                    <span className="loader"></span>
                                                ) : (
                                                    <>
                                                        Send Reset Link
                                                        <i className="fas fa-paper-plane"></i>
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </>
                                ) : (
                                    <div className="success-content">
                                        <div className="success-icon">
                                            <i className="fas fa-check-circle"></i>
                                        </div>
                                        <h1>Check your email</h1>
                                        <p>We've sent a password reset link to <strong>{email}</strong></p>
                                        <button
                                            className="submit-btn secondary"
                                            onClick={() => navigate("/")}
                                        >
                                            Back to Login
                                        </button>
                                    </div>
                                )}

                                <p className="footer-note">
                                    Remember your password? <a href="/">Sign in</a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthLayout>
        </div>
    );
};

export default ForgotPassword;
