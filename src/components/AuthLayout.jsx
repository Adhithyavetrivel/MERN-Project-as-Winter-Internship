
import { Zap, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";

function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="auth-page">

      {/* Left branding panel */}
      <section className="auth-brand">
        <Link to="/" className="auth-logo">
          <img
            src="/pulseworks-logo.png"
            alt="PulseWorks AI"
            className="pulseworks-logo"
          />
          <span>PulseWorks <b>AI</b></span>
        </Link>

        <div className="brand-content">
          <div className="brand-badge">
            <Sparkles size={15} />
            INTELLIGENT WORKSPACE
          </div>

          <h1>
            Work smarter.<br />
            Build <span>together.</span>
          </h1>

          <p>
            Your projects, people and productivity tools
            united in one secure AI-powered workspace.
          </p>

          <div className="brand-features">
            <div>
              <ShieldCheck />
              <span>Enterprise-grade security</span>
            </div>
            <div>
              <Sparkles />
              <span>AI-powered productivity</span>
            </div>
            <div>
              <Users />
              <span>Seamless team collaboration</span>
            </div>
          </div>
        </div>

        <div className="brand-footer">
          © 2026 PulseWorks AI. All rights reserved.
        </div>
      </section>

      {/* Right form panel */}
      <section className="auth-form-section">
        <div className="auth-form-wrapper">

          <Link to="/" className="mobile-logo">
            <Zap size={23} fill="#FF9808" />
            PulseWorks <b>AI</b>
          </Link>

          <div className="auth-heading">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          {children}

        </div>
      </section>

    </div>
  );
}

export default AuthLayout;
