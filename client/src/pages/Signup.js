import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import {
  BrandLogo,
  IconArrowRight,
  IconEye,
  IconSparkles,
  IconUsers,
  IconTerminal,
} from "../components/common/Icons";
import "./Auth.css";

function Signup() {
  const navigate = useNavigate();
  const { signup, continueAsGuest } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      toast.error("Please enter your name, email, and a 6+ character password");
      return;
    }

    const createdUser = signup(name, email);
    toast.success(`Workspace ready, ${createdUser.name}!`);
    navigate("/dashboard");
  };

  const handleGuestAccess = () => {
    const guest = continueAsGuest();
    toast.success(`Entered workspace as ${guest.name}`);
    navigate("/dashboard");
  };

  return (
    <div className="auth-shell">
      <aside className="auth-showcase">
        <Link to="/" className="auth-brand">
          <BrandLogo size={32} />
          <span>DevSync</span>
        </Link>

        <div className="auth-showcase-body">
          <span className="auth-kicker">GET STARTED</span>
          <h1>
            Start building
            <br />
            <span>together.</span>
          </h1>
          <p>
            Create your DevSync profile to organize collaborative projects, launch starter
            templates, and share coding rooms in seconds.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-f-icon">
                <IconUsers size={15} />
              </span>
              <div>
                <strong>Instant Team Rooms</strong>
                <small>Share one URL for live co-editing</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-f-icon">
                <IconTerminal size={15} />
              </span>
              <div>
                <strong>Multi-Language Starters</strong>
                <small>JS, TypeScript, HTML/CSS, Python &amp; C++</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-f-icon">
                <IconSparkles size={15} />
              </span>
              <div>
                <strong>AI &amp; Voice Ready</strong>
                <small>Collaborate with chat, huddle &amp; AI help</small>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-showcase-foot">
          No credit card required · Saves locally in your browser
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Link to="/" className="auth-brand">
              <BrandLogo size={30} />
              <span>DevSync</span>
            </Link>
          </div>

          <div className="auth-header">
            <h2>Create your account</h2>
            <p>Set up your developer identity on DevSync.</p>
          </div>

          <form onSubmit={handleSignup} className="auth-form">
            <div className="auth-field">
              <label htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                type="text"
                placeholder="e.g. Bhawani Singh"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <IconEye size={16} off={showPassword} />
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit">
              Create Workspace Account
              <IconArrowRight size={15} />
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button type="button" className="auth-secondary-btn" onClick={handleGuestAccess}>
            Skip &amp; Explore Demo Dashboard
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Signup;
