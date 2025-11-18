// src/pages/Login.jsx
import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Login.scss";
import logo from "../assets/tut.png";

const AUTH_BASE_URL = "http://localhost:3100/api/v1/auth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const trimmedEmail = email.trim();

    const validEmail = /^[\w.-]+@(tut\.ac\.za|tut4life\.ac\.za)$/i.test(
      trimmedEmail
    );
    if (!validEmail) {
      setError("Please use a valid TUT or TUT4Life email address");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${AUTH_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      if (!res.ok) {
        let message = "Login failed";
        try {
          const errData = await res.json();
          if (errData?.message) message = errData.message;
        } catch {
          const text = await res.text();
          if (text) message = text;
        }
        throw new Error(message);
      }

      const data = await res.json();
      console.log("[Login] backend response:", data);

      const token =
        data.token ||
        data.accessToken ||
        data.jwt ||
        data.authToken ||
        null;

      if (token) {
        localStorage.setItem("token", token);
      }

      const user = data.user || {};
      const role = user.role || "assistant"; // 'admin' | 'assistant'
      const campus = user.campus || "Unknown";

      console.log("[Login] campus:", campus, "role:", role);

      const userToStore = {
        ...user,
        email: trimmedEmail,
        role,
        campus,
      };

      localStorage.setItem("user", JSON.stringify(userToStore));
      localStorage.setItem("campus", campus);

      // Optional admin notification
      if (role !== "admin") {
        const newNotification = {
          id: Date.now(),
          message: `Student ${trimmedEmail} logged in.`,
          timestamp: new Date().toLocaleString(),
          read: false,
        };
        const existing =
          JSON.parse(localStorage.getItem("adminNotifications")) || [];
        localStorage.setItem(
          "adminNotifications",
          JSON.stringify([newNotification, ...existing])
        );
      }

      setTimeout(() => {
        setLoading(false);
        if (role === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      }, 800);
    } catch (err) {
      console.error(err);
      setError(err.message || "Login failed");
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="shadow-container">
        <div className="header">
          <img src={logo} alt="TUT" className="university-logo" />
          <h1 className="app-title">e-LibraryLog</h1>
          <p className="tagline">Smarter Scheduling, Better Balance.</p>
        </div>

        <div className="login-card">
          <h2 className="form-title">Welcome Back</h2>
          <p className="form-subtitle">Sign in to your account to continue</p>

          {error && <p className="error-text">{error}</p>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <div className="input-wrapper password-wrapper">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="forgot-password-container">
                <Link to="/forgot-password" className="forgot-password-link">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button type="submit" className="sign-in-btn" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
