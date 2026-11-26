
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import AuthLayout from "../components/AuthLayout";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Connect your backend login API here.
    console.log("Login form:", { ...form, remember });

    setError("Login API is not connected yet.");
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
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <label className="remember-row">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Remember me</span>
        </label>

        {error && <div className="form-error">{error}</div>}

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
