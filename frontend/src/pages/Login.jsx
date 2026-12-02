
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import { loginUser } from "../utils/auth";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      await loginUser(
        form.email.trim().toLowerCase(),
        form.password,
        remember
      );

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to log in.");
    }
  };

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Enter your credentials to access your workspace."
    >
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-[#ECCEA8] hover:text-[#FF9808] transition"
      >
        <ArrowLeft size={17} />
        Back to Home
      </Link>

      <form className="auth-form" onSubmit={handleSubmit}>
        {/* Email */}
        <div className="form-group">
          <label htmlFor="email">Email Address</label>

          <div className="input-wrapper">
            <Mail size={18} />

            <input
              id="email"
              type="email"
              name="email"
              placeholder="name@company.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="password">Password</label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <div className="input-wrapper">
            <LockKeyhole size={18} />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <label className="remember-row">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />

          <span>Remember me</span>
        </label>

        {/* Error */}
        {error && <div className="form-error">{error}</div>}

        {/* Submit */}
        <button type="submit" className="auth-submit">
          Sign In
          <ArrowRight size={18} />
        </button>
      </form>

      <div className="auth-switch">
        Don't have an account?
        <Link to="/signup"> Create an account</Link>
      </div>

      <div className="auth-security">
        <LockKeyhole size={14} />
        Your workspace is protected and secure.
      </div>
    </AuthLayout>
  );
}

export default Login;
