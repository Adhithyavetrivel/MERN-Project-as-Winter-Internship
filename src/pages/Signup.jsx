
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Building2,
  Eye,
  EyeOff,
  ArrowRight
} from "lucide-react";

import AuthLayout from "../components/AuthLayout";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    password: "",
    confirmPassword: ""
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

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (Object.values(form).some(value => !value.trim())) {
      setError("Please complete all fields.");
      return;
    }

    if (!emailPattern.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!accepted) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    // Connect your backend registration API here.
    console.log("Signup form:", {
      name: form.name,
      email: form.email,
      organization: form.organization,
      password: form.password
    });

    setError("Registration API is not connected yet.");
  };

  return (
    <AuthLayout
      title="Create your account."
      subtitle="Start building a smarter and more productive workspace."
    >
      <Link
  to="/"
  className="inline-flex items-center gap-2 text-sm text-[#ECCEA8] hover:text-[#FF9808] transition"
>
  <ArrowLeft size={17} />
  Back to Home
</Link>

      <form className="auth-form signup-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label htmlFor="name">Full Name</label>

          <div className="input-wrapper">
            <UserRound size={18} />
            <input
              id="name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email">Work Email</label>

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
          <label htmlFor="organization">Organization Name</label>

          <div className="input-wrapper">
            <Building2 size={18} />
            <input
              id="organization"
              type="text"
              name="organization"
              placeholder="Enter organization name"
              value={form.organization}
              onChange={handleChange}
              autoComplete="organization"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>

          <div className="input-wrapper">
            <LockKeyhole size={18} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>

          <div className="input-wrapper">
            <LockKeyhole size={18} />
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label="Toggle confirm password visibility"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <label className="terms-row">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          <span>
            I agree to the <a href="/terms">Terms of Service</a> and
            <a href="/privacy"> Privacy Policy</a>.
          </span>
        </label>

        {error && <div className="form-error">{error}</div>}

        <button type="submit" className="auth-submit">
          Create Account
          <ArrowRight size={18} />
        </button>

      </form>

      <div className="auth-switch">
        Already have an account?
        <Link to="/login"> Sign in</Link>
      </div>

      <div className="auth-security">
        <LockKeyhole size={14} />
        Your workspace is protected and secure.
      </div>

    </AuthLayout>
  );
}

export default Signup;
