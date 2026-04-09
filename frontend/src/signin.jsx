import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "./services/api.js";

export default function Auth() {
  const [showSignup, setShowSignup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [role, setRole] = useState("manufacturer");
  const [company, setCompany] = useState("");

  const navigate = useNavigate();

  const validateEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const redirectUser = (role) => {
    if (role === "manufacturer") {
      navigate("/dashboard");
    } else {
      navigate("/buyer");
    }
  };

  // ===== SIGNUP =====
  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const email = emailInput.trim();
    const password = passwordInput.trim();
    const confirm = e.target.confirm.value.trim();

    if (!company) return setError("Enter company name"), setLoading(false);
    if (!validateEmail(email)) return setError("Invalid email"), setLoading(false);
    if (password.length < 6) return setError("Min 6 characters"), setLoading(false);
    if (password !== confirm) return setError("Passwords mismatch"), setLoading(false);

    try {
      const data = await authService.signup({ email, password, role, company });

      if (!data.user_id) throw new Error("Signup failed");

      localStorage.setItem("user_id", data.user_id);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);
      localStorage.setItem("company", data.company);

      redirectUser(data.role);
    } catch (err) {
      setError(err.response?.data?.detail || "Signup failed");
    }

    setLoading(false);
  };

  // ===== SIGNIN =====
  const handleSignin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const email = e.target.email.value.trim();
    const password = e.target.password.value.trim();

    if (!validateEmail(email)) return setError("Invalid email"), setLoading(false);

    try {
      const data = await authService.signin({ email, password });

      if (!data.user_id) throw new Error("Login failed");

      localStorage.setItem("user_id", data.user_id);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);
      localStorage.setItem("company", data.company || "");

      redirectUser(data.role);
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    }

    setLoading(false);
  };

  return (
    <div className="page">
      <h1 className="logo">Quotation Management System</h1>

      <div className="card">
        <h3 className="title">{showSignup ? "Create Account" : "Welcome Back"}</h3>

        {error && <div className="error">{error}</div>}

        {!showSignup ? (
          <form onSubmit={handleSignin}>
            <label>Email</label>
            <input name="email" placeholder="Enter email" required />

            <label>Password</label>
            <input type="password" name="password" placeholder="Enter password" required />

            <button disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <p className="bottom">
              New user?{" "}
              <span onClick={() => setShowSignup(true)}>Create account</span>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignup}>
            <label>Company</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company name"
              required
            />

            <label>Email</label>
            <input
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter email"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Create password"
              required
            />

            <label>Confirm Password</label>
            <input name="confirm" type="password" required />

            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="manufacturer">Manufacturer</option>
              <option value="buyer">Buyer</option>
            </select>

            <button disabled={loading}>
              {loading ? "Creating..." : "Sign Up"}
            </button>

            <p className="bottom">
              Already have account?{" "}
              <span onClick={() => setShowSignup(false)}>Sign in</span>
            </p>
          </form>
        )}
      </div>

      <style>{`
.page {
  min-height: 100vh;
  background: linear-gradient(135deg,#eef2ff,#f8fafc);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60px;
  font-family: 'Inter', sans-serif;
}

.logo {
  font-size: 32px;
  font-weight: 700;
  color: #2563eb;
  margin-bottom: 25px;
}

.card {
  width: 420px;
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.08);
  transition: 0.3s;
}

.title {
  text-align: center;
  margin-bottom: 20px;
  font-size: 20px;
}

label {
  font-size: 13px;
  color: #374151;
}

input, select {
  width: 100%;
  padding: 11px;
  margin: 6px 0 14px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  transition: 0.2s;
}

input:focus, select:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37,99,235,0.1);
}

button {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg,#2563eb,#1d4ed8);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.25s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(37,99,235,0.25);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.bottom {
  text-align: center;
  margin-top: 14px;
  font-size: 14px;
}

.bottom span {
  color: #2563eb;
  cursor: pointer;
  font-weight: 600;
}

.error {
  background: #fee2e2;
  color: #dc2626;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 15px;
  text-align: center;
  font-size: 14px;
}

@media (max-width: 480px) {
  .card {
    width: 90%;
    padding: 20px;
  }
}
      `}</style>
    </div>
  );
}