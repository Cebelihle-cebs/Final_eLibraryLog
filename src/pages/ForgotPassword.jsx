// src/pages/ForgotPassword.jsx
import React, { useState } from "react";
import { Mail, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.scss"; // reuse same auth styles

const AUTH_BASE_URL = "http://localhost:3100/api/v1/auth";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmed = email.trim();

    //  Allow both @tut.ac.za and @tut4life.ac.za emails
    const validEmail = /^[\w.-]+@(tut\.ac\.za|tut4life\.ac\.za)$/i.test(
      trimmed
    );
    if (!validEmail) {
      setError("Please use a valid TUT or TUT4Life email address");
      return;
    }

    setError("");
    setSent(false);
    setLoading(true);

    try {
      //  Try to call a backend forgot-password endpoint (if it exists)
      const res = await fetch(`${AUTH_BASE_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: trimmed }),
      });

      if (res.ok) {
  setSent(true);

  //  Redirect to verify code page on success
  setTimeout(() => {
    navigate(`/verify-reset-code?email=${encodeURIComponent(trimmed)}`);
  }, 800);

} else {
  console.warn(
    "Forgot-password endpoint not available, falling back to local token. Status:",
    res.status
  );
  const text = await res.text();
  console.warn("Response:", text);
  fallbackLocalReset(trimmed);
}

    } catch (err) {
      console.warn(
        "Error calling forgot-password endpoint, using local fallback:",
        err
      );
      // Network / server error → still use fallback
      fallbackLocalReset(trimmed);
    } finally {
      setLoading(false);
    }
  };

  //  Your original localStorage + redirect behaviour
  const fallbackLocalReset = (emailValue) => {
    const token = Math.random().toString(36).slice(2);
    localStorage.setItem(
      "resetToken",
      JSON.stringify({ email: emailValue, token, created: Date.now() })
    );

    setSent(true);

    // Simulate "link clicked" → go to reset password screen
    setTimeout(() => {
      navigate(`/verify-reset-code?email=${encodeURIComponent(emailValue)}`);
    }, 800);

  };

  return (
    <div className="login-page">
      <div className="shadow-container">
        <div className="login-card">
          <button className="back-link-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> <span>Back</span>
          </button>

          <h2 className="form-title">Forgot Password</h2>
          <p className="form-subtitle">
            Enter your TUT or TUT4Life email and we’ll send you a link to reset
            your password.
          </p>

          {error && <p style={{ color: "red" }}>{error}</p>}
          {sent && (
            <p style={{ color: "green" }}>
              Reset link sent! Redirecting…
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="fp-email">Email Address</label>
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  type="email"
                  id="fp-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <button type="submit" className="sign-in-btn" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
