
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  LockKeyhole,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import { signupUser } from "../utils/auth";

function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (Object.values(form).some((value) => !value.trim())) {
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

    try {
      signupUser(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password
      );

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to create your account.");
    }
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
        {/* Full Name */}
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

        {/* Email */}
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

        {/* Organization */}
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

        {/* Password */}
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
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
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
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label="Toggle confirm password visibility"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Terms */}
        <label className="terms-row">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => {
              setAccepted(e.target.checked);
              setError("");
            }}
          />

          <span>
            I agree to the <a href="/terms">Terms of Service</a> and
            <a href="/privacy"> Privacy Policy</a>.
          </span>
        </label>

        {/* Error */}
        {error && <div className="form-error">{error}</div>}

        {/* Submit */}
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
