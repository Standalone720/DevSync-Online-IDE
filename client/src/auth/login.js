import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";


function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    // Authentication will be connected later.
    console.log("Login:", { email, password });

    navigate("/Dashboard");
  };

  return (
    <div className="auth-page">

      {/* Left branding section */}
      <div className="auth-brand-section">

        <Link to="/" className="auth-logo">
          <div className="brand-icon">&lt;/&gt;</div>
          <span>DevSync</span>
        </Link>

        <div className="auth-brand-content">
          <h1>
            Code together.
            <br />
            <span>Build together.</span>
          </h1>

          <p>
            Your collaborative development workspace for writing,
            running and discussing code with your team.
          </p>
        </div>

        <div className="auth-brand-footer">
          <span>⚡ Real-time collaboration</span>
          <span>◉ AI assistance</span>
          <span>◉ Voice communication</span>
        </div>

      </div>

      {/* Login section */}
      <div className="auth-form-section">

        <div className="auth-card">

          <div className="mobile-auth-logo">
            <Link to="/" className="auth-logo">
              <div className="brand-icon">&lt;/&gt;</div>
              <span>DevSync</span>
            </Link>
          </div>

          <div className="auth-heading">
            <h2>Welcome back</h2>

            <p>
              Sign in to continue coding with your team.
            </p>
          </div>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <div className="form-group">

              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>

            {/* Password */}
            <div className="form-group">

              <div className="password-label">

                <label htmlFor="password">
                  Password
                </label>

                <button
                  type="button"
                  className="forgot-password"
                >
                  Forgot password?
                </button>

              </div>

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

            </div>

            {/* Login */}
            <button
              type="submit"
              className="auth-submit-btn"
            >
              Sign In
              <span>→</span>
            </button>

          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* Google placeholder */}
          <button className="google-btn">
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          <p className="auth-switch">
            Don't have an account?

            <Link to="/signup">
              Sign Up
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;