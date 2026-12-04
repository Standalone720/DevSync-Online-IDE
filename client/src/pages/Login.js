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

function Login() {
  const navigate = useNavigate();
  const { login, continueAsGuest } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in email and password");
      return;
    }
    const loggedInUser = login(email, password);
    toast.success(`Welcome back, ${loggedInUser.name}!`);
    navigate("/dashboard");
  };

  const handleGuestAccess = () => {
    const guest = continueAsGuest();
    toast.success(`Signed in as ${guest.name} (Demo Workspace)`);
    navigate("/dashboard");
  };

  return (
    <div className="auth-shell">
      {/* Left Showcase */}
      <aside className="auth-showcase">
        <Link to="/" className="auth-brand">
          <BrandLogo size={32} />
          <span>DevSync</span>
        </Link>

        <div className="auth-showcase-body">
          <span className="auth-kicker">MULTIPLAYER CLOUD IDE</span>
          <h1>
            Code together.
            <br />
            <span>Build faster.</span>
          </h1>
          <p>
            Jump back into your collaborative rooms with shared file trees, live terminal
            runs, team chat, and AI pair programming.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-f-icon">
                <IconUsers size={15} />
              </span>
              <div>
                <strong>Shared Rooms &amp; Presence</strong>
                <small>Invite teammates with one room link</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-f-icon">
                <IconTerminal size={15} />
              </span>
              <div>
                <strong>Integrated Terminal &amp; Runner</strong>
                <small>Run JavaScript &amp; preview web apps live</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-f-icon">
                <IconSparkles size={15} />
              </span>
              <div>
                <strong>Built-in AI Assistant</strong>
                <small>Explain files and spot bugs in context</small>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-showcase-foot">
          Local frontend preview · Ready for backend auth integration
        </div>
      </aside>

      {/* Right Form */}
      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Link to="/" className="auth-brand">
              <BrandLogo size={30} />
              <span>DevSync</span>
            </Link>
          </div>

          <div className="auth-header">
            <h2>Welcome back</h2>
            <p>Sign in to open your collaborative workspaces.</p>
          </div>

          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="login-password">Password</label>
                <button
                  type="button"
                  className="auth-link-inline"
                  onClick={() =>
                    toast("Password recovery will connect once the backend auth API is added.")
                  }
                >
                  Forgot password?
                </button>
              </div>

              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              Sign In
              <IconArrowRight size={15} />
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button type="button" className="auth-secondary-btn" onClick={handleGuestAccess}>
            Continue as Demo User
          </button>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Create account</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
