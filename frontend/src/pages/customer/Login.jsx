import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { DEMO_LOGIN_PRESETS, useAuth } from "../../context/AuthContext";
import { formatISTTime } from "../../utils/formatters";

const ROLE_PORTALS = [
  {
    role: "Customer",
    slug: "customer",
    title: "Customer Login",
    eyebrow: "HOMEOWNER PORTAL",
    subtitle: "Book trusted home services, track appointments in IST, and view INR invoices.",
    bannerImage: "/images/feature-booking.jpg",
    avatar: "/images/avatars/customer.jpg",
    highlights: ["Book 27+ home services", "Pay transparently in INR", "Flexible IST time slots"],
  },
  {
    role: "Provider",
    slug: "provider",
    title: "Provider Login",
    eyebrow: "SERVICE PARTNER PORTAL",
    subtitle: "Accept customer requests, manage your IST schedule, and track INR earnings.",
    bannerImage: "/images/feature-professionals.jpg",
    avatar: "/images/avatars/provider.jpg",
    highlights: ["Manage job requests", "Track daily IST slots", "View INR payouts"],
  },
  {
    role: "Admin",
    slug: "admin",
    title: "Admin Login",
    eyebrow: "OPERATIONS PORTAL",
    subtitle: "Verify providers, monitor bookings & INR payments, and oversee platform services.",
    bannerImage: "/images/feature-quality.jpg",
    avatar: "/images/avatars/admin.svg",
    highlights: ["Approve service partners", "Monitor INR revenue", "Control service catalogue"],
  },
];

function resolveRoleFromSlug(roleSlug) {
  if (!roleSlug) return "Customer";
  const match = ROLE_PORTALS.find(
    (item) => item.slug === roleSlug.toLowerCase()
  );
  return match ? match.role : "Customer";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { roleSlug } = useParams();
  const { loginUser, loginAsDemoRole } = useAuth();

  const selectedRole = resolveRoleFromSlug(roleSlug);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activePortal =
    ROLE_PORTALS.find((portal) => portal.role === selectedRole) ||
    ROLE_PORTALS[0];
  const demoPreset = DEMO_LOGIN_PRESETS[selectedRole];

  function handleRoleSwitch(portal) {
    setError("");
    navigate(`/login/${portal.slug}`, {
      replace: true,
      state: location.state,
    });
  }

  function redirectAfterLogin(user) {
    const requestedPath = location.state?.from?.pathname;
    if (requestedPath && !requestedPath.startsWith("/login")) {
      navigate(requestedPath, { replace: true });
      return;
    }
    const targetDashboard =
      DEMO_LOGIN_PRESETS[user.role]?.dashboardPath || "/";
    navigate(targetDashboard, { replace: true });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    setSubmitting(true);
    const result = await loginUser(
      email.trim().toLowerCase(),
      password,
      selectedRole
    );
    setSubmitting(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    redirectAfterLogin(result.user);
  }

  async function handleDemoLogin() {
    setError("");
    setEmail(demoPreset.email);
    setPassword(demoPreset.password);
    setSubmitting(true);
    const result = await loginAsDemoRole(selectedRole);
    setSubmitting(false);
    if (result.success) {
      redirectAfterLogin(result.user);
    } else {
      setError(result.message);
    }
  }

  return (
    <div className="auth-page auth-split-page">
      <div className="auth-shell">
        {/* LEFT VISUAL PANEL */}
        <div className="auth-visual-panel">
          <img
            src={activePortal.bannerImage}
            alt={activePortal.title}
            className="auth-visual-banner"
          />
          <div className="auth-visual-overlay">
            <div className="auth-visual-badge">
              <img
                src={activePortal.avatar}
                alt={activePortal.role}
                className="auth-portal-avatar"
              />
              <div>
                <span className="auth-portal-role">{activePortal.role} Portal</span>
                <small>IST ({formatISTTime()}) · INR (₹)</small>
              </div>
            </div>
            <h2>{activePortal.title}</h2>
            <p>{activePortal.subtitle}</p>
            <ul className="auth-highlight-list">
              {activePortal.highlights.map((point) => (
                <li key={point}>✓ {point}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="auth-card auth-card-elevated">
          <div className="role-tabs" role="tablist" aria-label="Select login role">
            {ROLE_PORTALS.map((portal) => {
              const isSelected = portal.role === selectedRole;
              return (
                <button
                  key={portal.role}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`role-tab-btn${isSelected ? " active" : ""}`}
                  onClick={() => handleRoleSwitch(portal)}
                >
                  <img
                    src={portal.avatar}
                    alt=""
                    className="role-tab-avatar"
                  />
                  <span>{portal.role}</span>
                </button>
              );
            })}
          </div>

          <div className="auth-heading">
            <p className="auth-eyebrow">{activePortal.eyebrow}</p>
            <h1>{activePortal.title}</h1>
            <p>{activePortal.subtitle}</p>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={demoPreset.email}
            />

            <label htmlFor="login-password">Password</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button type="submit" className="auth-button" disabled={submitting}>
              {submitting ? "Signing in..." : `Sign in as ${selectedRole}`}
            </button>
          </form>

          <div className="demo-credentials-box">
            <div className="demo-credentials-header">
              <img
                src={demoPreset.avatar}
                alt={demoPreset.name}
                className="demo-credentials-avatar"
              />
              <div>
                <strong>Demo {selectedRole} Account</strong>
                <small>
                  {demoPreset.email} · Password: <code>{demoPreset.password}</code>
                </small>
              </div>
            </div>
            <button
              type="button"
              className="demo-quick-btn"
              onClick={handleDemoLogin}
              disabled={submitting}
            >
              Quick Login as {selectedRole}
            </button>
          </div>

          <p className="auth-footer">
            New to HomeEase?{" "}
            <Link to="/register">Create a Customer or Provider account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
