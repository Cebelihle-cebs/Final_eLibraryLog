import React, { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const AUTH_BASE_URL = "http://localhost:3100/api/v1/auth";

export default function VerifyResetCode() {
  const navigate = useNavigate();
  const email = new URLSearchParams(useLocation().search).get("email");

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // RESEND CODE STATE
  const [seconds, setSeconds] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // redirect if no email in URL
  useEffect(() => {
    if (!email) navigate("/forgot-password");
  }, [email, navigate]);

  // COUNTDOWN TIMER EFFECT
  useEffect(() => {
    if (seconds > 0) {
      const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [seconds]);

  // RESEND CODE HANDLER
  const resendCode = async () => {
    try {
      const res = await fetch(`${AUTH_BASE_URL}/resend-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to resend code");
        return;
      }

      alert("A new code has been sent to your email.");

      // restart countdown
      setSeconds(60);
      setCanResend(false);
    } catch (err) {
      setError("Network error while resending code");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${AUTH_BASE_URL}/verify-reset-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid code");
        return;
      }

      navigate(
        `/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(
          code
        )}`
      );

    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="shadow-container">
        <div className="login-card">
          
          <button className="back-link-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> <span>Back</span>
          </button>

          <h2 className="form-title">Verify Code</h2>
          <p className="form-subtitle">
            Enter the 6-digit code sent to <b>{email}</b>
          </p>

          {error && <p style={{ color: "red" }}>{error}</p>}

          <form onSubmit={handleVerify}>
            <div className="input-group">
              <label>6-Digit Code</label>
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl 
                           focus:outline-none focus:ring-2 focus:ring-blue-700
                           text-lg tracking-widest text-center shadow-sm"
              />
            </div>

            <button type="submit" className="sign-in-btn" disabled={loading}>
              {loading ? "Verifying..." : "Verify Code"}
            </button>
          </form>

          {/* RESEND BUTTON */}
          <div style={{ marginTop: "15px", textAlign: "center" }}>
            <button
              onClick={resendCode}
              disabled={!canResend}
              className="back-link-btn"
              style={{
                background: "transparent",
                border: "none",
                color: canResend ? "#0055cc" : "gray",
                cursor: canResend ? "pointer" : "not-allowed"
              }}
            >
              {canResend ? "Resend Code" : `Resend in ${seconds}s`}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
