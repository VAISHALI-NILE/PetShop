import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import "./style/Login.css";
import "./style/Common.css";
import cat from "../Images/catimg2.webp";
import { useAuth } from "../context/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const target = from ? `${from.pathname}${from.search || ""}` : "/";

  if (isLoggedIn && !submitting) return <Navigate to={target} replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    setError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!formData.email || !formData.password) {
      setError("Please fill in both fields.");
      return;
    }
    if (!EMAIL_RE.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      await login(formData.email.trim(), formData.password);
      navigate(target, { replace: true, state: from?.state });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="login">
      <div className="login-container">
        <form className="login-form" onSubmit={handleLogin} noValidate>
          <h1>Login</h1>
          {location.state?.reason && !error && (
            <p className="form-success">{location.state.reason}</p>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <label htmlFor="login-email" className="visually-hidden">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            placeholder="Email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
          />
          <label htmlFor="login-password" className="visually-hidden">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            placeholder="Password"
            name="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? "Logging in…" : "Login"}
          </button>
          <Link to="/sign-up" state={location.state}>
            Don't have an Account? Sign up
          </Link>
          <img className="login-img" src={cat} alt="" />
        </form>
      </div>
    </div>
  );
}

export default Login;
