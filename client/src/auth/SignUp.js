import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();

    // Authentication will be connected later.
    console.log("Signup:", {
      name,
      email,
      password
    });

    navigate("/dashboard");
  };

  return (
    <div className="auth-page">

      {/* Left section */}
      <div className="auth-brand-section">

        <Link to="/" className="auth-logo">
          <div className="brand-icon">&lt;/&gt;</div>
          <span>DevSync</span>
        </Link>

        <div className="auth-brand-content">

          <h1>
            Start building
            <br />
            <span>together.</span>
          </h1>

          <p>
            Create your DevSync workspace and collaborate
            with developers from anywhere.
          </p>

        </div>

        <div className="auth-brand-footer">
          <span>⚡ Real-time collaboration</span>
          <span>◉ AI assistance</span>
          <span>◉ Cloud projects</span>
        </div>

      </div>

      {/* Signup form */}
      <div className="auth-form-section">

        <div className="auth-card">

          <div className="mobile-auth-logo">

            <Link to="/" className="auth-logo">
              <div className="brand-icon">&lt;/&gt;</div>
              <span>DevSync</span>
            </Link>

          </div>

          <div className="auth-heading">

            <h2>Create your account</h2>

            <p>
              Start building collaborative projects.
            </p>

          </div>

          <form onSubmit={handleSignup}>

            {/* Name */}
            <div className="form-group">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

            </div>

            {/* Email */}
            <div className="form-group">

              <label htmlFor="signup-email">
                Email
              </label>

              <input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>

            {/* Password */}
            <div className="form-group">

              <label htmlFor="signup-password">
                Password
              </label>

              <input
                id="signup-password"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="6"
                required
              />

            </div>

            <button
              type="submit"
              className="auth-submit-btn"
            >
              Create Account
              <span>→</span>
            </button>

          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button className="google-btn">
            <span className="google-icon">G</span>
            Continue with Google
          </button>

          <p className="auth-switch">

            Already have an account?

            <Link to="/login">
              Sign In
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}

export default Signup;